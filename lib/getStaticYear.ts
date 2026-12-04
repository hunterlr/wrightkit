export function getStaticYear(): number {
  return 2026;
}

export function getStaticDate(): string {
  return "2026-06-22";
}

export function getCopyright(lang: string): string {
  const year = getStaticYear();
  const text: Record<string, string> = {
    en: 'All rights reserved.',
    zh: '保留所有权利。',
    es: 'Todos los derechos reservados.',
    fr: 'Tous droits réservés.',
    de: 'Alle Rechte vorbehalten.',
    hi: 'सर्वाधिकार सुरक्षित।',
  };
  return `© ${year} WrightKit. ${text[lang] || text.en}`;
}
