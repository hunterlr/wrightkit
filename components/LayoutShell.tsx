import Header from './Header';
import Footer from './Footer';
import CookieConsent from './CookieConsent';
import EmbedMode from './EmbedMode';

export interface CookieTexts {
  title: string;
  description: string;
  necessary: string;
  analytics: string;
  marketing: string;
  acceptAll: string;
  rejectAll: string;
  savePreferences: string;
}

interface LayoutShellProps {
  lang: string;
  category?: string;
  cookieTexts: CookieTexts;
  children: React.ReactNode;
}

export default function LayoutShell({ lang, category, cookieTexts, children }: LayoutShellProps) {
  return (
    <>
      <EmbedMode />
      <Header lang={lang} category={category} />
      <main>{children}</main>
      <Footer lang={lang} />
      <CookieConsent lang={lang} cookieTexts={cookieTexts} />
    </>
  );
}
