import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/caveat/400.css";
import "@fontsource/caveat/600.css";
import "@fontsource/caveat/700.css";
import "./globals.css";
import { Providers } from "./providers";
import { PencilFilters } from "@/components/ui/pencil-filters";

export const metadata: Metadata = {
  title: {
    default: "COMMONS — Putuskan bersama. Bangun bersama.",
    template: "%s · COMMONS",
  },
  // Server-rendered metadata cannot read the stored locale, so it follows the default
  // UI language (Indonesian). The in-app copy switches live via I18nProvider.
  description:
    "Platform mini DAO open source dan local-first dengan voting snapshot, aturan kuorum, dan eksekusi treasury yang diatur governance.",
  applicationName: "COMMONS",
  keywords: ["DAO", "governance", "Ethereum", "voting snapshot", "open source"],
  authors: [{ name: "COMMONS contributors" }],
  creator: "COMMONS",
  publisher: "COMMONS",
  category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    siteName: "COMMONS",
    title: "COMMONS — Putuskan bersama. Bangun bersama.",
    description:
      "Platform mini DAO open source dan local-first dengan voting snapshot, aturan kuorum, dan eksekusi treasury yang diatur governance.",
  },
  twitter: {
    card: "summary",
    title: "COMMONS — Putuskan bersama. Bangun bersama.",
    description:
      "Governance DAO open source dan local-first: voting snapshot, aturan kuorum, eksekusi treasury bertimelock.",
  },
};

export const viewport: Viewport = {
  themeColor: "#F4F1E9",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // `lang` is corrected to the stored locale by I18nProvider on mount; Indonesian is
    // the default so the static HTML matches the default UI language.
    <html lang="id" suppressHydrationWarning>
      <body>
        <PencilFilters />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
