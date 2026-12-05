import Link from 'next/link';
import OutfitMatcher from '../../components/OutfitMatcher';
import { MATCH_COLOURS, MATCH_ITEMS, matchQuestion, matchSlug } from '../../lib/matching';

export const metadata = {
  title: 'Outfit Matcher: Which Pants Go With My Shirt?',
  description: 'Pick the shirt or pants you already have and its colour. PrimeFit shows the colours that match it, with pieces to buy under ₹699, ₹999 or ₹1,499.',
  alternates: { canonical: '/match' },
};

const POPULAR = [['navy', 'shirt'], ['white', 'shirt'], ['black', 'shirt'], ['sky blue', 'shirt'], ['black', 't-shirt'], ['olive', 't-shirt'], ['beige', 'trousers'], ['black', 'trousers'], ['grey', 'trousers'], ['blue', 'jeans'], ['black', 'jeans'], ['maroon', 'shirt']];

export default async function MatchPage({ searchParams }) {
  const params = await searchParams;
  const item = MATCH_ITEMS.some((entry) => entry.value === params?.item) ? params.item : '';
  const colour = MATCH_COLOURS.some((entry) => entry.value === params?.colour) ? params.colour : '';
  const budget = [0, 699, 999, 1499].includes(Number(params?.budget)) ? Number(params.budget) : 999;

  return <section className="page-shell match-page">
    <div className="page-intro">
      <p className="eyebrow"><span className="eyebrow-line" /> OUTFIT MATCHER</p>
      <h1 className="split-heading">Got a shirt? <em>Find the pants.</em></h1>
      <p>Tell us what you already own and its colour. We'll show the colours that go with it, and pieces to complete the outfit within your budget.</p>
    </div>
    <OutfitMatcher key={`${item}-${colour}`} initial={{ item, colour, budget }} />
    <nav className="match-popular" aria-label="Popular matches">
      <h2>Popular questions</h2>
      <div>{POPULAR.map(([c, i]) => <Link key={c + i} href={`/match/${matchSlug(c, i)}`}>{matchQuestion(c, i)}</Link>)}</div>
    </nav>
  </section>;
}
