// src/lib/org-logos.ts — logo organisasi di /about, dicocokkan dari nama di database.
// Berkas di public/images/orgs berasal dari situs atau akun resmi, kecuali Len (Wikipedia).
// Latarnya transparan; hanya warna yang terlalu gelap untuk latar hitam yang dicerahkan.
// `color` = warna khas logonya, versi doff, dipakai angka dan latar kartu. Organisasi tanpa logo memakai ikon biasa.

const LOGOS: [pattern: RegExp, file: string, color: string][] = [
  [/syifa/i, 'smkit-assyifa', '#3fa79c'],
  [/google cloud arcade/i, 'google-cloud-arcade', '#d9b24a'],
  [/ringkai/i, 'ringkai-binar', '#8f9a5f'],
  [/\blapi\b/i, 'lapi-itb', '#7f7fd6'],
  [/\blen\b/i, 'len-industri', '#d94a3f'],
  [/satu interaksi/i, 'satu-interaksi', '#4f86cf'],
  [/maqdis/i, 'maqdis', '#4f86cf'],
];

export function orgLogo(organization: string): { src: string; color: string } | null {
  const hit = LOGOS.find(([pattern]) => pattern.test(organization));
  return hit ? { src: `/images/orgs/${hit[1]}.webp`, color: hit[2] } : null;
}
