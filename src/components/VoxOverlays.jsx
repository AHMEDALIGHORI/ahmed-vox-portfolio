import React, { useEffect } from 'react';
import { HUD_CHAPTERS } from '../data/portfolio';
import { voxAudio } from '../utils/voxAudio';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

/**
 * Broadcast-style bottom-right HUD:
 * - Play / Pause Auto-Film Mode (smoothly plays the whole explainer like a Vox video)
 * - Analog Foley Sound ON/OFF (Web Audio API)
 * - Chapter jump pips + thin progress indicator
 */
export function VoxHud({ activeId, progress, playing, onTogglePlay, soundOn, onToggleSound, onJump }) {
  return (
    <aside className="voxHud" aria-label="Explainer controls">
      <div className="voxHudTrack" aria-hidden="true">
        <span className="voxHudFill" style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className="voxHudRow">
        <button
          type="button"
          className={`voxHudBtn ${playing ? 'isOn' : ''}`}
          onClick={onTogglePlay}
          aria-pressed={playing}
          title={playing ? 'Pause auto-play film' : 'Play as a Vox film'}
        >
          <span>{playing ? '❚❚' : '▶'}</span>
          <span>{playing ? 'Pause' : 'Play film'}</span>
        </button>

        <button
          type="button"
          className={`voxHudBtn ${soundOn ? 'isOn' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundOn}
          title={soundOn ? 'Mute paper & marker foley' : 'Enable paper & marker foley'}
        >
          <span>{soundOn ? 'SFX ON' : 'SFX OFF'}</span>
        </button>

        <nav className="voxHudPips" aria-label="Jump to chapter">
          {HUD_CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`voxHudPip ${activeId === ch.id ? 'isActive' : ''}`}
              onClick={() => onJump(ch.id)}
              title={`${ch.short} ${ch.label}`}
            >
              {ch.short}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}

/**
 * Paper-cutout Exhibit Dossier modal opened when clicking any Build screenshot or Brand clipping.
 */
export function ExhibitModal({ exhibit, onClose }) {
  useEffect(() => {
    if (!exhibit) return;
    voxAudio.playPaperSlap();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exhibit, onClose]);

  if (!exhibit) return null;

  const hasLive = exhibit.liveUrl && exhibit.liveUrl !== exhibit.repoUrl;

  return (
    <div
      className="exhibitBackdrop"
      role="dialog"
      aria-modal="true"
      aria-label={exhibit.title}
      onClick={onClose}
    >
      <article className="exhibitSheet" onClick={(e) => e.stopPropagation()}>
        <img
          className="tape"
          src="./vox/tape-h2.webp"
          alt=""
          aria-hidden="true"
          style={{ '--tw': '34%', '--tx': '33%', '--ty': '-5%', '--tr': '-4deg' }}
        />
        <header className="exhibitHead">
          <span>{exhibit.code || 'EXHIBIT FILE'}</span>
          <button type="button" className="exhibitClose" onClick={onClose} aria-label="Close exhibit">
            Close ✕
          </button>
        </header>

        {exhibit.image && (
          <figure className="exhibitShot">
            <img src={exhibit.image} alt={exhibit.title} />
          </figure>
        )}

        <h3 className="exhibitTitle">{exhibit.title}</h3>
        <p className="exhibitStack">{exhibit.stack}</p>
        <p className="exhibitSummary">{exhibit.summary}</p>

        <div className="exhibitActions">
          {hasLive && (
            <a className="exhibitBtn primary" href={exhibit.liveUrl} {...ext}>
              Open Live Demo ↗
            </a>
          )}
          {exhibit.repoUrl && (
            <a
              className={`exhibitBtn ${hasLive ? 'secondary' : 'primary'}`}
              href={exhibit.repoUrl}
              {...ext}
            >
              View on GitHub ↗
            </a>
          )}
        </div>
      </article>
    </div>
  );
}

/**
 * Editorial toast for Copy Email feedback.
 */
export function CopyToast({ message }) {
  if (!message) return null;
  return (
    <div className="voxToast" role="status" aria-live="polite">
      {message}
    </div>
  );
}
