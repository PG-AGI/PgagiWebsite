import type { Metadata } from "next";
import Script from "next/script";
// Self-hosted fonts (public/fonts). Defines --font-poppins, --font-plus-jakarta and
// --font-inter. Replaces next/font/google so the build never downloads from Google.
import "@/styles/fonts.css";
import "@/styles/app/globals.scss";
import { AuthProvider } from "@/contexts/AuthContext";
import Providers from "@/contexts/providers";
import { SmoothScrollProvider } from "@/contexts/SmoothScrollContext";
import NavWrapper from "@/components/organisms/base/NavWrapper";
import Footer from "@/components/organisms/Footer";
import PageTransition from "@/components/organisms/PageTransition";

// Preloaded like next/font did: only Poppins, Latin subset.
const PRELOAD_FONTS = [
  '/fonts/poppins/poppins-v24-latin-400.woff2',
  '/fonts/poppins/poppins-v24-latin-600.woff2',
];

export const metadata: Metadata = {
  title: "PGAGI",
  description:
    "Your Go-To AI Consultancy For AI Research, AI Products, AI Solutions, AI MVP Design, Idea Validation",
  icons: "favicon.ico",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthProvider>
      <Providers>
        <SmoothScrollProvider>
          <html
            lang="en"
            suppressHydrationWarning
            translate="no"
          >
            <head>
              {PRELOAD_FONTS.map((href) => (
                <link
                  key={href}
                  rel="preload"
                  href={href}
                  as="font"
                  type="font/woff2"
                  crossOrigin="anonymous"
                />
              ))}
              <link rel="icon" href="/landing/PGAGI-logo.png" type="image/png" />
              <link rel="apple-touch-icon" href="/landing/PGAGI-logo.png" />
              {/* DNS prefetch for analytics — preconnect is skipped by lazyOnload scripts during Lighthouse */}
              <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
              <link rel="dns-prefetch" href="https://www.google-analytics.com" />

              <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
              <meta name="google" content="notranslate" />
              {/* Google Tag Manager — only loads when ID is configured */}
              {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GTM_ID && (
                <Script id="google-tag-manager" strategy="lazyOnload">
                  {`
                  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                  })(window,document,'script','dataLayer','${process.env.NEXT_PUBLIC_GTM_ID}');
                `}
                </Script>
              )}

              {/* Google Analytics — only loads when ID is configured */}
              {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GA_ID && (
                <Script
                  src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
                  strategy="lazyOnload"
                />
              )}
              {process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_GA_ID && (
                <Script id="google-analytics" strategy="lazyOnload">
                  {`
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
                `}
                </Script>
              )}

              {/* Structured Data */}
              <Script
                id="structured-data"
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "Organization",
                    "name": "PGAGI",
                    "url": "https://pgagi.in",
                  }),
                }}
              />
              {/* DataFast Analytics */}
              {process.env.NODE_ENV === 'production' && (
                <Script
                  strategy="afterInteractive"
                  data-website-id="dfid_ScLgcSKCkChuKsrvgG1Pa"
                  data-domain="pgagi.in"
                  src="https://datafa.st/js/script.js"
                />
              )}
            </head>

            <body>
              <noscript>
                <iframe
                  src="https://www.googletagmanager.com/ns.html?id=GTM-TD3PQLP6"
                  height="0"
                  width="0"
                  className="gtmNoScriptFrame"
                ></iframe>
              </noscript>
              <NavWrapper />
              <main className="layoutMain">
                <PageTransition>
                  {children}
                </PageTransition>
              </main>
              <Footer />
            </body>
          </html>
        </SmoothScrollProvider>
      </Providers>
    </AuthProvider>
  );
}
