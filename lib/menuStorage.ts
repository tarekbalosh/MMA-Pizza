import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import type { MenuDocument } from './menuData';
import { defaultMenuDocument } from './menuData';
import { validateMenuDocument } from './menuValidation';

const ROOT = process.cwd();
const LOCAL_MENU_PATH = path.join(ROOT, 'data', 'menu.json');
const LOCAL_PREV_PATH = path.join(ROOT, 'data', '.menu.prev.json');
const LOCAL_BACKUPS_DIR = path.join(ROOT, 'data', '.backups');
const LOCAL_IMAGES_DIR = path.join(ROOT, 'public', 'images', 'menu');

export type StorageMode = 'github' | 'local' | 'preview-readonly';

export interface PendingImageUpload {
  /** Relative public path, e.g. `/images/menu/pizza-new.webp` */
  publicPath: string;
  /** Base64-encoded WebP binary (without data: prefix) */
  base64: string;
}

export interface LoadedMenuState {
  menu: MenuDocument;
  versionToken: string;
  storageMode: StorageMode;
  canPublish: boolean;
  publishDisabledReason?: string;
  hasPreviousVersion: boolean;
  previousCommitLabel?: string;
  branch?: string;
}

export interface PublishResult {
  versionToken: string;
  commitSha?: string;
  commitUrl?: string;
  storageMode: StorageMode;
  publishedAt: string;
}

export interface DeployStatusResult {
  state: 'queued' | 'building' | 'ready' | 'error' | 'untracked';
  url?: string;
  detail?: string;
}

export class ConflictError extends Error {
  constructor(message = 'Menu was modified elsewhere. Please reload before saving.') {
    super(message);
    this.name = 'ConflictError';
  }
}

export class ForbiddenEnvironmentError extends Error {
  constructor(message = 'Publishing to main is disabled in preview environments.') {
    super(message);
    this.name = 'ForbiddenEnvironmentError';
  }
}

/**
 * Determines storage mode with a strict safety guard:
 * - Vercel Production (`VERCEL_ENV === 'production'`) -> GitHub API targeting `main`
 * - Vercel Preview (`VERCEL_ENV === 'preview'`)       -> Read-only (NEVER writes to `main`)
 * - Local Development (no VERCEL_ENV)                 -> Local atomic disk writes (NEVER writes to `main`)
 */
export function getStorageMode(): StorageMode {
  const vercelEnv = process.env.VERCEL_ENV;
  if (vercelEnv === 'production') return 'github';
  if (vercelEnv === 'preview') return 'preview-readonly';
  return 'local';
}

function getGitHubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim() || '';
  const owner = process.env.GITHUB_OWNER?.trim() || 'tarekbalosh';
  const repo = process.env.GITHUB_REPO?.trim() || 'restaurant-Al-Baraka';
  const branch = process.env.GITHUB_BRANCH?.trim() || 'main';
  return { token, owner, repo, branch };
}

function sha256(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

async function githubFetch(endpoint: string, init: RequestInit = {}): Promise<Response> {
  const { token } = getGitHubConfig();
  if (!token) {
    throw new Error('GITHUB_TOKEN is not configured in environment variables.');
  }
  const url = endpoint.startsWith('https://')
    ? endpoint
    : `https://api.github.com${endpoint}`;
  return fetch(url, {
    ...init,
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      ...(init.headers ?? {})
    }
  });
}

/**
 * Reads `data/menu.json` from disk for rendering public pages (Home, Menu, JSON-LD).
 * Falls back to the bundled JSON if disk read fails.
 */
export async function readPublicMenu(): Promise<MenuDocument> {
  try {
    const raw = await fs.readFile(LOCAL_MENU_PATH, 'utf8');
    const parsed = JSON.parse(raw) as MenuDocument;
    if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.items)) {
      return parsed;
    }
  } catch {
    // fallback below
  }
  return defaultMenuDocument;
}

/**
 * Loads the authoritative menu + version token for the `/admin` dashboard.
 * In Vercel Production, fetches the live `data/menu.json` from GitHub `main`
 * so the admin always edits the latest committed state (even mid-deploy).
 */
