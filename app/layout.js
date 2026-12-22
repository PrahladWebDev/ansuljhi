import "@fontsource/rozha-one/latin-400.css";
import "@fontsource/rozha-one/devanagari-400.css";
import "@fontsource/mukta/latin-400.css";
import "@fontsource/mukta/latin-600.css";
import "@fontsource/mukta/latin-ext-400.css";
import "@fontsource/kalam/latin-400.css";
import "@fontsource/kalam/latin-700.css";
import "./globals.css";
import Link from "next/link";
import SoundToggle from "@/components/SoundToggle";
import ThemeToggle from "@/components/ThemeToggle";

const site = process.env.SITE_URL || "http://localhost:3060";
export const metadata = {
  metadataBase: new URL(site),
  title: { default: "Ansuljhi: the world’s unsolved files", template: "%s | Ansuljhi" },
  description: "Mysteries from India and around the world as open case files. Every statement is marked as fact, witness account, theory or speculation, with sources you can check.",
  openGraph: { siteName: "Ansuljhi", type: "website", locale: "en" },
  twitter: { card: "summary_large_image" },
};
export const viewport = { themeColor: "#17332B" };

// Before anything is drawn: the reader's own choice, or else the setting of their device.
const THEME = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link href="/" className="logo"><span lang="hi">अनसुलझी</span> Ansuljhi</Link>
          <nav><Link href="/files">All files</Link><Link href="/map">Map</Link><Link href="/method">How we label claims</Link><SoundToggle /><ThemeToggle /></nav>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <p><b>Ansuljhi</b> Found a mistake or a better source? <Link href="/report">Tell us</Link> and we’ll correct the file.</p>
          <p><Link href="/files">All files</Link><Link href="/map">Map</Link><Link href="/method">How we label claims</Link></p>
        </footer>
      </body>
    </html>
  );
}
