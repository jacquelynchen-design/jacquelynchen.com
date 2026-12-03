// Renders the homepage and the four case studies (print styles, 1440px wide, A4 landscape ratio) to part0-4.pdf.
// Run against a local build: npm run build && npm start -- -p 3100, then node scripts/render-portfolio-pdf.js and merge the parts in order.
const { chromium } = require('playwright');
const pages = ['/', '/case-study/dr-presence', '/case-study/maps', '/case-study/pm8000', '/case-study/scoot'];
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1018 }, reducedMotion: 'reduce' });
  for (const [i, path] of pages.entries()) {
    const page = await ctx.newPage(); console.log('start', path, Date.now());
    await page.goto('http://localhost:3100' + path, { waitUntil: 'load' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 900) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.evaluate(() => Promise.all([...document.images].map(img => img.complete ? 0 : new Promise(r => { img.loading='eager'; img.onload = img.onerror = r; setTimeout(r, 3000); }))));
    await page.evaluate(() => Promise.all([...document.querySelectorAll('video')].map(v => { v.pause(); v.currentTime = Math.min(2, v.duration || 0); return new Promise(r => { v.onseeked = r; setTimeout(r, 1500); }); })));
    if (i < pages.length - 1) await page.addStyleTag({ content: '.footer{display:none!important}' });
    await page.waitForTimeout(800);
    await page.pdf({ path: `./part${i}.pdf`, width: '1440px', height: '1018px', printBackground: true });
    await page.close(); console.log('done', path, Date.now());
  }
  await browser.close();
})();
