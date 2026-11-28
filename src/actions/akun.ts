'use server';

import { eq, and, ne } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { getDb, schema } from '@/db';
import { buatSesi, wajibAdmin } from '@/lib/auth';
import { getSettings, setSetting } from '@/lib/queries';
import { hapusFoto, simpanFoto, UploadError } from '@/lib/storage';
import { flash, str } from './util';

const P = '/admin/akun';
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function ambilAdmin(id: number, passwordSekarang: string) {
  const db = await getDb();
  const [admin] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.id, id)).limit(1);
  if (!admin) return null;
  if (!(await bcrypt.compare(passwordSekarang, admin.password))) {
    await new Promise((r) => setTimeout(r, 500));
    return null;
  }
  return admin;
}

/** Ubah password: wajib password lama, baru minimal 8 karakter dan harus dikonfirmasi */
export async function ubahPassword(fd: FormData) {
  const sesi = await wajibAdmin();
  const lama = String(fd.get('password_lama') ?? '');
  const baru = String(fd.get('password_baru') ?? '');
  const konfirmasi = String(fd.get('password_konfirmasi') ?? '');

  if (!lama || !baru) flash(P, 'error', 'Password lama dan baru wajib diisi.');
  if (baru.length < 8) flash(P, 'error', 'Password baru minimal 8 karakter.');
  if (baru.length > 72) flash(P, 'error', 'Password baru maksimal 72 karakter.');
  if (baru !== konfirmasi) flash(P, 'error', 'Konfirmasi password tidak sama.');
  if (baru === lama) flash(P, 'error', 'Password baru harus berbeda dari password lama.');

  const admin = await ambilAdmin(sesi.id, lama);
  if (!admin) flash(P, 'error', 'Password lama salah.');

  const db = await getDb();
  await db.update(schema.adminUsers).set({ password: await bcrypt.hash(baru, 10) }).where(eq(schema.adminUsers.id, sesi.id));
  flash(P, 'success', 'Password berhasil diubah.');
}

/** Ubah nama dan email login (wajib konfirmasi dengan password saat ini) */
export async function ubahProfil(fd: FormData) {
  const sesi = await wajibAdmin();
  const nama = str(fd, 'nama');
  const email = str(fd, 'email').toLowerCase();
  const password = String(fd.get('password') ?? '');

  if (!nama || nama.length > 100) flash(P, 'error', 'Nama wajib diisi (maks. 100 karakter).');
  if (!EMAIL_OK.test(email) || email.length > 255) flash(P, 'error', 'Format email tidak valid.');
  if (!password) flash(P, 'error', 'Masukkan password saat ini untuk menyimpan perubahan.');

  const admin = await ambilAdmin(sesi.id, password);
  if (!admin) flash(P, 'error', 'Password salah.');

  const db = await getDb();
  const [dipakai] = await db.select({ id: schema.adminUsers.id }).from(schema.adminUsers).where(and(eq(schema.adminUsers.email, email), ne(schema.adminUsers.id, sesi.id))).limit(1);
  if (dipakai) flash(P, 'error', 'Email tersebut sudah dipakai akun lain.');

  await db.update(schema.adminUsers).set({ nama, email }).where(eq(schema.adminUsers.id, sesi.id));
  await buatSesi({ id: sesi.id, nama, email }, true); // perbarui sesi agar nama/email baru langsung terpakai
  revalidatePath('/admin', 'layout');
  flash(P, 'success', 'Profil berhasil diperbarui. Gunakan email baru untuk login berikutnya.');
}

const kunciAvatar = (id: number) => `avatar_admin_${id}`;

/** Unggah / ganti foto profil admin (dipotong persegi 256px) */
export async function ubahFoto(fd: FormData) {
  const sesi = await wajibAdmin();
  const file = fd.get('foto');
  if (!(file instanceof File) || file.size === 0) flash(P, 'error', 'Pilih file foto terlebih dahulu.');
  let url: string;
  try {
    url = await simpanFoto(file as File, 'avatar', 256);
  } catch (e) {
    if (e instanceof UploadError) flash(P, 'error', e.message);
    throw e;
  }
  const { [kunciAvatar(sesi.id)]: lama } = await getSettings([kunciAvatar(sesi.id)]);
  await setSetting(kunciAvatar(sesi.id), url);
  await hapusFoto(lama);
  revalidatePath('/admin', 'layout');
  flash(P, 'success', 'Foto profil diperbarui.');
}

export async function hapusFotoProfil() {
  const sesi = await wajibAdmin();
  const { [kunciAvatar(sesi.id)]: lama } = await getSettings([kunciAvatar(sesi.id)]);
  await setSetting(kunciAvatar(sesi.id), null);
  await hapusFoto(lama);
  revalidatePath('/admin', 'layout');
  flash(P, 'success', 'Foto profil dihapus.');
}
