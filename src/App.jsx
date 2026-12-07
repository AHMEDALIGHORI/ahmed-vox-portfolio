import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CLIPPINGS, GH, HEADLINES, LANGS, PANELS, PROFILE, STATS } from './data/portfolio';
import { useVoxClock } from './hooks/useVoxClock';
import { CopyToast, ExhibitModal, VoxHud } from './components/VoxOverlays';
import { voxAudio } from './utils/voxAudio';

const w = (a, b, extra) => ({ '--a': a, '--b': b, ...extra });
const cam = (frames) => JSON.stringify(frames);
const ext = { target: '_blank', rel: 'noopener noreferrer' };

const BASE = import.meta.env.BASE_URL || './';
const voxUrl = (name) => `${BASE}vox/${name}`;
const TAPES = [voxUrl('tape-h1.webp'), voxUrl('tape-h2.webp'), voxUrl('tape-h3.webp')];

function Hl({ a, b, children }) {
  return (
    <mark className="hl k" style={w(a, b)}>
      {children}
    </mark>
  );
}

function Chapter({ no, title }) {
  return (
    <div className="chapter k" style={w(0.06, 0.14)}>
      <p className="chapterNo">{no}</p>
      <h2 className="chapterTitle">{title}</h2>
      <i className="chapterEdge" aria-hidden="true" />
    </div>
  );
}

