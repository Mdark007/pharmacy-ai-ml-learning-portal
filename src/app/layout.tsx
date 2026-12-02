import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '../providers/AppProvider';
import CookieConsentBanner from '../components/CookieConsentBanner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://mripscodex.web.app'),
  title: {
    default: 'MRIPS CODEX | Pharmacy AI & ML Learning Portal (mripscodex)',
    template: '%s | MRIPS CODEX (mripscodex)',
  },
  description: 'MRIPS CODEX (mripscodex) - Premier interactive learning portal for pharmacy students studying AI & Machine Learning. Features compound builders, neural network simulators, SMILES syntax challenges, and real-time academic leaderboards.',
  keywords: [
    'mripscodex',
    'mrips codex',
    'mrips',
    'MRIPS CODEX',
    'mripscodex portal',
    'mripscodex web app',
    'pharmacy ai ml learning portal',
    'pharmacy machine learning',
    'pharmaceutical computational portal',
    'mrips codex learning',
  ],
  authors: [{ name: 'MRIPS CODEX Team', url: 'https://mripscodex.web.app' }],
  creator: 'MRIPS CODEX',
  publisher: 'MRIPS CODEX',
  alternates: {
    canonical: 'https://mripscodex.web.app',
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/mrips-logo.png',
    shortcut: '/mrips-logo.png',
    apple: '/mrips-logo.png',
  },
  openGraph: {
    title: 'MRIPS CODEX | Pharmacy AI & ML Learning Portal (mripscodex)',
    description: 'Interactive AI and Machine Learning playground tailored for pharmacy students. Master drug discovery models, chemical structure builders, and bio-logic circuits.',
    url: 'https://mripscodex.web.app',
    siteName: 'MRIPS CODEX (mripscodex)',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MRIPS CODEX (mripscodex) - Pharmacy AI & ML Portal',
    description: 'Interactive AI & ML learning portal for pharmacy students.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://mripscodex.web.app/#website',
      'url': 'https://mripscodex.web.app/',
      'name': 'MRIPS CODEX',
      'alternateName': ['mripscodex', 'mrips codex', 'MRIPS CODEX Portal'],
      'description': 'Interactive AI and ML learning playground for pharmacy students.',
      'publisher': {
        '@type': 'Organization',
        'name': 'MRIPS CODEX',
        'url': 'https://mripscodex.web.app',
      },
    },
    {
      '@type': 'EducationalApplication',
      '@id': 'https://mripscodex.web.app/#application',
      'url': 'https://mripscodex.web.app/',
      'name': 'MRIPS CODEX (mripscodex)',
      'applicationCategory': 'EducationalApplication',
      'operatingSystem': 'Web Browser',
      'description': 'Pharmacy AI and ML interactive learning platform featuring chemical compound builders and neural network simulators.',
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('pharmai_theme');
                  if (saved === 'light') {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.classList.add('light-theme');
                  } else {
                    document.documentElement.classList.add('dark');
                    document.documentElement.classList.remove('light-theme');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={inter.className}>
        <AppProvider>
          {children}
          <CookieConsentBanner />
        </AppProvider>
      </body>
    </html>
  );
}

