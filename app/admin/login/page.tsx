import { redirect } from 'next/navigation';
import { getAdminSession, isAuthConfigured } from '@/lib/adminAuth';
import AdminLoginClient from '@/components/admin/AdminLoginClient';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin');
  }
  return <AdminLoginClient authConfigured={isAuthConfigured()} />;
}
