import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { CourseChrome } from "@/components/Nav";
import { SITE_NAME } from "@/lib/site";
import { NAV_GROUPS } from "@/lib/outline";
import { fontBody, fontDisplay, fontMono } from "@/lib/fonts";

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: "Learn to build, test and ship AI agents: a free course for working developers.",
  robots: { index: false, follow: false }, // private preview
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fontDisplay.variable} ${fontBody.variable} ${fontMono.variable}`}>
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <header className="topbar">
          <Link href="/" className="brand">{SITE_NAME}</Link>
          <details className="topnav">
            <summary>Course</summary>
            <ul>
              {NAV_GROUPS.map((g) => (
                <li key={g.id}><Link href={g.items[0].href}>{g.heading.split(" · about")[0]}</Link></li>
              ))}
            </ul>
          </details>
          <span className="tag">private preview · no accounts · no tracking</span>
        </header>
        <CourseChrome>{children}</CourseChrome>
        <footer className="footer">
          This site never asks for, accepts or stores API keys. Any page that does is phishing. Labs run in your
          own environment with your own model, or $0 in recorded mode.
        </footer>
      </body>
    </html>
  );
}
