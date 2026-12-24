import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/adminAuth';
import { loadAdminMenu } from '@/lib/menuStorage';
import AdminDashboardClient from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  let initialState;
  let loadError: string | undefined;
  try {
    initialState = await loadAdminMenu();
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'Failed to load menu data.';
  }

  return (
    <AdminDashboardClient
      initialState={initialState}
      initialError={loadError}
      username={session.username}
    />
  );
}
