import type { Metadata } from 'next';
import './globals.css';
import { categories } from '@/lib/categories';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  title: { default: 'The Education Society — Education News', template: '%s | The Education Society' },
  description: 'Trusted education news and original reporting from India and around the world.',
  metadataBase: new URL(baseUrl),
  openGraph: { type: 'website', siteName: 'The Education Society', locale: 'en_IN' },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: 'The Education Society',
    url: baseUrl,
    description: 'Independent education journalism and reporting.'
  };
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'The Education Society',
    url: baseUrl,
    potentialAction: { '@type': 'SearchAction', target: `${baseUrl}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' }
  };
  return <html lang="en"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify([organization, website])}} />
    <header className="masthead"><div className="shell"><div className="topline">
      <a className="brand" href="/" aria-label="The Education Society home"><span className="brand-seal">TES</span><span className="brand-name">THE EDUCATION<br/><strong>SOCIETY</strong></span></a>
      <div className="tagline">Independent education journalism<br/><span>India &amp; the world</span></div>
      <a className="editor-link" href="/admin">Editorial desk <span>↗</span></a>
    </div><nav className="nav" aria-label="Main categories">
      <a href="/">Top Stories</a>{categories.filter(c => c.slug !== 'top-stories').map(c=><a key={c.slug} href={`/category/${c.slug}`}>{c.name}</a>)}
    </nav></div></header>
    {children}
    <footer className="footer"><div className="shell footer-inner"><a className="footer-brand" href="/">The Education Society</a><span>Independent education journalism. Stories are attributed to their original sources.</span><span>© {new Date().getFullYear()} The Education Society</span></div></footer>
  </body></html>;
}
