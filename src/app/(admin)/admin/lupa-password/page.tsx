import type { Metadata } from 'next';
import ResetForm from '@/components/admin/ResetForm';

export const metadata: Metadata = { title: 'Reset Password Admin', robots: { index: false } };

export default function Page() {
  return <ResetForm />;
}
