'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PLATFORM_NAMES, apiUrl, formatPrice, swatchFor } from '../lib/api';

export default function ProductCard({ product, index = 0 }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const store = product.storeName || PLATFORM_NAMES[product.platform] || 'Store';

  // Tracks the pointer for the soft spotlight on hover.
  function onMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }

  return <article className="product-card" style={{ '--i': index % 12 }} onMouseMove={onMove}>
    <a className="product-image-wrap" href={apiUrl(product.shopUrl)} target="_blank" rel="sponsored nofollow noopener noreferrer" aria-label={`Shop ${product.name} on ${store}`}>
      {product.image && !loaded && !failed && <span className="image-skeleton" />}
      {product.image && !failed
        ? <img className={`primary-image ${loaded ? 'is-loaded' : ''}`} src={product.image} alt={product.name} loading="lazy" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
        : <ColourTile product={product} store={store} />}
      {product.hoverImage && !failed && <img className="hover-image" src={product.hoverImage} alt="" loading="lazy" aria-hidden="true" />}
      <span className="card-spotlight" />
      <div className="card-badges">
        {product.matchPercent ? <span className="match-badge"><i style={{ '--p': product.matchPercent }} />{product.matchPercent}% your style</span> : null}
        {product.discountPercent >= 10 ? <span className="discount-badge">−{product.discountPercent}%</span>
          : product.valueTag === 'Great price' ? <span className="discount-badge value-badge">Great price</span> : null}
      </div>
      {product.matchReason && <span className="match-tag">{product.matchReason}</span>}
      {product.reasons?.length > 1 && <ul className="card-reasons">{product.reasons.map((reason) => <li key={reason}>{reason}</li>)}</ul>}
      <span className="product-open">Shop on {store} <span>↗</span></span>
    </a>
    <div className="product-details">
      <div className="product-meta-row"><span className="product-brand">{product.brand || product.category}</span>{store.toLowerCase() !== (product.brand || '').toLowerCase() && <span className="platform-pill">{store}</span>}</div>
      <h2 title={product.name}><Link href={`/p/${product.id}`}>{product.name}</Link></h2>
      <div className="product-price-row">
        {product.priceHidden ? <span className="price-check">Check price on {store}</span> : <strong>{formatPrice(product.price)}</strong>}
        {product.originalPrice > product.price && <s>{formatPrice(product.originalPrice)}</s>}
        {product.originalPrice > product.price && <span className="save-amount">Save {formatPrice(product.originalPrice - product.price)}</span>}
        {product.rating ? <span className="product-rating">★ {product.rating.toFixed(1)}{product.ratingCount ? <em> ({product.ratingCount >= 1000 ? `${(product.ratingCount / 1000).toFixed(1)}k` : product.ratingCount})</em> : null}</span> : null}
      </div>
      {product.qualityTag && <div className="product-actions-row"><span className="quality-pill">{product.qualityTag}</span></div>}
    </div>
  </article>;
}

export function ColourTile({ product, store }) {
  const swatch = swatchFor(product);
  return <div className="product-image-missing colour-tile" style={{ background: swatch.background, color: swatch.color }}>
    {swatch.label}<span>See it on {store}</span>
  </div>;
}

export function ProductSkeleton({ count = 6 }) {
  return Array.from({ length: count }, (_, index) => <div className="product-card skeleton-card" key={index} aria-hidden="true">
    <div className="product-image-wrap"><span className="image-skeleton" /></div>
    <div className="product-details"><span className="skeleton-line short" /><span className="skeleton-line" /><span className="skeleton-line mid" /></div>
  </div>);
}
