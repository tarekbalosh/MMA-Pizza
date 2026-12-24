import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import {
  ConflictError,
  ForbiddenEnvironmentError,
  restorePreviousMenu
} from '@/lib/menuStorage';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { expectedVersionToken?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (typeof body.expectedVersionToken !== 'string' || !body.expectedVersionToken) {
    return NextResponse.json({ error: 'Missing expectedVersionToken.' }, { status: 400 });
  }

  try {
    const result = await restorePreviousMenu(body.expectedVersionToken);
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
      { error: err instanceof Error ? err.message : 'Restore failed.' },
      { status: 400 }
    );
  }
}
