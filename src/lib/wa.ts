export const WA_DEFAULT = process.env.WA_NUMBER || '6285799001985';

export function waUrl(nomor: string | null | undefined, pesan: string): string {
  return `https://wa.me/${nomor || WA_DEFAULT}?text=${encodeURIComponent(pesan)}`;
}

/** Ganti {placeholder} pada template; placeholder tak dikenal diganti '-' */
export function isiTemplate(template: string, data: Record<string, string | number>): string {
  const penuh = template.replace(/\r\n/g, '\n').replace(/\{([a-z_]+)\}/g, (_m, k: string) => (k in data ? String(data[k]) : '-'));
  return penuh;
}

/** Pilihan permintaan tambahan pada form family */
export const ADDITIONAL_OPSI = ['Makan Siang', 'Snack Break'] as const;

/** Susun daftar centang untuk template chat: yang dipilih "[✓]", lainnya "[   ]" */
export function formatAdditional(dipilih: string[]): string {
  return ADDITIONAL_OPSI.map((o) => `${dipilih.includes(o) ? '[✓]' : '[   ]'} ${o}`).join('\n');
}

/**
 * Pastikan checklist Additional ikut terisi walau template di database masih versi lama:
 * baris tetap "[   ] Makan Siang" / "[   ] Snack Break" diubah sesuai pilihan pemesan.
 */
export function selaraskanAdditional(template: string, dipilih: string[]): string {
  if (template.includes('{additional}')) return template;
  return template.replace(/\[[ \t✓✔xX]*\][ \t]*(Makan Siang|Snack Break)/g, (_m, o: string) => `${dipilih.includes(o) ? '[✓]' : '[   ]'} ${o}`);
}
