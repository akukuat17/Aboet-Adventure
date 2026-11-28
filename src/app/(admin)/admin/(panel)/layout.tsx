import { Suspense } from 'react';
import { wajibAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/queries';
import AdminShell from '@/components/admin/AdminShell';
import Flash from '@/components/admin/Flash';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const sesi = await wajibAdmin();
  const kunci = `avatar_admin_${sesi.id}`;
  const avatar = (await getSettings([kunci]))[kunci];
  return (
    <AdminShell nama={sesi.nama} avatar={avatar} flash={<Suspense fallback={null}><Flash /></Suspense>}>
      {children}
    </AdminShell>
  );
}
