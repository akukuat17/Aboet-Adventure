export const dynamic = 'force-dynamic';

/** Cek versi yang sedang live: buka /api/versi di situs. */
export function GET() {
  return Response.json({
    versi: '2026-11-14-kategori-grid',
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    pesanCommit: process.env.VERCEL_GIT_COMMIT_MESSAGE ?? null,
    lingkungan: process.env.VERCEL_ENV ?? 'lokal',
  });
}
