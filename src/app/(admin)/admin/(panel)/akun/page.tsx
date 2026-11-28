import type { Metadata } from 'next';
import { wajibAdmin } from '@/lib/auth';
import { hapusFotoProfil, ubahFoto, ubahPassword, ubahProfil } from '@/actions/akun';
import { getSettings } from '@/lib/queries';
import SubmitButton from '@/components/admin/SubmitButton';

export const metadata: Metadata = { title: 'Akun Saya' };

export default async function Akun() {
  const sesi = await wajibAdmin();
  const kunci = `avatar_admin_${sesi.id}`;
  const avatar = (await getSettings([kunci]))[kunci];
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 animate-fade-in">
        <h1 className="font-heading font-extrabold text-2xl md:text-3xl text-gray-900">Akun Saya</h1>
        <p className="text-gray-600 mt-1">Ubah email login dan password admin</p>
      </div>

      <div className="space-y-6">
        <div className="card animate-fade-in">
          <div className="card-header"><h3 className="font-heading font-bold text-lg text-gray-900">Foto Profil</h3></div>
          <div className="card-body">
            <div className="flex items-center gap-5 flex-wrap">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="Foto profil" width={96} height={96} className="rounded-full object-cover border" style={{ width: 96, height: 96 }} />
              ) : (
                <span className="rounded-full bg-primary-soft text-primary-dark font-extrabold flex items-center justify-center" style={{ width: 96, height: 96, fontSize: 38 }}>{sesi.nama.trim().charAt(0).toUpperCase()}</span>
              )}
              <form action={ubahFoto} className="flex-1 min-w-[220px]">
                <input type="file" name="foto" accept="image/*" required className="input" />
                <p className="text-xs text-gray-500 mt-1">JPG/PNG/WebP, maks. 2 MB. Otomatis dipotong persegi.</p>
                <div className="flex gap-2 mt-3">
                  <SubmitButton className="btn btn-primary" pendingText="Mengunggah…">Simpan Foto</SubmitButton>
                </div>
              </form>
            </div>
            {avatar && (
              <form action={hapusFotoProfil} className="mt-3">
                <SubmitButton className="btn btn-ghost" pendingText="Menghapus…">Hapus Foto</SubmitButton>
              </form>
            )}
          </div>
        </div>

        <form action={ubahProfil} className="card animate-fade-in">
          <div className="card-header"><h3 className="font-heading font-bold text-lg text-gray-900">Profil &amp; Email Login</h3></div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="nama" className="label">Nama <span className="text-primary">*</span></label>
              <input id="nama" name="nama" defaultValue={sesi.nama} required maxLength={100} className="input" autoComplete="name" />
            </div>
            <div className="form-group">
              <label htmlFor="email" className="label">Email Login <span className="text-primary">*</span></label>
              <input id="email" name="email" type="email" defaultValue={sesi.email} required maxLength={255} className="input" autoComplete="email" />
              <p className="text-xs text-gray-500 mt-1">Gunakan email asli yang aktif. Email ini dipakai untuk masuk ke panel admin.</p>
            </div>
            <div className="form-group">
              <label htmlFor="password" className="label">Password Saat Ini <span className="text-primary">*</span></label>
              <input id="password" name="password" type="password" required className="input" autoComplete="current-password" />
              <p className="text-xs text-gray-500 mt-1">Diperlukan untuk mengonfirmasi perubahan.</p>
            </div>
            <div className="save-bar">
              <SubmitButton className="btn btn-primary btn-lg">Simpan Profil</SubmitButton>
            </div>
          </div>
        </form>

        <form action={ubahPassword} className="card animate-fade-in">
          <div className="card-header"><h3 className="font-heading font-bold text-lg text-gray-900">Ubah Password</h3></div>
          <div className="card-body">
            <div className="form-group">
              <label htmlFor="password_lama" className="label">Password Lama <span className="text-primary">*</span></label>
              <input id="password_lama" name="password_lama" type="password" required className="input" autoComplete="current-password" />
            </div>
            <div className="form-group">
              <label htmlFor="password_baru" className="label">Password Baru <span className="text-primary">*</span></label>
              <input id="password_baru" name="password_baru" type="password" required minLength={8} maxLength={72} className="input" autoComplete="new-password" />
              <p className="text-xs text-gray-500 mt-1">Minimal 8 karakter.</p>
            </div>
            <div className="form-group">
              <label htmlFor="password_konfirmasi" className="label">Ulangi Password Baru <span className="text-primary">*</span></label>
              <input id="password_konfirmasi" name="password_konfirmasi" type="password" required minLength={8} maxLength={72} className="input" autoComplete="new-password" />
            </div>
            <div className="save-bar">
              <SubmitButton className="btn btn-primary btn-lg">Ubah Password</SubmitButton>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