export async function loadAdminMenu(): Promise<LoadedMenuState> {
  const mode = getStorageMode();

  if (mode === 'local') {
    const raw = await fs.readFile(LOCAL_MENU_PATH, 'utf8');
    const menu = JSON.parse(raw) as MenuDocument;
    const hasPrev = await fs
      .access(LOCAL_PREV_PATH)
      .then(() => true)
      .catch(() => false);
    return {
      menu,
      versionToken: sha256(raw),
      storageMode: 'local',
      canPublish: true,
      hasPreviousVersion: hasPrev
    };
  }

  if (mode === 'preview-readonly') {
    const menu = await readPublicMenu();
    return {
      menu,
      versionToken: 'preview-readonly',
      storageMode: 'preview-readonly',
      canPublish: false,
      publishDisabledReason:
        'Preview deployments are read-only and cannot write to the main branch.',
      hasPreviousVersion: false
    };
  }

  // mode === 'github' (Vercel Production)
  const { token, owner, repo, branch } = getGitHubConfig();
  if (!token) {
    const menu = await readPublicMenu();
    return {
      menu,
      versionToken: 'missing-token',
      storageMode: 'github',
      canPublish: false,
      publishDisabledReason: 'GITHUB_TOKEN is not configured in Vercel environment variables.',
      hasPreviousVersion: false,
      branch
    };
  }

  const fileRes = await githubFetch(
    `/repos/${owner}/${repo}/contents/data/menu.json?ref=${encodeURIComponent(branch)}`
  );
  if (!fileRes.ok) {
    const body = await fileRes.text();
    throw new Error(`Failed to read data/menu.json from GitHub (${fileRes.status}): ${body}`);
  }
  const fileJson = (await fileRes.json()) as { sha: string; content: string };
  const raw = Buffer.from(fileJson.content.replace(/\n/g, ''), 'base64').toString('utf8');
  const menu = JSON.parse(raw) as MenuDocument;

  // Check if a previous commit exists for data/menu.json
  let hasPreviousVersion = false;
  let previousCommitLabel: string | undefined;
  try {
    const commitsRes = await githubFetch(
      `/repos/${owner}/${repo}/commits?path=data/menu.json&sha=${encodeURIComponent(branch)}&per_page=2`
    );
    if (commitsRes.ok) {
      const commits = (await commitsRes.json()) as Array<{
        sha: string;
        commit: { message: string; committer?: { date?: string } };
      }>;
      if (commits.length >= 2) {
        hasPreviousVersion = true;
        previousCommitLabel = `${commits[1].sha.slice(0, 7)} — ${commits[1].commit.message.split('\n')[0]}`;
      }
    }
  } catch {
    // Non-fatal
  }

  return {
    menu,
    versionToken: fileJson.sha,
    storageMode: 'github',
    canPublish: true,
    hasPreviousVersion,
    previousCommitLabel,
    branch
  };
}

/**
 * Saves validated menu changes (and any newly uploaded WebP photos).
 * Enforces conflict detection and environment guards.
 */
