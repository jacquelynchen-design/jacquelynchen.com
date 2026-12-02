export const sectionIds = ['overview', 'research', 'design', 'testing', 'takeaways'] as const;

/* Figures follow the refined Figma frame "Scoot / EN / Desktop" (840:685).
   Every size is in Figma pixels on the 854px-wide stage; the page scales them with the stage width.
   A "window" or "phone" is a Paper 400 device outline with 10px padding around the screen; an "image" has no outline. */
export type ScootDevice = { kind: 'window' | 'phone' | 'image'; src: string; width: number; height: number; box: [number, number]; position?: string };
export type ScootFigure = { height: number; gap: number; devices: ScootDevice[] };

const s = (name: string) => `/assets/scoot/${name}.png`;
const desk = (name: string, position?: string): ScootDevice => ({ kind: 'window', src: s(name), width: 1440, height: 1024, box: [543, 393], position });
const mob = (name: string, position?: string): ScootDevice => ({ kind: 'phone', src: s(name), width: 390, height: 844, box: [195, 393], position });
const pair = (name: string): ScootFigure => ({ height: 487, gap: 40, devices: [desk(`${name}-desk`), mob(`${name}-mob`)] });

export const scootFigures = {
  'old-home': { height: 643, gap: 40, devices: [
    { kind: 'window', src: s('old-home-1'), width: 1077, height: 1407, box: [391, 531], position: 'center' },
    { kind: 'window', src: s('old-home-2'), width: 926, height: 1441, box: [391, 643], position: 'center' },
  ] },
  homepage: pair('homepage'),
  'career-finder-old': { height: 337, gap: 40, devices: [
    { kind: 'image', src: s('career-finder-internships'), width: 976, height: 572, box: [387, 223] },
    { kind: 'image', src: s('career-finder-corporate'), width: 976, height: 572, box: [387, 223] },
  ] },
  'keyword-home': pair('homepage'),
  'job-board': { height: 767, gap: 40, devices: [
    { kind: 'window', src: s('job-board-long-desk'), width: 1440, height: 2456, box: [453, 767] },
    { kind: 'phone', src: s('job-board-long-mob'), width: 390, height: 3049, box: [162, 767] },
  ] },
  'job-description': { height: 767, gap: 24, devices: [
    { kind: 'window', src: s('job-description-long-desk'), width: 1440, height: 1847, box: [453, 575] },
    { kind: 'phone', src: s('job-description-long-mob-1'), width: 390, height: 2503, box: [162, 767] },
    { kind: 'phone', src: s('job-description-long-mob-2'), width: 390, height: 2606, box: [162, 767] },
  ] },
  'skills-analysis': pair('skills-analysis'),
  'skills-five': pair('skills-five'),
  'skills-matches': pair('skills-matches'),
  // Sector highlights: the Figma crops show the lower part of the homepage.
  sector: { height: 487, gap: 40, devices: [desk('sector-desk', '50% 72%'), mob('sector-mob', '50% 87%')].map(device => ({ ...device, width: device.kind === 'window' ? 1440 : 300, height: device.kind === 'window' ? 2611 : 4096 })) },
  'skills-callout': { height: 230, gap: 0, devices: [{ kind: 'image', src: s('skills-callout'), width: 400, height: 118, box: [420, 124] }] },
} as Record<string, ScootFigure>;
export type ScootFigureId = 'old-home'|'homepage'|'career-finder-old'|'keyword-home'|'job-board'|'job-description'|'skills-analysis'|'skills-five'|'skills-matches'|'sector'|'skills-callout';

/* "View the main final delivery screens in full": three thumbnails (225px wide, cropped from the top) open the gallery. */
export const scootGallery = [
  { id: 'gallery-homepage', src: s('sector-desk'), width: 1440, height: 2611, thumb: 395 },
  { id: 'gallery-results', src: s('job-board-long-desk'), width: 1440, height: 2456, thumb: 367 },
  { id: 'gallery-job-description', src: s('job-description-long-desk'), width: 1440, height: 1847, thumb: 279 },
] as const;
