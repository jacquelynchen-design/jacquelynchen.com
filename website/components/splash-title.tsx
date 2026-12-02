'use client';
import { useEffect, useRef, useState } from 'react';
import { Homemade_Apple, Instrument_Serif } from 'next/font/google';
import localFont from 'next/font/local';
import { icon, usePortfolio } from '@/components/portfolio-shell';
import { copy } from '@/lib/portfolio-copy';

// Alternative hero (test, 2026-12-02), from Jac's Figma "splash" section (Portfolio file 916:11851).
// "Product designer ready to" + a word that changes every half second, each in its own
// typeface. Each swap is a short cross-fade: the old word blurs up and out while the new one
// blurs in from below. At the end, "to" fades out, the full stop fades in and line 1 slides to
// its new centre, while the last word cross-fades into "Your move." and the email button
// (all at once). Reduced motion gets the final state straight away.

// Figma fonts: Homemade Apple, Instrument Serif Italic (Google Fonts), Des Montilles and
// Adobe Caslon Pro Italic (files supplied by Jac, app/fonts).
const apple = Homemade_Apple({ weight: '400', subsets: ['latin'], display: 'swap' });
const instrument = Instrument_Serif({ weight: '400', style: 'italic', subsets: ['latin'], display: 'swap' });
const caslon = localFont({ src: '../app/fonts/AdobeCaslonPro-Italic.otf', weight: '400', style: 'italic', display: 'swap' });
const script = localFont({ src: '../app/fonts/DesMontilles-Regular.otf', weight: '400', display: 'swap' });

const WORDS: [string, string?][] = [
 ['untangle', `${apple.className} splash-small`], ['reframe'], ['make it sexy', instrument.className], ['pivot'], ['pivot back'],
 ['Access Random Memories', `${script.className} splash-script`], ['test the hunch'], ['go through the tickets'], ['find edge cases'],
 ['deliver', `${caslon.className} splash-big`], ['start next monday'], ['ship it'],
];
const STEP = 500;    // ms each word is on screen, transitions included
const FADE = 90;     // ms for a dither out (and again for the dither in)
const END = 520;     // ms for line 1 to slide to its new centre at the end
const END_FADE = 260; // ms for the dithers during that closing move
const LEAD = 350;    // ms before the first word arrives
const MAIL = 'mailto:jacquelynchenwork@gmail.com';
const EASE = 'cubic-bezier(.22,1,.36,1)';