export async function publishMenuChanges(params: {
  menu: MenuDocument;
  expectedVersionToken: string;
  pendingImages?: PendingImageUpload[];
  commitMessage?: string;
}): Promise<PublishResult> {
  const mode = getStorageMode();
  if (mode === 'preview-readonly') {
    throw new ForbiddenEnvironmentError();
  }

  const validation = validateMenuDocument(params.menu);
  if (!validation.ok || !validation.data) {
    throw new Error(validation.error || 'Menu validation failed.');
  }
  const cleanMenu = validation.data;
  const serialized = JSON.stringify(cleanMenu, null, 2) + '\n';
  const pendingImages = params.pendingImages ?? [];

  // Validate pending image paths strictly
  for (const img of pendingImages) {
    if (
      !img.publicPath.startsWith('/images/menu/') ||
      !img.publicPath.endsWith('.webp') ||
      img.publicPath.includes('..')
    ) {
      throw new Error(`Invalid image path: ${img.publicPath}`);
    }
  }

  if (mode === 'local') {
    const currentRaw = await fs.readFile(LOCAL_MENU_PATH, 'utf8');
    const currentToken = sha256(currentRaw);
    if (params.expectedVersionToken && params.expectedVersionToken !== currentToken) {
      throw new ConflictError();
    }

    // Save automatic backup before overwriting
    await fs.mkdir(LOCAL_BACKUPS_DIR, { recursive: true });
    await fs.writeFile(LOCAL_PREV_PATH, currentRaw, 'utf8');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    await fs.writeFile(path.join(LOCAL_BACKUPS_DIR, `menu-${stamp}.json`), currentRaw, 'utf8');

    // Write any newly uploaded WebP images atomically
    await fs.mkdir(LOCAL_IMAGES_DIR, { recursive: true });
    for (const img of pendingImages) {
      const filename = path.basename(img.publicPath);
      const dest = path.join(LOCAL_IMAGES_DIR, filename);
      const tmp = `${dest}.${process.pid}.${Date.now()}.tmp`;
      await fs.writeFile(tmp, Buffer.from(img.base64, 'base64'));
      await fs.rename(tmp, dest);
    }

    // Atomic write for data/menu.json
    const tmpMenu = `${LOCAL_MENU_PATH}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmpMenu, serialized, 'utf8');
    await fs.rename(tmpMenu, LOCAL_MENU_PATH);

    try {
      revalidatePath('/', 'layout');
    } catch {
      // Ignore outside request context
    }

    return {
      versionToken: sha256(serialized),
      storageMode: 'local',
      publishedAt: cleanMenu.updatedAt
    };
  }

  // mode === 'github' (Vercel Production ONLY — writes to main via Git Data API)
  const { owner, repo, branch } = getGitHubConfig();

  // 1. Conflict check against live data/menu.json blob SHA on main
  const fileRes = await githubFetch(
    `/repos/${owner}/${repo}/contents/data/menu.json?ref=${encodeURIComponent(branch)}`
  );
  if (!fileRes.ok) {
    throw new Error(`Unable to verify current menu version on GitHub (${fileRes.status}).`);
  }
  const liveFile = (await fileRes.json()) as { sha: string };
  if (params.expectedVersionToken !== liveFile.sha) {
    throw new ConflictError();
  }

  // 2. Get current HEAD commit & tree on main
  const refRes = await githubFetch(
    `/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(branch)}`
  );
  if (!refRes.ok) {
    throw new Error(`Unable to read branch ref ${branch} (${refRes.status}).`);
  }
  const refData = (await refRes.json()) as { object: { sha: string } };
  const headCommitSha = refData.object.sha;

  const commitRes = await githubFetch(`/repos/${owner}/${repo}/git/commits/${headCommitSha}`);
  if (!commitRes.ok) {
    throw new Error(`Unable to read HEAD commit (${commitRes.status}).`);
  }
  const commitData = (await commitRes.json()) as { tree: { sha: string } };
  const baseTreeSha = commitData.tree.sha;

  // 3. Create blobs for data/menu.json + any uploaded images
  const treeEntries: Array<{
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string;
  }> = [];

  const menuBlobRes = await githubFetch(`/repos/${owner}/${repo}/git/blobs`, {
    method: 'POST',
    body: JSON.stringify({
      content: serialized,
      encoding: 'utf-8'
    })
  });
  if (!menuBlobRes.ok) {
    throw new Error(`Failed to upload menu JSON blob (${menuBlobRes.status}).`);
  }
  const menuBlob = (await menuBlobRes.json()) as { sha: string };
  treeEntries.push({
    path: 'data/menu.json',
    mode: '100644',
    type: 'blob',
    sha: menuBlob.sha
  });

  for (const img of pendingImages) {
    const imgBlobRes = await githubFetch(`/repos/${owner}/${repo}/git/blobs`, {
      method: 'POST',
      body: JSON.stringify({
        content: img.base64,
        encoding: 'base64'
      })
    });
    if (!imgBlobRes.ok) {
      throw new Error(`Failed to upload image ${img.publicPath} (${imgBlobRes.status}).`);
    }
    const imgBlob = (await imgBlobRes.json()) as { sha: string };
    const repoPath = `public${img.publicPath}`; // public/images/menu/<name>.webp
    treeEntries.push({
      path: repoPath,
      mode: '100644',
      type: 'blob',
      sha: imgBlob.sha
    });
  }

  // 4. Create new tree
  const treeRes = await githubFetch(`/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeEntries
    })
  });
  if (!treeRes.ok) {
    throw new Error(`Failed to create Git tree (${treeRes.status}).`);
  }
  const newTree = (await treeRes.json()) as { sha: string };

  // 5. Create commit
  const message =
    params.commitMessage?.trim() ||
    `chore(menu): update menu via /admin (${cleanMenu.items.length} items)`;
  const newCommitRes = await githubFetch(`/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    body: JSON.stringify({
      message,
      tree: newTree.sha,
      parents: [headCommitSha]
    })
  });
  if (!newCommitRes.ok) {
    throw new Error(`Failed to create Git commit (${newCommitRes.status}).`);
  }
  const newCommit = (await newCommitRes.json()) as { sha: string; html_url?: string };

  // 6. Fast-forward branch ref (force: false prevents silent overwrite on concurrent push)
  const updateRefRes = await githubFetch(
    `/repos/${owner}/${repo}/git/refs/heads/${encodeURIComponent(branch)}`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        sha: newCommit.sha,
        force: false
      })
    }
  );
  if (updateRefRes.status === 422) {
    throw new ConflictError();
  }
  if (!updateRefRes.ok) {
    const errText = await updateRefRes.text();
    throw new Error(`Failed to update ${branch} ref (${updateRefRes.status}): ${errText}`);
  }

  return {
    versionToken: menuBlob.sha,
    commitSha: newCommit.sha,
    commitUrl: `https://github.com/${owner}/${repo}/commit/${newCommit.sha}`,
    storageMode: 'github',
    publishedAt: cleanMenu.updatedAt
  };
}

