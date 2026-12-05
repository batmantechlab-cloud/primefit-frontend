'use client';

import { useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard';
import { apiRequest, formatPrice } from '../lib/api';
import { MATCH_BUDGETS, MATCH_COLOURS, MATCH_ITEMS, cap, hexFor } from '../lib/matching';

// Two blocks, top and bottom, so shoppers see the outfit before the products.
function OutfitPreview({ top, bottom }) {
  return <div className="outfit-preview" aria-hidden="true">
    <span className="outfit-top" style={{ background: hexFor(top) }} />
    <span className="outfit-bottom" style={{ background: hexFor(bottom) }} />
  </div>;
}

export default function OutfitMatcher({ initial = {}, initialData = null }) {
  const [item, setItem] = useState(initial.item || '');
  const [colour, setColour] = useState(initial.colour || '');
  const [budget, setBudget] = useState(initial.budget ?? 999);
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const firstRun = useRef(Boolean(initialData));
  const resultsRef = useRef(null);

  useEffect(() => {
    if (!item || !colour) return;
    if (firstRun.current) { firstRun.current = false; return; }
    const query = new URLSearchParams({ item, colour, ...(budget ? { budget: String(budget) } : {}) });
    window.history.replaceState(null, '', `/match?${query}`);
    let live = true;
    setLoading(true); setError('');
    apiRequest(`/api/products/match?${query}`)
      .then((result) => { if (live) { setData(result); resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } })
      .catch((e) => live && setError(e.message || 'Could not load matches. Please try again.'))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [item, colour, budget]);

  const side = MATCH_ITEMS.find((entry) => entry.value === item)?.side;
  const ready = item && colour;

  function share() {
    const url = window.location.href;
    const text = `${cap(colour)} ${item}? These colours match it: ${url}`;
    if (navigator.share) navigator.share({ title: 'PrimeFit outfit matcher', text, url }).catch(() => {});
    else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  }

  async function copy() {
    await navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  }

  return <div className="matcher">
    <fieldset className="matcher-step">
      <legend><span>1</span> What do you already have?</legend>
      <div className="filter-row matcher-wrap">{MATCH_ITEMS.map((entry) => <button key={entry.value} type="button" aria-pressed={item === entry.value} className={`filter-chip ${item === entry.value ? 'active' : ''}`} onClick={() => setItem(entry.value)}>{entry.label}</button>)}</div>
    </fieldset>

    <fieldset className="matcher-step">
      <legend><span>2</span> What colour is it?</legend>
      <div className="swatch-grid">{MATCH_COLOURS.map((entry) => <button key={entry.value} type="button" aria-pressed={colour === entry.value} className={`swatch ${colour === entry.value ? 'active' : ''}`} onClick={() => setColour(entry.value)}>
        <i style={{ background: entry.hex }} />{cap(entry.value)}
      </button>)}</div>
    </fieldset>

    <fieldset className="matcher-step">
      <legend><span>3</span> Budget for the new piece</legend>
      <div className="filter-row matcher-wrap">{MATCH_BUDGETS.map((entry) => <button key={entry.value} type="button" aria-pressed={budget === entry.value} className={`filter-chip ${budget === entry.value ? 'active' : ''}`} onClick={() => setBudget(entry.value)}>{entry.label}</button>)}</div>
    </fieldset>

    <div ref={resultsRef} className="matcher-results" aria-live="polite">
      {!ready && <p className="matcher-hint">Pick what you have and its colour. We'll show the colours that go with it, and pieces to buy.</p>}
      {ready && loading && <div className="product-state"><span className="loading-orb" /><p>Finding colours that match…</p></div>}
      {error && <p className="form-error" role="alert">{error}</p>}

      {ready && !loading && data?.pairs && data.colour === colour && data.item === item && <>
        <div className="matcher-head">
          <h2>Wear your {data.label} with:</h2>
          <div className="matcher-share">
            <button type="button" className="button button-dark button-small" onClick={share}>Share on WhatsApp <span>↗</span></button>
            <button type="button" className="button button-quiet button-small" onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
          </div>
        </div>

        {data.pairs.map((pair, index) => {
          const [top, bottom] = side === 'top' ? [colour, pair.colour] : [pair.colour, colour];
          const cheapest = pair.products.filter((product) => product.price).sort((a, b) => a.price - b.price)[0];
          const allOver = pair.products.length > 0 && pair.products.every((product) => product.overBudget);
          return <section className="match-pair" key={pair.colour}>
            <header className="match-pair-head">
              <OutfitPreview top={top} bottom={bottom} />
              <div>
                <p className="eyebrow"><span className="eyebrow-line" /> MATCH {index + 1}{index === 0 ? ' · BEST' : ''}</p>
                <h3>{cap(pair.label)}</h3>
                <p>{pair.reason}.</p>
              </div>
            </header>

            {pair.shop.length > 0 && <div className="match-shop">
              {pair.shop.map((link) => <a key={link.store} className="button button-quiet button-small" href={link.url} target="_blank" rel="sponsored nofollow noopener noreferrer">
                {cap(pair.label)}{data.budget ? ` under ${formatPrice(data.budget)}` : ''} on {link.store} <span>↗</span>
              </a>)}
            </div>}

            {pair.products.length > 0
              ? <>
                {allOver && <p className="match-note">Nothing under {formatPrice(data.budget)} in our picks yet{cheapest ? `. Lowest here is ${formatPrice(cheapest.price)}` : ''}. The store links above show cheaper options.</p>}
                <div className="product-rail">{pair.products.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}</div>
              </>
              : <p className="match-note">No {pair.label} in our picks yet. Use the store links above.</p>}
          </section>;
        })}
        <p className="affiliate-note">PrimeFit may earn a commission when you buy through these links, at no extra cost to you.</p>
      </>}
    </div>
  </div>;
}
