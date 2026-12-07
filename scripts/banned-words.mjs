// Words and claims the site must not use (plan, Global Constraints), with the two allowed exceptions:
// the privacy policy names iCloud Backup (as the phone's own backup, not a feature) and the terms
// mention lifetime voucher access.

export const BANNED = [
  { label: 'testimonials', pattern: /\btestimonials?\b/i },
  { label: 'ratings', pattern: /\bratings?\b/i },
  { label: 'awards', pattern: /\baward(s|-winning)?\b/i },
  { label: 'compliant', pattern: /\bcompliant\b/i },
  { label: 'on-device', pattern: /\bon[- ]device\b/i },
  { label: 'offline', pattern: /\boffline\b/i },
  { label: 'iCloud backup', pattern: /\biCloud backup\b/i },
  { label: 'Google Drive backup', pattern: /\bGoogle Drive backup\b/i },
  { label: 'the only', pattern: /\bthe only\b/i },
  { label: 'specialist', pattern: /\bspeciali[sz](t|ts|e|es|ed|ing)\b/i },
  { label: 'best', pattern: /\bbest\b/i },
  { label: 'yearly', pattern: /\byearly\b/i },
  { label: 'lifetime', pattern: /\blifetime\b/i },
  { label: 'price', pattern: /£\s?\d[\d,]*(\.\d\d)?\s*(\/|a|per|each)\s*(month|mo|year|yr|week)\b|£\s?\d+\.99\b/i },
  { label: 'user numbers', pattern: /\b\d[\d,]*\+?\s+(happy\s+)?(users|downloads|customers|subscribers)\b/i },
  // Emoji and other pictographs, but not ©, ® or ™.
  { label: 'emoji', pattern: /(?![©®™])\p{Extended_Pictographic}/u },
];

export const EXCEPTIONS = {
  '/privacy-policy/': ['iCloud backup', 'Google Drive backup'],
  '/terms/': ['lifetime'],
};

export function findBanned(text, pagePath = '/') {
  const allowed = EXCEPTIONS[pagePath] ?? [];
  const problems = [];
  for (const { label, pattern } of BANNED) {
    if (allowed.includes(label)) continue;
    const m = text.match(pattern);
    if (m) {
      const from = Math.max(0, m.index - 40);
      problems.push({ word: label, context: text.slice(from, m.index + m[0].length + 40).replace(/\s+/g, ' ').trim() });
    }
  }
  return problems;
}