/**
 * Restores the previous version of `data/menu.json` with conflict checking.
 */
export async function restorePreviousMenu(expectedVersionToken: string): Promise<{
  menu: MenuDocument;
  publish: PublishResult;
}> {
  const mode = getStorageMode();
  if (mode === 'preview-readonly') {
    throw new ForbiddenEnvironmentError();
  }

  if (mode === 'local') {
    const prevRaw = await fs.readFile(LOCAL_PREV_PATH, 'utf8').catch(() => null);
    if (!prevRaw) {
      throw new Error('No previous local backup is available yet.');
    }
    const prevMenu = JSON.parse(prevRaw) as MenuDocument;
    const publish = await publishMenuChanges({
      menu: prevMenu,
      expectedVersionToken,
      commitMessage: 'chore(menu): restore previous menu version'
    });
    return { menu: prevMenu, publish };
  }

  // GitHub mode: find the commit right before the latest commit affecting data/menu.json
  const { owner, repo, branch } = getGitHubConfig();
  const commitsRes = await githubFetch(
    `/repos/${owner}/${repo}/commits?path=data/menu.json&sha=${encodeURIComponent(branch)}&per_page=2`
  );
  if (!commitsRes.ok) {
    throw new Error(`Unable to read commit history (${commitsRes.status}).`);
  }
  const commits = (await commitsRes.json()) as Array<{ sha: string }>;
  if (commits.length < 2) {
    throw new Error('No previous version found in Git history.');
  }
  const prevSha = commits[1].sha;
  const prevFileRes = await githubFetch(
    `/repos/${owner}/${repo}/contents/data/menu.json?ref=${encodeURIComponent(prevSha)}`
  );
  if (!prevFileRes.ok) {
    throw new Error(`Unable to load previous menu file (${prevFileRes.status}).`);
  }
  const prevFileJson = (await prevFileRes.json()) as { content: string };
  const prevRaw = Buffer.from(prevFileJson.content.replace(/\n/g, ''), 'base64').toString('utf8');
  const prevMenu = JSON.parse(prevRaw) as MenuDocument;

  const publish = await publishMenuChanges({
    menu: prevMenu,
    expectedVersionToken,
    commitMessage: `chore(menu): restore previous menu from ${prevSha.slice(0, 7)}`
  });

  return { menu: prevMenu, publish };
}

/**
 * Checks whether the Vercel deployment for a committed SHA has finished.
 * Uses Vercel API if VERCEL_API_TOKEN + VERCEL_PROJECT_ID are configured,
 * otherwise uses GitHub Commit Statuses / Deployments API with the same GITHUB_TOKEN.
 */
