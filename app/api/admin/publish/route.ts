import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import {
  ConflictError,
  ForbiddenEnvironmentError,
  publishMenuChanges,
  type PendingImageUpload
} from '@/lib/menuStorage';
import type { MenuDocument } from '@/lib/menuData';
import { detectImageMagic, MAX_UPLOAD_BYTES } from '@/lib/menuValidation';

export const dynamic = 'force-dynamic';

const MAX_PUBLISH_BODY_BYTES = 4 * 1024 * 1024; // Stay safely under Vercel's 4.5 MB limit

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_PUBLISH_BODY_BYTES) {
    return NextResponse.json(
      {
        error:
          'Publish payload exceeds Vercel request size limit (4 MB). Please save fewer new photos at once.'
      },
      { status: 413 }
    );
  }

  let body: {
    menu?: MenuDocument;
    expectedVersionToken?: string;
    pendingImages?: PendingImageUpload[];
    commitMessage?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!body.menu || typeof body.expectedVersionToken !== 'string') {
    return NextResponse.json(
      { error: 'Missing menu data or version token.' },
      { status: 400 }
    );
  }

  // Validate pending WebP images on the server before committing
  const pendingImages: PendingImageUpload[] = [];
  if (Array.isArray(body.pendingImages)) {
    if (body.pendingImages.length > 20) {
      return NextResponse.json(
        { error: 'Too many new photos in a single publish (max 20).' },
        { status: 400 }
      );
    }
    for (const img of body.pendingImages) {
      if (
        !img ||
        typeof img.publicPath !== 'string' ||
        typeof img.base64 !== 'string'
      ) {
        return NextResponse.json({ error: 'Invalid pending image entry.' }, { status: 400 });
      }
      const buf = Buffer.from(img.base64, 'base64');
      if (buf.length === 0 || buf.length > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: `Image ${img.publicPath} exceeds size limit.` },
          { status: 400 }
        );
      }
      if (detectImageMagic(buf) !== 'webp') {
        return NextResponse.json(
          { error: `Image ${img.publicPath} must be a valid WebP file.` },
          { status: 400 }
        );
      }
      pendingImages.push({ publicPath: img.publicPath, base64: img.base64 });
    }
  }

  try {
    const result = await publishMenuChanges({
      menu: body.menu,
      expectedVersionToken: body.expectedVersionToken,
      pendingImages,
      commitMessage: typeof body.commitMessage === 'string' ? body.commitMessage : undefined
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    if (err instanceof ConflictError) {
      return NextResponse.json(
        { error: err.message, code: 'CONFLICT' },
        { status: 409 }
      );
    }
    if (err instanceof ForbiddenEnvironmentError) {
      return NextResponse.json(
        { error: err.message, code: 'PREVIEW_READONLY' },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Publish failed.' },
      { status: 400 }
    );
  }
}