export default function App() {
  const root = useRef(null);
  const [activeId, setActiveId] = useState('beat-open');
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [exhibit, setExhibit] = useState(null);
  const [toast, setToast] = useState('');

  const handleHudUpdate = useCallback((id, prog) => {
    setActiveId(id);
    setProgress(prog);
  }, []);

  useVoxClock(root, handleHudUpdate);

  // Auto-Play Film Mode: smoothly plays through the entire explainer, pausing if user interacts
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();

    const stop = () => setPlaying(false);
    const onKey = (e) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        stop();
      }
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', onKey);

    const stepScroll = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (window.scrollY >= maxScroll - 2) {
        setPlaying(false);
        return;
      }
      // Pace the whole explainer to ~48 seconds total
      const pxPerSec = Math.max(240, maxScroll / 48);
      window.scrollBy(0, pxPerSec * dt);
      raf = requestAnimationFrame(stepScroll);
    };

    raf = requestAnimationFrame(stepScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', onKey);
    };
  }, [playing]);

  const togglePlay = () => {
    voxAudio.playClick();
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (!playing && window.scrollY >= maxScroll - 24) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setPlaying((p) => !p);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    voxAudio.setEnabled(next);
  };

  const jumpTo = (id) => {
    setPlaying(false);
    voxAudio.playClick();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const copyEmail = async () => {
    voxAudio.playClick();
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setToast(`Copied ${PROFILE.email}`);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
      return;
    }
    window.setTimeout(() => setToast(''), 2400);
  };

  const n = PANELS.length;
  const top = LANGS[0]?.count || 1;
  const step = 0.26;
  const boardFrames = [];
  PANELS.forEach((_, i) => {
    const s = 0.15 + i * step;
    boardFrames.push([s, (-100 / n) * i, 0, 1, 0], [s + 0.14, (-100 / n) * i, 0, 1, 0]);
  });

  // Pass base-aware asset URLs as CSS custom properties so GitHub Pages subpath works cleanly
  const voxAssetVars = {
    '--paper-tex': `url(${voxUrl('paper.webp')})`,
    '--grain': `url(${voxUrl('grain.webp')})`,
    '--hl-mask': `url(${voxUrl('highlighter.webp')})`,
    '--torn-mask': `url(${voxUrl('torn.webp')})`,
    '--circle-mask': `url(${voxUrl('circle.webp')})`,
    '--arrow-mask': `url(${voxUrl('arrow.webp')})`,
  };

  return (
    <main>
      <div className="vox" ref={root} style={voxAssetVars}>
        <svg className="defs" aria-hidden="true">
          <filter id="vox-boil">
            <feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="0" />
            <feDisplacementMap in="SourceGraphic" scale="4" />
          </filter>
        </svg>

        {/* ============ OPEN ============ */}
        <section id="beat-open" className="beat" data-beat="" style={{ '--len': 1.6 }}>
          <div className="stage">
            <div className="camera" data-cam={cam([[0, 0, 0, 1, 0], [1, 0, -4, 1.18, -1.5]])}>
              <div className="openStrips" aria-hidden="true">
                <i className="torn" style={{ '--c': 'var(--color-tech)', '--r': '-3deg', '--d': '.55s' }} />
                <i className="torn" style={{ '--c': 'var(--color-studio)', '--r': '2deg', '--d': '.7s' }} />
                <i className="torn" style={{ '--c': 'var(--color-learn)', '--r': '-1deg', '--d': '.85s' }} />
              </div>
              <div className="open">
                <p className="chyron" style={{ '--d': '.1s' }}>Explained</p>
                <h1 className="openTitle">
                  <span className="pop" style={{ '--d': '.2s' }}>How one developer</span>{' '}
                  <span className="pop" style={{ '--d': '.35s' }}>ended up building</span>{' '}
                  <span className="pop hlOpen" style={{ '--d': '.5s' }}>three worlds</span>
                </h1>
                <p className="openDek pop" style={{ '--d': '.9s' }}>
                  A frontend engineer and creative 3D developer from Hyderabad, Sindh, with {STATS.repos} public
                  repos. Here is how the 3D, the brands and the AI fit together.
                </p>
              </div>
              <figure className="avi" aria-hidden="true">
                <img src={voxUrl('avi.webp')} alt="" />
                <img
                  className="tape"
                  src={TAPES[0]}
                  alt=""
                  style={{ '--tw': '46%', '--tx': '28%', '--ty': '-3%', '--tr': '-8deg' }}
                />
              </figure>
            </div>
            <a className="home" aria-label="Ahmed Ali Ghori on GitHub" href={GH} {...ext}>
              {PROFILE.home}
            </a>
            <p className="cue" aria-hidden="true">Scroll to play ↓</p>
            <button type="button" className="madeHow" onClick={copyEmail}>
              Copy email · {PROFILE.email}
            </button>
          </div>
        </section>

        {/* ============ 01 THE NUMBERS ============ */}
        <section
          id="beat-numbers"
          className="beat"
          data-beat=""
          aria-label="Chapter 01: The numbers"
          style={{ '--len': 4, '--c': 'var(--color-learn)', '--on': 'var(--color-ink)' }}
        >
          <div className="stage">
            <div
              className="camera"
              data-cam={cam([
                [0.12, 0, 0, 1.25, -2],
                [0.2, 8, 14, 1.55, -1],
                [0.36, 8, 14, 1.55, -1],
                [0.46, -6, 2, 1.5, 0],
                [0.6, -6, 2, 1.5, 0],
                [0.7, 4, -12, 1.45, 1],
                [0.82, 4, -12, 1.45, 1],
                [0.92, 0, 0, 1, 0],
              ])}
            >
              <article className="doc">
                <header className="docHead">
                  <span>GitHub Profile · @AHMEDALIGHORI</span>
                  <span>Synced {STATS.pulledAt}</span>
                </header>
                <h2 className="docTitle">@AHMEDALIGHORI, the public record</h2>
                <p>
                  In about eighteen months, Ahmed published <Hl a={0.2} b={0.3}>{STATS.repos} repositories</Hl>, and{' '}
                  <Hl a={0.28} b={0.36}>{STATS.tsjs} of them</Hl> are TypeScript or JavaScript. His rooftop portfolio is{' '}
                  <Hl a={0.46} b={0.56}>{STATS.buildings} buildings</Hl> made in code, with zero stock 3D assets.
                </p>
                <p>
                  <Hl a={0.7} b={0.78}>GHORI CITY</Hl> lets you drive through {STATS.districts} districts, and LOGOFF-01
                  builds a sneaker from <Hl a={0.74} b={0.82}>{STATS.lugs} generated lugs</Hl>.
                </p>
                <p className="docFoot">
                  Source: GitHub API, github.com/AHMEDALIGHORI, synced {STATS.pulledAt}.
                </p>
              </article>
              <div className="stamp k" style={w(0.86, 0.9)} aria-hidden="true">
                {STATS.repos}
                <small>repos</small>
              </div>
              <i className="circle k" style={w(0.88, 0.96)} aria-hidden="true" />
            </div>
            <Chapter no="01" title="The numbers" />
          </div>
        </section>

        {/* ============ 02 BUILD ============ */}
        <section
          id="beat-build"
          className="beat"
          data-beat=""
          aria-label="Chapter 02: Build"
          style={{ '--len': 4.5, '--c': 'var(--color-tech)', '--on': '#fff' }}
        >
          <div className="stage">
            <div className="camera" data-cam={cam([[0.1, 0, 0, 1.12, 0], [0.18, 0, 0, 1, 0]])}>
              <div className="board" data-pan="" style={{ '--panels': n }} data-cam={cam(boardFrames)}>
                <i className="line k" style={w(0.18, 0.9)} aria-hidden="true" />
                {PANELS.map((pnl, i) => {
                  const s = 0.15 + i * step;
                  return (
                    <div className="panel" key={pnl.year}>
                      <p className="year k" style={w(s, s + 0.03)}>{pnl.year}</p>
                      <figure
                        className="clip clipInteractive k"
                        style={w(s + 0.02, s + 0.05, { '--r': pnl.r })}
                        onClick={() => setExhibit(pnl.exhibit)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setExhibit(pnl.exhibit);
                          }
                        }}
                        aria-label={`Inspect ${pnl.exhibit.title} exhibit`}
                      >
                        <img src={pnl.clip} alt={pnl.alt} loading="lazy" />
                        <img
                          className="tape"
                          src={TAPES[i % 3]}
                          alt=""
                          aria-hidden="true"
                          style={{ '--tw': '38%', '--tx': '31%', '--ty': '-7%', '--tr': i % 2 ? '6deg' : '-5deg' }}
                        />
                        <span className="clipHint">Inspect exhibit ↗</span>
                      </figure>
                      <img
                        className="pin k"
                        src={voxUrl('pin.webp')}
                        alt=""
                        aria-hidden="true"
                        style={w(s + 0.04, s + 0.06)}
                      />
                      <div className="card k" style={w(s + 0.05, s + 0.09)}>
                        <h3>
                          {pnl.company}
                          {pnl.badge && <small>{pnl.badge}</small>}
                        </h3>
                        <p className="role">{pnl.role}</p>
                        <p>{pnl.text}</p>
                      </div>
                      {pnl.stat && (
                        <p className="chyron k statChyron" style={w(s + 0.09, s + 0.12)}>
                          <b>{pnl.stat.b}</b> {pnl.stat.rest}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            <a
              className="go k"
              style={w(0.9, 0.94, { '--c': 'var(--color-tech)', '--on': '#fff' })}
              href={`${GH}?tab=repositories`}
              {...ext}
            >
              Open Build: every repo on GitHub →
            </a>
            <Chapter no="02" title="Build" />
          </div>
        </section>

        {/* ============ 03 BRAND ============ */}
        <section
          id="beat-brand"
          className="beat"
          data-beat=""
          aria-label="Chapter 03: Brand"
          style={{ '--len': 4.5, '--c': 'var(--color-studio)', '--on': '#fff' }}
        >
          <div className="stage">
            <div
              className="camera"
              data-cam={cam([
                [0.12, 0, 0, 1.15, 1],
                [0.2, 0, 0, 1, 0],
                [0.45, 0, 0, 1, 0],
                [0.52, 0, 0, 1.06, -1],
                [0.9, 0, 0, 1.02, 0],
              ])}
            >
              <figure className="chart">
                <figcaption className="k" style={w(0.16, 0.2)}>Public repos by language</figcaption>
                <ol>
                  {LANGS.map((l, i) => (
                    <li
                      key={l.name}
                      className="k"
                      style={w(0.2 + i * 0.035, 0.3 + i * 0.035, { '--w': l.count / top })}
                    >
                      <a href={`${GH}?tab=repositories&language=${l.q}`} {...ext}>
                        {l.name}
                      </a>
                      <span className="bar" {...(i === 0 ? { 'data-top': '' } : {})} />
                      <b>{l.count}</b>
                    </li>
                  ))}
                </ol>
                <div className="note k" style={w(0.42, 0.48)}>
                  <i className="arrow" aria-hidden="true" />
                  <p>
                    {STATS.tsjs} of {STATS.repos} repos are TypeScript or JavaScript
                  </p>
                </div>
              </figure>
              <div className="clippings">
                {CLIPPINGS.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    className="clipping k"
                    style={w(0.52 + i * 0.07, 0.56 + i * 0.07, { '--r': ['-4deg', '3deg', '-2deg', '5deg'][i % 4] })}
                    onClick={() =>
                      setExhibit({
                        code: `EXHIBIT 03-0${i + 1}`,
                        title: c.name,
                        stack: c.tag,
                        image: c.image,
                        summary: c.text,
                        liveUrl: c.url,
                        repoUrl: c.repoUrl,
                      })
                    }
                  >
                    <img
                      className="tape"
                      src={TAPES[i % 3]}
                      alt=""
                      aria-hidden="true"
                      style={{ '--tw': '44%', '--tx': '28%', '--ty': '-9%', '--tr': i % 2 ? '4deg' : '-6deg' }}
                    />
                    <h3>{c.name}</h3>
                    <p>{c.text}</p>
                    <span className="paid">{c.tag}</span>
                  </button>
                ))}
              </div>
            </div>
            <a
              className="go k"
              style={w(0.92, 0.96, { '--c': 'var(--color-studio)', '--on': '#fff' })}
              href={`${GH}?tab=repositories&q=flow`}
              {...ext}
            >
              Open Brand: the storefront builds →
            </a>
            <Chapter no="03" title="Brand" />
          </div>
        </section>

        {/* ============ 04 ROOTS ============ */}
        <section
          id="beat-roots"
          className="beat"
          data-beat=""
          aria-label="Chapter 04: Roots"
          style={{ '--len': 4.5, '--c': 'var(--color-learn)', '--on': 'var(--color-ink)' }}
        >
          <div className="stage">
            <div
              className="camera"
              data-cam={cam([
                [0.12, 0, 0, 1, 0],
                [0.3, 6, -20, 1.7, 0],
                [0.5, 6, -20, 1.7, 0],
                [0.62, 0, 0, 1, 0],
              ])}
            >
              <div className="map" aria-hidden="true">
                <img src={voxUrl('map.webp')} alt="" />
                <img className="mapPin k" src={voxUrl('pin.webp')} alt="" style={w(0.3, 0.34)} />
              </div>
            </div>
            <div className="callout k" style={w(0.33, 0.37)}>
              <b>Sindh</b>
              <p>
                every build ships from <Hl a={0.36} b={0.42}>Hyderabad</Hl>
              </p>
            </div>
            <div className="callout calloutTwo k" style={w(0.4, 0.44)}>
              <b>2022–26</b>
              <p>BS Computer Science at Iqra University, plus AWS and Snowflake GenAI certificates</p>
            </div>
            <div className="headlines">
              <p className="chyron k" style={w(0.6, 0.63)}>So he builds for home, in public</p>
              {HEADLINES.map((h, i) => (
                <a
                  key={h.title}
                  className="headline k"
                  href={h.url}
                  {...ext}
                  style={w(0.64 + i * 0.045, 0.67 + i * 0.045, { '--r': ['-2deg', '1.5deg', '-1deg', '2deg', '-1.5deg'][i] })}
                >
                  <small>{h.tag}</small>
                  {h.title}
                </a>
              ))}
            </div>
            <a
              className="go k"
              style={w(0.9, 0.94, { '--c': 'var(--color-learn)', '--on': 'var(--color-ink)' })}
              href={`mailto:${PROFILE.email}`}
            >
              Say hello: {PROFILE.email} →
            </a>
            <Chapter no="04" title="Roots" />
          </div>
        </section>

        {/* ============ END ============ */}
        <section id="beat-end" className="beat" data-beat="" style={{ '--len': 2 }}>
          <div className="stage">
            <div className="end">
              <h2 className="endTitle k" style={w(0.05, 0.2)}>
                One person. <Hl a={0.2} b={0.35}>Three worlds.</Hl>
              </h2>
              <nav className="doors" aria-label="The three worlds">
                <a
                  className="door k"
                  style={w(0.3, 0.36, { '--c': 'var(--color-tech)', '--on': '#fff', '--r': '-2deg' })}
                  href={PROFILE.portfolio3d}
                  {...ext}
                >
                  <b>Build</b>
                  <span>3D worlds for the browser →</span>
                </a>
                <a
                  className="door k"
                  style={w(0.4, 0.46, { '--c': 'var(--color-studio)', '--on': '#fff', '--r': '1.5deg' })}
                  href={`${GH}?tab=repositories&q=flow`}
                  {...ext}
                >
                  <b>Brand</b>
                  <span>sites for brands →</span>
                </a>
                <a
                  className="door k"
                  style={w(0.5, 0.56, { '--c': 'var(--color-learn)', '--on': 'var(--color-ink)', '--r': '-1deg' })}
                  href="https://wattguard.wattguard-pk.workers.dev"
                  {...ext}
                >
                  <b>AI</b>
                  <span>apps for real problems →</span>
                </a>
              </nav>
              <p className="endFoot k" style={w(0.62, 0.7)}>
                Made with React and plain CSS, with paper, tape, marker and map assets generated in Google Flow AI.{' '}
                <button type="button" className="inlineCopy" onClick={copyEmail}>
                  Copy email
                </button>{' '}
                · <a href={PROFILE.linkedin} {...ext}>LinkedIn</a> · <a href={GH} {...ext}>GitHub</a> ·{' '}
                <a href={PROFILE.whatsapp} {...ext}>WhatsApp →</a>
              </p>
            </div>
            <img className="endAvi k" src={voxUrl('avi.webp')} alt="" aria-hidden="true" style={w(0.45, 0.5)} />
          </div>
        </section>

        <VoxHud
          activeId={activeId}
          progress={progress}
          playing={playing}
          onTogglePlay={togglePlay}
          soundOn={soundOn}
          onToggleSound={toggleSound}
          onJump={jumpTo}
        />

        <ExhibitModal exhibit={exhibit} onClose={() => setExhibit(null)} />
        <CopyToast message={toast} />
      </div>
    </main>
  );
}
