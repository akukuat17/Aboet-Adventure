'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { resetPassword } from '@/actions/auth';
import SubmitButton from './SubmitButton';

export default function ResetForm() {
  const [state, action] = useActionState(resetPassword, null);
  return (
    <div className="login-wrap" style={{ background: '#f4f9f3', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="login-card" style={{ background: '#fff', borderRadius: 20, boxShadow: '0 3px 14px rgba(20,40,25,.07)', padding: '36px 28px', width: '100%', maxWidth: 420 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#16241a', marginBottom: 6 }}>Reset Password Admin</h1>
        <p style={{ fontSize: 14, color: '#6b7d70', marginBottom: 20 }}>Masukkan <strong>kunci reset</strong> (nilai <code>RESET_KEY</code> di Vercel → Settings → Environment Variables), email admin, dan password baru.</p>
        <form action={action} className="space-y-4">
          <div className="form-group"><label className="label" htmlFor="kunci">Kunci Reset</label><input id="kunci" name="kunci" type="password" required autoComplete="off" className="input" /></div>
          <div className="form-group"><label className="label" htmlFor="email">Email Admin</label><input id="email" name="email" type="email" required defaultValue={state?.email ?? ''} className="input" /></div>
          <div className="form-group"><label className="label" htmlFor="password_baru">Password Baru (min. 8 karakter)</label><input id="password_baru" name="password_baru" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className="input" /></div>
          <div className="form-group"><label className="label" htmlFor="password_konfirmasi">Ulangi Password Baru</label><input id="password_konfirmasi" name="password_konfirmasi" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className="input" /></div>
          {state?.error && <div role="alert" style={{ background: '#fdecec', color: '#b42318', borderRadius: 10, padding: '10px 12px', fontSize: 13 }}>{state.error}</div>}
          <SubmitButton className="btn btn-primary w-full" pendingText="Memproses…">Reset Password</SubmitButton>
        </form>
        <p style={{ marginTop: 16, fontSize: 13, textAlign: 'center' }}><Link href="/admin/login" style={{ color: '#1f7a46', fontWeight: 700 }}>← Kembali ke login</Link></p>
      </div>
    </div>
  );
}
