// Options for the outfit matcher. The pairing rules live in the backend (services/matching.js).
export const MATCH_ITEMS = [
  { value: 'shirt', label: 'Shirt', side: 'top' },
  { value: 't-shirt', label: 'T-shirt', side: 'top' },
  { value: 'polo', label: 'Polo', side: 'top' },
  { value: 'trousers', label: 'Trousers / chinos', side: 'bottom' },
  { value: 'jeans', label: 'Jeans', side: 'bottom' },
];

export const MATCH_COLOURS = [
  { value: 'white', hex: '#f7f6f2' }, { value: 'black', hex: '#151515' }, { value: 'navy', hex: '#1f2a44' },
  { value: 'sky blue', hex: '#8cc1e6' }, { value: 'blue', hex: '#3a62a8' }, { value: 'grey', hex: '#9a9c9e' },
  { value: 'beige', hex: '#d8c6a5' }, { value: 'olive', hex: '#5d6532' }, { value: 'brown', hex: '#6b4a30' },
  { value: 'maroon', hex: '#6b1f2a' }, { value: 'green', hex: '#3f7d4e' }, { value: 'pink', hex: '#f0b9c6' },
  { value: 'yellow', hex: '#ecc94b' },
];

export const MATCH_BUDGETS = [{ value: 699, label: 'Under ₹699' }, { value: 999, label: 'Under ₹999' }, { value: 1499, label: 'Under ₹1,499' }, { value: 0, label: 'Any price' }];

export const hexFor = (colour) => MATCH_COLOURS.find((item) => item.value === colour)?.hex || '#e7e7df';
export const cap = (text) => (text ? text[0].toUpperCase() + text.slice(1) : '');

// SEO pages: /match/navy-shirt, /match/beige-trousers, /match/blue-jeans ...
export function matchSlug(colour, item) {
  return `${colour.replace(/\s+/g, '-')}-${item}`;
}

export function parseMatchSlug(slug) {
  for (const item of MATCH_ITEMS) {
    if (!slug.endsWith(`-${item.value}`)) continue;
    const colour = slug.slice(0, -item.value.length - 1).replace(/-/g, ' ');
    if (MATCH_COLOURS.some((entry) => entry.value === colour)) return { item: item.value, colour };
  }
  return null;
}

export function allMatchSlugs() {
  return MATCH_ITEMS.flatMap((item) => MATCH_COLOURS.map((colour) => matchSlug(colour.value, item.value)));
}

// "What pants go with a navy shirt?" / "What shirt goes with beige trousers?"
export function matchQuestion(colour, item) {
  const side = MATCH_ITEMS.find((entry) => entry.value === item)?.side;
  const thing = item === 'trousers' || item === 'jeans' ? `${colour} ${item}` : `a ${colour} ${item}`;
  return side === 'top' ? `What pants go with ${thing}?` : `What shirt goes with ${thing}?`;
}
