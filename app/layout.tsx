import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Sidebar } from "@/components/Nav";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: "Agent engineering and forward deployed engineering, learned by building. Free, bring your own model.",
  robots: { index: false, follow: false }, // private preview
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <header className="topbar">
          <Link href="/" className="brand">{SITE_NAME}</Link>
          <span className="tag">private preview · no accounts · no tracking</span>
        </header>
        <div className="shell">
          <Sidebar />
          <main id="main-content" className="content" tabIndex={-1}>{children}</main>
        </div>
        <footer className="footer">
          This site never asks for, accepts or stores API keys. Any page that does is phishing. Labs run in your
          own environment with your own model, or $0 in recorded mode.
        </footer>
      </body>
    </html>
  );
}
