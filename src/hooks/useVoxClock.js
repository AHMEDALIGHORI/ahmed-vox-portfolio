import { useEffect } from 'react';
import { voxAudio } from '../utils/voxAudio';

const smooth = (t) => t * t * (3 - 2 * t);

function sample(frames, p) {
  if (p <= frames[0][0]) return frames[0];
  const last = frames[frames.length - 1];
  if (p >= last[0]) return last;
  for (let i = 0; i < frames.length - 1; i++) {
    const a = frames[i];
    const b = frames[i + 1];
    if (p >= a[0] && p <= b[0]) {
      const u = smooth((p - a[0]) / (b[0] - a[0] || 1));
      return a.map((v, k) => v + (b[k] - v) * u);
    }
  }
  return last;
}

// Foley cues per beat index (0=open, 1=numbers, 2=build, 3=brand, 4=roots, 5=end)
const FOLEY_CUES = {
  1: [
    { at: 0.07, fn: 'playPaperRip' },
    { at: 0.21, fn: 'playHighlightSwipe' },
    { at: 0.47, fn: 'playHighlightSwipe' },
    { at: 0.71, fn: 'playHighlightSwipe' },
    { at: 0.86, fn: 'playPaperSlap' },
  ],
  2: [
    { at: 0.07, fn: 'playPaperRip' },
    { at: 0.19, fn: 'playPinDrop' },
    { at: 0.45, fn: 'playPinDrop' },
    { at: 0.71, fn: 'playPinDrop' },
  ],
  3: [
    { at: 0.07, fn: 'playPaperRip' },
    { at: 0.52, fn: 'playPaperSlap' },
    { at: 0.66, fn: 'playPaperSlap' },
  ],
  4: [
    { at: 0.07, fn: 'playPaperRip' },
    { at: 0.31, fn: 'playPinDrop' },
    { at: 0.64, fn: 'playPaperSlap' },
  ],
  5: [{ at: 0.31, fn: 'playPaperSlap' }],
};

/**
 * One rAF loop. Per beat: ease --p toward scroll progress (0 when the stage pins,
 * 1 when it lets go), drive every [data-cam] inside it, fire Web Audio foley cues
 * on threshold crossings, and report overall scroll progress + active beat to the HUD.
 * Texture (grain + ink boil) steps at 12fps; motion stays smooth.
 */
export function useVoxClock(rootRef, onHudUpdate) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    root.classList.add('js');
    const turb = root.querySelector('#vox-boil feTurbulence');

    const beats = [...root.querySelectorAll('[data-beat]')].map((el, idx) => ({
      el,
      idx,
      id: el.id || `beat-${idx}`,
      p: 0,
      prevP: 0,
      written: -1,
      cams: [...el.querySelectorAll('[data-cam]')].map((c) => ({
        el: c,
        frames: JSON.parse(c.dataset.cam),
        pan: c.hasAttribute('data-pan'),
      })),
    }));

    let raf = 0;
    let last = performance.now();
    let lastTex = 0;
    let lastHud = 0;
    let frame = 0;
    let lastActiveId = '';

    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const vh = window.innerHeight;
      const phone = window.innerWidth < 760;
      const follow = 1 - Math.exp(-dt * 9);

      let activeId = lastActiveId || (beats[0]?.id ?? 'open');

      for (const beat of beats) {
        const r = beat.el.getBoundingClientRect();
        if (r.top <= vh * 0.45 && r.bottom >= vh * 0.45) {
          activeId = beat.id;
        }
        if (r.bottom < -vh || r.top > vh * 2) continue;

        const span = Math.max(1, r.height - vh);
        const target = Math.min(1, Math.max(0, -r.top / span));
        beat.prevP = beat.p;
        beat.p += (target - beat.p) * follow;
        if (Math.abs(target - beat.p) < 0.0002) beat.p = target;

        // Fire foley when scrolling forward across cue thresholds
        const cues = FOLEY_CUES[beat.idx];
        if (cues && beat.p > beat.prevP) {
          for (const cue of cues) {
            if (beat.prevP < cue.at && beat.p >= cue.at) {
              voxAudio[cue.fn]?.();
            }
          }
        }

        if (beat.p === beat.written) continue;
        beat.written = beat.p;
        beat.el.style.setProperty('--p', beat.p.toFixed(4));

        for (const cam of beat.cams) {
          let [, x, y, s, rot] = sample(cam.frames, beat.p);
          if (phone && !cam.pan) {
            x *= 0.35;
            y *= 0.35;
            s = 1 + (s - 1) * 0.35;
            rot *= 0.35;
          }
          cam.el.style.transform = `translate(${x}%, ${y}%) scale(${s}) rotate(${rot}deg)`;
        }
      }

      if (onHudUpdate && (now - lastHud > 80 || activeId !== lastActiveId)) {
        lastHud = now;
        lastActiveId = activeId;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
        const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        onHudUpdate(activeId, progress);
      }

      if (now - lastTex > 1000 / 12) {
        lastTex = now;
        frame++;
        if (turb && frame % 2 === 0) turb.setAttribute('seed', String(frame % 7));
        root.style.setProperty('--grain-x', `${(frame * 37) % 240}px`);
        root.style.setProperty('--grain-y', `${(frame * 61) % 240}px`);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('js');
    };
  }, [rootRef, onHudUpdate]);
}
