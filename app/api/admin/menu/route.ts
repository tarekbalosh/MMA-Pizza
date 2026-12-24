import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/adminAuth';
import { loadAdminMenu } from '@/lib/menuStorage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const state = await loadAdminMenu();
    return NextResponse.json(state);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load menu data.' },
      { status: 500 }
    );
  }
}
