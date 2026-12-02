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
 ['untangle', apple.className], ['reframe'], ['make it sexy', instrument.className], ['pivot'], ['pivot back'],
 ['Access Random Memories', script.className], ['test the hunch'], ['go through the tickets'], ['find edge cases'],
 ['deliver', caslon.className], ['start next monday'], ['ship it'],
];
const STEP = 500;    // ms each word is on screen, transitions included
const SWAP = 260;    // ms for a cross-fade between two words
const END = 520;     // ms for the closing move into "Product designer ready. Your move."
const LEAD = 350;    // ms before the first word arrives
const MAIL = 'mailto:jacquelynchenwork@gmail.com';
const EASE = 'cubic-bezier(.22,1,.36,1)';
const OUT = [{ opacity: 1, filter: 'blur(0)', transform: 'translateY(0)' }, { opacity: 0, filter: 'blur(6px)', transform: 'translateY(-14px)' }];
const IN = [{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(14px)' }, { opacity: 1, filter: 'blur(0)', transform: 'translateY(0)' }];

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const whenVisible = () => new Promise<void>(resolve => {
 if (document.visibilityState === 'visible') return resolve();
 const on = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', on); resolve(); } };
 document.addEventListener('visibilitychange', on);
});
// Leave a copy of `el` where it is now (inside `box`, which is position:relative) and fade it out,
// so the real element can change straight away and fade in underneath.
const fadeOutCopy = (el: HTMLElement, box: HTMLElement, frames: Keyframe[], ms: number, shiftX = 0) => {
 if (!el.textContent) return;
 const r = el.getBoundingClientRect(), b = box.getBoundingClientRect();
 const copyEl = el.cloneNode(true) as HTMLElement;
 copyEl.removeAttribute('id'); copyEl.classList.add('splash-ghost');
 Object.assign(copyEl.style, { position: 'absolute', left: `${r.left - b.left}px`, top: `${r.top - b.top}px`, width: `${r.width}px`, margin: '0', pointerEvents: 'none', display: 'block' });
 box.append(copyEl);
 const keyed = shiftX ? frames.map((f, i) => ({ ...f, transform: `translateX(${i ? shiftX : 0}px) ${f.transform ?? ''}` })) : frames;
 copyEl.animate(keyed, { duration: ms, easing: EASE, fill: 'forwards' }).finished.then(() => copyEl.remove(), () => copyEl.remove());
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
  const showFinal = () => { word.textContent = 'Your move.'; word.className = 'splash-word is-final'; cta.style.display = 'inline-flex'; to.style.display = 'none'; dot.style.display = 'inline'; };
  splash.querySelectorAll('.splash-ghost').forEach(n => n.remove());
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { showFinal(); setDone(true); return; }

  setDone(false); word.textContent = ''; word.className = 'splash-word'; to.style.display = ''; dot.style.display = ''; cta.style.display = '';
  (async () => {
   await whenVisible(); await document.fonts?.ready; await wait(LEAD);
   for (let i = 0; i < WORDS.length && alive; i++) {
    const t0 = performance.now();
    fadeOutCopy(word, stage, OUT, SWAP * .8);
    word.textContent = WORDS[i][0];
    word.className = `splash-word ${WORDS[i][1] ?? ''}`;
    word.animate(IN, { duration: SWAP, easing: EASE });
    await wait(Math.max(0, STEP - (performance.now() - t0)));
   }
   if (!alive) return;
   // Closing move, all at once: measure line 1's words, change the layout, then slide each word
   // from where it was (FLIP) while "to" fades out where it stood and the full stop fades in.
   const pieces = Array.from(line.querySelectorAll<HTMLElement>('.splash-w'));
   const before = pieces.map(p => p.getBoundingClientRect());
   const toBox = to.getBoundingClientRect(), readyBox = before[before.length - 1];
   fadeOutCopy(word, stage, OUT, END * .8);
   showFinal();
   const after = pieces.map(p => p.getBoundingClientRect());
   pieces.forEach((p, i) => {
    const dx = before[i].left - after[i].left, dy = before[i].top - after[i].top;
    if (dx || dy) p.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: END, easing: EASE });
   });
   // "to" rides along with "ready" as it fades.
   const ghostTo = to.cloneNode(true) as HTMLElement;
   const lb = line.getBoundingClientRect();
   Object.assign(ghostTo.style, { display: 'inline-block', position: 'absolute', left: `${toBox.left - lb.left}px`, top: `${toBox.top - lb.top}px`, pointerEvents: 'none' });
   ghostTo.classList.add('splash-ghost'); line.append(ghostTo);
   const rdx = after[after.length - 1].left - readyBox.left, rdy = after[after.length - 1].top - readyBox.top;
   ghostTo.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${rdx}px,${rdy}px)` }], { duration: END * .6, easing: EASE, fill: 'forwards' }).finished.then(() => ghostTo.remove(), () => ghostTo.remove());
   dot.animate([{ opacity: 0 }, { opacity: 1 }], { duration: END, easing: 'ease-out' });
   word.animate(IN, { duration: END, easing: EASE });
   cta.animate(IN, { duration: END, easing: EASE });
   await wait(END + 200);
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
   <a ref={ctaRef} className="action splash-cta" href={MAIL}>{copy[language].email} {icon('imgProperty1ArrowOutward')}</a>
  </div>
  {done && <a href="#top" className="splash-replay" onClick={e => { e.preventDefault(); setRun(r => r + 1); }}>Replay <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg></a>}
 </div>;
}