// 4×4 Bayer order: cell i lights up at step BAYER[i]. Frame k shows the k cells lit so far.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CELL = 3;   // px per dither cell
const FRAMES = Array.from({ length: 17 }, (_, k) => {
 const rects = BAYER.map((v, i) => v < k ? `<rect x="${(i % 4) * CELL}" y="${Math.floor(i / 4) * CELL}" width="${CELL}" height="${CELL}"/>` : '').join('');
 return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${CELL * 4}" height="${CELL * 4}" shape-rendering="crispEdges">${rects}</svg>`)}")`;
});
const setMask = (el: HTMLElement, k: number) => {
 if (k >= 16) { el.style.maskImage = el.style.webkitMaskImage = ''; el.style.visibility = ''; return; }
 if (k <= 0) { el.style.visibility = 'hidden'; return; }
 el.style.visibility = '';
 el.style.maskImage = el.style.webkitMaskImage = FRAMES[k];
};
// Dither an element in (dir 1) or out (dir -1) over `ms`.
const dither = (el: HTMLElement, dir: 1 | -1, ms: number, alive: () => boolean) => new Promise<void>(resolve => {
 const t0 = performance.now();
 const tick = (now: number) => {
  if (!alive()) return resolve();
  const p = Math.min(1, (now - t0) / ms);
  setMask(el, Math.round((dir > 0 ? p : 1 - p) * 16));
  if (p < 1) requestAnimationFrame(tick); else resolve();
 };
 setMask(el, dir > 0 ? 0 : 16);
 requestAnimationFrame(tick);
});

// Every typeface sits differently in its line box, so put each word's lowercase body (x-height)
// on the same centre line as New Spirit's. Offset of the x-height middle from the box centre:
// baseline sits at (ascent - descent) / 2 below centre, the x-height middle xh / 2 above that.
const canvas = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
const bodyMid = (el: HTMLElement) => {
 if (!canvas) return 0;
 const cs = getComputedStyle(el);
 canvas.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
 const m = canvas.measureText('x'), f = canvas.measureText('Hxg');
 return (f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2 - m.actualBoundingBoxAscent / 2;
};
const centreWord = (el: HTMLElement, ref: HTMLElement) => {
 el.style.translate = '';
 const shift = bodyMid(ref) - bodyMid(el);
 el.style.translate = Math.abs(shift) > .5 ? `0 ${shift.toFixed(1)}px` : '';
};
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const whenVisible = () => new Promise<void>(resolve => {
 if (document.visibilityState === 'visible') return resolve();
 const on = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', on); resolve(); } };
 document.addEventListener('visibilitychange', on);
});
// Leave a copy of `el` where it is now (inside `box`, which is position:relative), so the real
// element can change straight away while the copy dithers out.
const copyInPlace = (el: HTMLElement, box: HTMLElement) => {
 const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
 const copyEl = el.cloneNode(true) as HTMLElement;
 copyEl.removeAttribute('id'); copyEl.classList.add('splash-ghost');
 Object.assign(copyEl.style, { position: 'absolute', left: `${r.left - b.left}px`, top: `${r.top - b.top}px`, width: `${r.width}px`, margin: '0', pointerEvents: 'none', display: 'inline-block' });
 box.append(copyEl);
 return copyEl;
};

export function SplashTitle() {
 const { language } = usePortfolio();
 const wordRef = useRef<HTMLSpanElement>(null);
 const toRef = useRef<HTMLSpanElement>(null);
 const dotRef = useRef<HTMLSpanElement>(null);
 const ctaRef = useRef<HTMLAnchorElement>(null);
 const lineRef = useRef<HTMLSpanElement>(null);
 const stageRef = useRef<HTMLDivElement>(null);
 const splashRef = useRef<HTMLDivElement>(null);
 const [done, setDone] = useState(false);
 const [run, setRun] = useState(0);

 useEffect(() => {
  const word = wordRef.current, to = toRef.current, dot = dotRef.current, cta = ctaRef.current, line = lineRef.current, stage = stageRef.current, splash = splashRef.current;
  if (!word || !to || !dot || !cta || !line || !stage || !splash) return;
  let alive = true;
  const showFinal = () => { word.textContent = 'Your move.'; word.className = 'splash-word is-final'; word.style.translate = ''; to.style.display = 'none'; dot.style.display = 'inline'; };
  splash.querySelectorAll('.splash-ghost').forEach(n => n.remove());
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { showFinal(); setDone(true); return; }

  setDone(false); word.textContent = ''; word.className = 'splash-word'; to.style.display = ''; dot.style.display = '';
  [word, to, dot].forEach(el => setMask(el, 16)); setMask(cta, 0);
  (async () => {
   await whenVisible();
   // Load every word's typeface up front, so swaps never flash a fallback or measure the wrong font.
   await Promise.all(WORDS.map(([text, cls]) => {
    const probe = document.createElement('span'); probe.className = `splash-word ${cls ?? ''}`; stage.append(probe);
    const cs = getComputedStyle(probe), font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; probe.remove();
    return document.fonts.load(font, text).catch(() => undefined);
   }));
   await document.fonts?.ready; await wait(LEAD);
   const isAlive = () => alive;
   for (let i = 0; i < WORDS.length && alive; i++) {
    const t0 = performance.now();
    if (i > 0) await dither(word, -1, FADE, isAlive);
    if (!alive) return;
    word.textContent = WORDS[i][0];
    word.className = `splash-word ${WORDS[i][1] ?? ''}`;
    centreWord(word, line);
    await dither(word, 1, FADE, isAlive);
    await wait(Math.max(0, STEP - (performance.now() - t0)));
   }
   if (!alive) return;
   // Closing move, all at once: measure line 1's words, change the layout, then slide each word
   // from where it was (FLIP) while "to" dithers out and the full stop dithers in. The last word
   // dithers out where it stood while "Your move." and the button dither in.
   const pieces = Array.from(line.querySelectorAll<HTMLElement>('.splash-w'));
   const before = pieces.map(p => p.getBoundingClientRect());
   const lastWord = copyInPlace(word, stage), lastTo = copyInPlace(to, line);
   showFinal();
   const after = pieces.map(p => p.getBoundingClientRect());
   pieces.forEach((p, i) => {
    const dx = before[i].left - after[i].left, dy = before[i].top - after[i].top;
    if (dx || dy) p.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: END, easing: EASE });
   });
   // "to" rides along with "ready" while it dithers away.
   const r = pieces.length - 1;
   lastTo.animate([{ transform: 'none' }, { transform: `translate(${after[r].left - before[r].left}px,${after[r].top - before[r].top}px)` }], { duration: END, easing: EASE, fill: 'forwards' });
   await Promise.all([
    dither(lastWord, -1, END_FADE, isAlive), dither(lastTo, -1, END_FADE, isAlive),
    dither(dot, 1, END_FADE, isAlive), dither(word, 1, END_FADE, isAlive), dither(cta, 1, END_FADE, isAlive),
   ]);
   lastWord.remove(); lastTo.remove();
   await wait(END - END_FADE + 200);
   if (alive) setDone(true);
  })();
  return () => { alive = false; };
 }, [run]);

 return <div ref={splashRef} className="splash">
  <h1 id="hero-title" lang="en" className="hero-title splash-title">
   <span className="sr-only">Product designer ready. Your move.</span>
   <span ref={lineRef} className="splash-line" aria-hidden="true"><span className="splash-w">Product</span> <span className="splash-w">designer</span> <span className="splash-w">ready<span ref={dotRef} className="splash-dot">.</span></span><span ref={toRef} className="splash-to"> to</span></span>
  </h1>
  <div ref={stageRef} className="splash-stage" lang="en">
   <span ref={wordRef} className="splash-word" aria-hidden="true" />
  </div>
  {/* Figma 917:11961, order swapped by Jac: Contact me (button-S) + Replay (ghost), centred near the bottom of the hero. */}
  <div className="splash-foot">
   <a ref={ctaRef} className="splash-cta" href={MAIL}>{copy[language].contact} <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.4 18 5 16.6 14.6 7H6V5h12v12h-2V8.4Z"/></svg></a>
   <a href="#top" className="splash-replay" aria-hidden={!done} tabIndex={done ? 0 : -1} style={{ visibility: done ? 'visible' : 'hidden' }} onClick={e => { e.preventDefault(); setRun(r => r + 1); }}>Replay <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg></a>
  </div>
 </div>;
}
