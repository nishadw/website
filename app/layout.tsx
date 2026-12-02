import type { Metadata } from "next"
import { DM_Sans, Source_Serif_4 } from "next/font/google"
import "./globals.css"
import { PHProvider, Themed } from './providers'
import TopNav from '../components/TopNav'
import { externalLinks } from '@/lib/links'

// Self-hosted at build time by next/font: no request to Google at runtime.
const sans = DM_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-sans", display: "swap" })
const serif = Source_Serif_4({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" })

const SITE = "https://www.nishad.page"
const DESCRIPTION = "Researcher and engineer \u2014 software, game theory, statistics, machine learning."

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Nishad Wajge",
  description: DESCRIPTION,
  icons: {
    icon: '/icon.png?v=3',
  },
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "Nishad Wajge",
    title: "Nishad Wajge",
    description: DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Nishad Wajge" }],
  },
  twitter: { card: "summary_large_image", title: "Nishad Wajge", description: DESCRIPTION, images: ["/og.png"] },
}

// Tells search engines which profiles are the same person as this page.
const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Nishad Wajge",
  url: SITE,
  description: DESCRIPTION,
  sameAs: externalLinks.map((l) => l.href),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <body className="bg-page text-body antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-page focus:px-3 focus:py-1 text-accent"
        >
          Skip to content
        </a>
        <Themed>
          <PHProvider>
            <TopNav />
            <main id="main" className="pt-12">
              {children}
            </main>
          </PHProvider>
        </Themed>
      </body>
    </html>
  )
}
