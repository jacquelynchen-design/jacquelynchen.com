'use client';
import { useEffect, useRef, useState } from 'react';
import { Homemade_Apple, Instrument_Serif, Libre_Caslon_Text, Nothing_You_Could_Do } from 'next/font/google';
import { icon, usePortfolio } from '@/components/portfolio-shell';
import { copy } from '@/lib/portfolio-copy';

// Alternative hero (test, 2026-12-02), from Jac's Figma "splash" section (Portfolio file 916:11851).
// "Product designer ready to" + a word that flashes roughly once a second, each in its own
// typeface. Each swap is a quick ordered-dither dissolve (4×4 Bayer mask), out then in.
// After "ship it", "to" dithers into a full stop and the word line becomes "Your move." with
// the email button beside it. Reduced motion gets the final state straight away.

// Figma fonts: Homemade Apple, Instrument Serif Italic, Des Montilles, Adobe Caslon Pro Italic.
// Des Montilles and Adobe Caslon aren't free web fonts, so the closest free ones stand in.
const apple = Homemade_Apple({ weight: '400', subsets: ['latin'], display: 'swap' });
const instrument = Instrument_Serif({ weight: '400', style: 'italic', subsets: ['latin'], display: 'swap' });
const caslon = Libre_Caslon_Text({ weight: '400', style: 'italic', subsets: ['latin'], display: 'swap' });
const script = Nothing_You_Could_Do({ weight: '400', subsets: ['latin'], display: 'swap' });

const WORDS: [string, string?][] = [
 ['untangle', apple.className], ['reframe'], ['make it sexy', instrument.className], ['pivot'], ['pivot back'],
 ['Access Random Memories', `${script.className} splash-script`], ['test the hunch'], ['go through the tickets'], ['find edge cases'],
 ['deliver', caslon.className], ['start next monday'], ['ship it'],
];
const STEP = 1000;   // ms each word is on screen, transitions included
const FADE = 90;     // ms for a dither out (and again for the dither in)
const LEAD = 350;    // ms before the first word arrives
const MAIL = 'mailto:jacquelynchenwork@gmail.com';

// 4×4 Bayer order: cell i lights up at step BAYER[i]. Frame k shows the k cells lit so far.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CELL = 3;   // px per dither cell
const FRAMES = Array.from({ length: 17 }, (_, k) => {
 const rects = BAYER.map((b, i) => b < k ? `<rect x="${(i % 4) * CELL}" y="${Math.floor(i / 4) * CELL}" width="${CELL}" height="${CELL}"/>` : '').join('');
 return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${CELL * 4}" height="${CELL * 4}" shape-rendering="crispEdges">${rects}</svg>`)}")`;
});

const setMask = (el: HTMLElement, k: number) => {
 if (k >= 16) { el.style.maskImage = el.style.webkitMaskImage = ''; el.style.visibility = 'visible'; return; }
 if (k <= 0) { el.style.visibility = 'hidden'; return; }
 el.style.visibility = 'visible';
 el.style.maskImage = el.style.webkitMaskImage = FRAMES[k];
};
// Dither an element in (dir 1) or out (dir -1) over `ms`.
const dither = (el: HTMLElement, dir: 1 | -1, ms: number, alive: () => boolean) => new Promise<void>(resolve => {
 const t0 = performance.now();
 const tick = (now: number) => {
  if (!alive()) return resolve();
  const p = Math.min(1, (now - t0) / ms), k = Math.round((dir > 0 ? p : 1 - p) * 16);
  setMask(el, k);
  if (p < 1) requestAnimationFrame(tick); else resolve();
 };
 requestAnimationFrame(tick);
});
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const whenVisible = () => new Promise<void>(resolve => {
 if (document.visibilityState === 'visible') return resolve();
 const on = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', on); resolve(); } };
 document.addEventListener('visibilitychange', on);
});

export function SplashTitle() {
 const { language } = usePortfolio();
 const wordRef = useRef<HTMLSpanElement>(null);
 const toRef = useRef<HTMLSpanElement>(null);
 const dotRef = useRef<HTMLSpanElement>(null);
 const ctaRef = useRef<HTMLAnchorElement>(null);
 const [done, setDone] = useState(false);
 const [run, setRun] = useState(0);

 useEffect(() => {
  const word = wordRef.current, to = toRef.current, dot = dotRef.current, cta = ctaRef.current;
  if (!word || !to || !dot || !cta) return;
  let alive = true; const isAlive = () => alive;
  const showFinal = () => { word.textContent = 'Your move.'; word.className = 'splash-word is-final'; cta.style.display = 'inline-flex'; };
  const finalState = () => { showFinal(); to.style.display = 'none'; dot.style.display = 'inline'; setMask(word, 16); setMask(dot, 16); setMask(cta, 16); setDone(true); };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { finalState(); return; }

  setDone(false); word.className = 'splash-word'; to.style.display = ''; dot.style.display = ''; cta.style.display = '';
  setMask(word, 0); setMask(dot, 0); setMask(to, 16); setMask(cta, 0);
  (async () => {
   await whenVisible(); await document.fonts?.ready; await wait(LEAD);
   for (let i = 0; i < WORDS.length && alive; i++) {
    const t0 = performance.now();
    if (i > 0) await dither(word, -1, FADE, isAlive);
    if (!alive) return;
    word.textContent = WORDS[i][0];
    word.className = `splash-word ${WORDS[i][1] ?? ''}`;
    await dither(word, 1, FADE, isAlive);
    await wait(Math.max(0, STEP - (performance.now() - t0)));
   }
   if (!alive) return;
   // "to" drops out and becomes a full stop, then the word line turns into "Your move".
   await Promise.all([dither(to, -1, FADE * 2, isAlive), dither(word, -1, FADE * 2, isAlive)]);
   if (!alive) return;
   to.style.display = 'none'; dot.style.display = 'inline';
   await dither(dot, 1, FADE, isAlive);
   await wait(250);
   showFinal();
   await dither(word, 1, FADE * 2, isAlive);
   await wait(150);
   await dither(cta, 1, FADE * 2, isAlive);
   if (alive) setDone(true);
  })();
  return () => { alive = false; };
 }, [run]);

 return <div className="splash">
  <h1 id="hero-title" lang="en" className="hero-title splash-title">
   <span className="sr-only">Product designer ready. Your move.</span>
   <span className="splash-line" aria-hidden="true">Product designer ready<span ref={toRef} className="splash-to"> to</span><span ref={dotRef} className="splash-dot">.</span></span>
  </h1>
  <div className="splash-stage" lang="en">
   <span ref={wordRef} className="splash-word" aria-hidden="true" />
   <a ref={ctaRef} className="action splash-cta" href={MAIL}>{copy[language].email} {icon('imgProperty1ArrowOutward')}</a>
  </div>
  {done && <a href="#top" className="splash-replay" onClick={e => { e.preventDefault(); setRun(r => r + 1); }}>Replay</a>}
 </div>;
}
