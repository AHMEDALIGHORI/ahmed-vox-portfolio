import React from 'react';

/**
 * Yellow chisel-tip highlighter that swipes left-to-right across a single phrase
 * using CSS mask (/vox/highlighter.webp) + clip-path driven by --t.
 */
export function Highlight({ a, b, color, children }) {
  return (
    <mark
      className="k hl"
      style={{
        '--a': a,
        '--b': b,
        ...(color ? { '--hl-color': color } : null),
      }}
    >
      {children}
    </mark>
  );
}

/**
 * Red felt-marker circle that draws itself around a number/word via
 * intersected circle.webp + conic-gradient sweep.
 */
export function MarkerCircle({ a, b, color, children }) {
  return (
    <span className="mcircle-wrap">
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="k mcircle ink-boil"
        style={{
          '--a': a,
          '--b': b,
          ...(color ? { '--circle-color': color } : null),
        }}
      />
    </span>
  );
}

/**
 * Full-bleed Vox chapter cover card with a torn paper strip hanging off the bottom
 * that slides up & tears away over progress window [0.05..0.14].
 */
export function ChapterCard({ num, kicker, title, subtitle, bg, fg = 'var(--ink)' }) {
  return (
    <div
      className="k chapter-card"
      style={{
        '--a': 0.05,
        '--b': 0.14,
        '--card-bg': bg,
        '--card-fg': fg,
      }}
    >
      <div className="chapter-card-inner">
        <div className="chapter-card-kicker">{kicker}</div>
        <div className="chapter-card-num">{num}</div>
        <h2 className="chapter-card-title">{title}</h2>
        {subtitle && <p className="chapter-card-sub">{subtitle}</p>}
      </div>
      <div aria-hidden="true" className="torn ink-boil chapter-card-tear" />
    </div>
  );
}
