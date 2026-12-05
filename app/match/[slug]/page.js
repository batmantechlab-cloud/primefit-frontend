import Link from 'next/link';
import { notFound } from 'next/navigation';
import OutfitMatcher from '../../../components/OutfitMatcher';
import { backendGet } from '../../../lib/server';
import { jsonLd, siteUrl } from '../../../lib/site';
import { MATCH_ITEMS, allMatchSlugs, cap, matchQuestion, matchSlug, parseMatchSlug } from '../../../lib/matching';

export const revalidate = 3600;

export function generateStaticParams() {
  return allMatchSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const parsed = parseMatchSlug(slug);
  if (!parsed) return { title: 'Not found', robots: { index: false } };
  const question = matchQuestion(parsed.colour, parsed.item);
  const data = await backendGet(`/api/products/match?item=${encodeURIComponent(parsed.item)}&colour=${encodeURIComponent(parsed.colour)}&budget=999`);
  const answer = data?.pairs?.map((pair) => pair.label).join(', ');
  const title = `${cap(parsed.colour)} ${parsed.item} matching ${MATCH_ITEMS.find((i) => i.value === parsed.item).side === 'top' ? 'pants' : 'shirt'}: ${data?.pairs?.length || 4} colours that work`;
  const description = `${question} ${answer ? `Best matches: ${answer}.` : ''} See the outfits and shop pieces under ₹999.`;
  return { title, description, alternates: { canonical: `/match/${slug}` }, openGraph: { title, description, url: `/match/${slug}` } };
}

export default async function MatchAnswerPage({ params }) {
  const { slug } = await params;
  const parsed = parseMatchSlug(slug);
  if (!parsed) notFound();
  const data = await backendGet(`/api/products/match?item=${encodeURIComponent(parsed.item)}&colour=${encodeURIComponent(parsed.colour)}&budget=999`);
  const question = matchQuestion(parsed.colour, parsed.item);
  const answer = data?.pairs?.length
    ? `The best matches for ${parsed.item === 'trousers' || parsed.item === 'jeans' ? '' : 'a '}${parsed.colour} ${parsed.item} are ${data.pairs.map((pair) => pair.label).join(', ')}. ${data.pairs[0].reason}.`
    : '';
  const others = MATCH_ITEMS.filter((entry) => entry.value !== parsed.item).map((entry) => matchSlug(parsed.colour, entry.value));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: `${siteUrl()}/match/${slug}`,
    mainEntity: [{ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer || question } }],
  };

  return <section className="page-shell match-page">
    {answer && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />}
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/match">Outfit matcher</Link><span>/</span><span aria-current="page">{cap(parsed.colour)} {parsed.item}</span></nav>
    <div className="page-intro">
      <p className="eyebrow"><span className="eyebrow-line" /> OUTFIT MATCHER</p>
      <h1 className="split-heading">{question}</h1>
      {answer && <p>{answer}</p>}
    </div>
    <OutfitMatcher initial={{ item: parsed.item, colour: parsed.colour, budget: 999 }} initialData={data} />
    <nav className="match-popular" aria-label="Related matches">
      <h2>Also asked</h2>
      <div>{others.map((other) => { const p = parseMatchSlug(other); return <Link key={other} href={`/match/${other}`}>{matchQuestion(p.colour, p.item)}</Link>; })}</div>
    </nav>
  </section>;
}