export async function getDeploymentStatus(sha: string): Promise<DeployStatusResult> {
  const mode = getStorageMode();
  if (mode === 'local') {
    return { state: 'ready', detail: 'Saved locally.' };
  }
  if (!/^[a-f0-9]{7,40}$/i.test(sha)) {
    return { state: 'error', detail: 'Invalid commit SHA.' };
  }

  // Option 1: Direct Vercel API (if configured)
  const vercelToken = process.env.VERCEL_API_TOKEN?.trim();
  const vercelProjectId = process.env.VERCEL_PROJECT_ID?.trim();
  if (vercelToken && vercelProjectId) {
    const teamQuery = process.env.VERCEL_TEAM_ID?.trim()
      ? `&teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID.trim())}`
      : '';
    const res = await fetch(
      `https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(vercelProjectId)}&sha=${encodeURIComponent(sha)}&limit=1${teamQuery}`,
      {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${vercelToken}` }
      }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        deployments?: Array<{ readyState?: string; state?: string; url?: string }>;
      };
      const dep = data.deployments?.[0];
      if (!dep) return { state: 'queued', detail: 'Waiting for Vercel to start...' };
      const st = (dep.readyState || dep.state || '').toUpperCase();
      const url = dep.url ? `https://${dep.url}` : undefined;
      if (st === 'READY') return { state: 'ready', url };
      if (st === 'ERROR' || st === 'CANCELED') {
        return { state: 'error', url, detail: `Vercel deployment ${st.toLowerCase()}.` };
      }
      if (st === 'BUILDING') return { state: 'building', url };
      return { state: 'queued', url };
    }
  }

  // Option 2: GitHub Commit Statuses & Deployments API (uses same GITHUB_TOKEN)
  const { owner, repo } = getGitHubConfig();
  const statusRes = await githubFetch(`/repos/${owner}/${repo}/commits/${sha}/status`);
  if (statusRes.status === 403) {
    return {
      state: 'untracked',
      detail: 'Grant read-only Commit statuses & Deployments permissions to GITHUB_TOKEN to track live Vercel builds.'
    };
  }
  if (statusRes.ok) {
    const data = (await statusRes.json()) as {
      statuses?: Array<{ context?: string; state?: string; target_url?: string; description?: string }>;
    };
    const vercelStatus = data.statuses?.find(s =>
      (s.context || '').toLowerCase().includes('vercel')
    );
    if (vercelStatus) {
      if (vercelStatus.state === 'success') {
        return { state: 'ready', url: vercelStatus.target_url, detail: vercelStatus.description };
      }
      if (vercelStatus.state === 'failure' || vercelStatus.state === 'error') {
        return { state: 'error', url: vercelStatus.target_url, detail: vercelStatus.description };
      }
      return { state: 'building', url: vercelStatus.target_url, detail: vercelStatus.description };
    }
  }

  // Fallback to GitHub Deployments API for this SHA
  const depRes = await githubFetch(
    `/repos/${owner}/${repo}/deployments?sha=${encodeURIComponent(sha)}&per_page=5`
  );
  if (depRes.ok) {
    const deps = (await depRes.json()) as Array<{
      id: number;
      environment?: string;
      statuses_url: string;
    }>;
    const prodDep =
      deps.find(d => (d.environment || '').toLowerCase().includes('prod')) ?? deps[0];
    if (prodDep) {
      const stRes = await githubFetch(prodDep.statuses_url);
      if (stRes.ok) {
        const stList = (await stRes.json()) as Array<{
          state?: string;
          environment_url?: string;
          target_url?: string;
          description?: string;
        }>;
        const latest = stList[0];
        if (latest) {
          const url = latest.environment_url || latest.target_url;
          if (latest.state === 'success') return { state: 'ready', url, detail: latest.description };
          if (latest.state === 'failure' || latest.state === 'error') {
            return { state: 'error', url, detail: latest.description };
          }
          if (latest.state === 'in_progress') return { state: 'building', url, detail: latest.description };
          return { state: 'queued', url, detail: latest.description };
        }
      }
    }
  }

  return { state: 'queued', detail: 'Waiting for Vercel deployment...' };
}
