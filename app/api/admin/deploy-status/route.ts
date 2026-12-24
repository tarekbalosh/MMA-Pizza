import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import { getDeploymentStatus } from '@/lib/menuStorage';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sha = request.nextUrl.searchParams.get('sha') || '';
  if (!sha) {
    return NextResponse.json({ error: 'Missing commit sha.' }, { status: 400 });
  }

  try {
    const status = await getDeploymentStatus(sha);
    return NextResponse.json(status);
  } catch (err) {
    return NextResponse.json(
      { state: 'error', detail: err instanceof Error ? err.message : 'Status check failed.' },
      { status: 500 }
    );
  }
}
