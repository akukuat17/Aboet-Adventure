'use server';

import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { timingSafeEqual } from 'node:crypto';
import { redirect } from 'next/navigation';
import { getDb, schema } from '@/db';
import { buatSesi, hapusSesi } from '@/lib/auth';

export type LoginState = { error?: string; email?: string } | null;

export async function login(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const password = String(fd.get('password') ?? '');
  const ingat = fd.get('remember') === 'on';

  if (!email || !password) return { error: 'Email dan password wajib diisi.', email };

  const db = await getDb();
  const [admin] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.email, email)).limit(1);
  const cocok = admin ? await bcrypt.compare(password, admin.password) : false;
  if (!admin || !cocok) {
    await new Promise((r) => setTimeout(r, 500)); // perlambat tebak-tebakan password
    return { error: 'Email atau password salah.', email };
  }

  await buatSesi({ id: admin.id, nama: admin.nama, email: admin.email }, ingat);
  redirect('/admin');
}

export async function logout() {
  await hapusSesi();
  redirect('/admin/login');
}

export type ResetState = { error?: string; email?: string } | null;

function samaAman(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Reset password tanpa login memakai kunci rahasia RESET_KEY dari environment (Vercel) */
export async function resetPassword(_prev: ResetState, fd: FormData): Promise<ResetState> {
  const kunci = String(fd.get('kunci') ?? '');
  const email = String(fd.get('email') ?? '').trim().toLowerCase();
  const baru = String(fd.get('password_baru') ?? '');
  const konfirmasi = String(fd.get('password_konfirmasi') ?? '');
  const rahasia = process.env.RESET_KEY ?? '';

  if (rahasia.length < 12) return { error: 'Fitur reset belum diaktifkan. Atur RESET_KEY (min. 12 karakter) di environment Vercel.', email };
  if (!kunci || !email || !baru) return { error: 'Semua kolom wajib diisi.', email };
  if (baru.length < 8) return { error: 'Password baru minimal 8 karakter.', email };
  if (baru.length > 72) return { error: 'Password baru maksimal 72 karakter.', email };
  if (baru !== konfirmasi) return { error: 'Konfirmasi password tidak sama.', email };

  await new Promise((r) => setTimeout(r, 800)); // perlambat tebak-tebakan kunci
  const db = await getDb();
  const [admin] = await db.select().from(schema.adminUsers).where(eq(schema.adminUsers.email, email)).limit(1);
  if (!samaAman(kunci, rahasia) || !admin) return { error: 'Kunci reset atau email salah.', email };

  await db.update(schema.adminUsers).set({ password: await bcrypt.hash(baru, 10) }).where(eq(schema.adminUsers.id, admin.id));
  redirect('/admin/login?reset=1');
}
