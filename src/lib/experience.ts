// src/lib/experience.ts — di admin jenis kerja ditulis di ujung peran: "Back-End Developer - Intern".
// Label situs berbahasa Inggris, sedangkan isi database memakai singkatan bulan Indonesia.

const KIND: Record<string, string> = { intern: 'Internship', volunteer: 'Volunteer', kontrak: 'Contract' };
const MONTH: Record<string, string> = { Mei: 'May', Agu: 'Aug', Okt: 'Oct', Des: 'Dec', Sekarang: 'Present' };

/** Pisahkan jabatan dari jenis kerja; tanda hubung lain ("Back-End") dibiarkan. */
export function splitRole(role: string): { title: string; kind: string } {
  const match = role.match(/^(.*\S)\s+-\s+(\w+)$/);
  const kind = match && KIND[match[2].toLowerCase()];
  return kind ? { title: match[1], kind } : { title: role, kind: '' };
}

/** "Agu 2026 - Sekarang" → "Aug 2026 – Present". */
export const formatPeriod = (period: string) =>
  period.replace(/\s+-\s+/g, ' – ').replace(/\b(Mei|Agu|Okt|Des|Sekarang)\b/g, (word) => MONTH[word]);
