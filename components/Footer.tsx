import Link from "next/link";
import { getCopyright } from "@/lib/getStaticYear";
import { t } from "@/lib/i18n";

interface FooterProps {
  lang: string;
}

const categories = [
  "finance", "health", "text-tools", "developer-tools", "converters", "calculators", "other",
] as const;

export default function Footer({ lang }: FooterProps) {
  const prefix = lang === "en" ? "" : `/${lang}`;
  return (
    <>
      <style>{`
.footer-link {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  text-decoration: none;
  transition: color 0.15s;
}
.footer-link:hover {
  color: var(--color-primary);
}
      `}</style>
      <footer
        role="contentinfo"
        aria-label="Site footer"
        style={{
          borderTop: "1px solid var(--color-border)",
          background: "var(--color-bg-secondary)",
          marginTop: "var(--spacing-2xl)",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "var(--spacing-2xl) var(--spacing-md)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "var(--spacing-xl)",
          }}
        >
          {/* Column 1: Categories */}
          <div>
            <h3
              style={{
                fontSize: "0.875rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--color-text-muted)",
                marginBottom: "var(--spacing-sm)",
              }}
            >
              {t(lang, "common", "nav.categories")}
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {categories.map((cat) => (
                <li key={cat} style={{ marginBottom: "var(--spacing-xs)" }}>
                  <Link
                    href={`${prefix}/${cat}/`}
                    className="footer-link"
                  >
                    {t(lang, "common", `categories.${cat}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {/* Column 2: Quick Links */}
          <div>
            <h3
              style={{
                fontSize: "0.875rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--color-text-muted)",
                marginBottom: "var(--spacing-sm)",
              }}
            >
              {t(lang, "common", "footer.links")}
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              <li style={{ marginBottom: "var(--spacing-xs)" }}>
                <Link
                  href={`${prefix}/privacy/`}
                  className="footer-link"
                >
                  {t(lang, "common", "footer.privacy")}
                </Link>
              </li>
              <li style={{ marginBottom: "var(--spacing-xs)" }}>
                <Link
                  href={`${prefix}/contact/`}
                  className="footer-link"
                >
                  {t(lang, "common", "footer.contact")}
                </Link>
              </li>
              <li style={{ marginBottom: "var(--spacing-xs)" }}>
                <Link
                  href={`${prefix}/about/`}
                  className="footer-link"
                >
                  {t(lang, "common", "footer.about")}
                </Link>
              </li>

            </ul>
          </div>
          {/* Column 3: Copyright / About */}
          <div>
            <h3
              style={{
                fontSize: "0.875rem",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--color-text-muted)",
                marginBottom: "var(--spacing-sm)",
              }}
            >
              WrightKit
            </h3>
            <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)", marginBottom: "var(--spacing-sm)" }}>
              {t(lang, "common", "tagline")}
            </p>
            <p style={{ fontSize: "0.8125rem", color: "var(--color-text-muted)" }}>
              {t(lang, "common", "footer.disclaimer")}
            </p>
            <p
              style={{
                fontSize: "0.8125rem",
                color: "var(--color-text-muted)",
                marginTop: "var(--spacing-md)",
              }}
            >
              {getCopyright(lang)}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
