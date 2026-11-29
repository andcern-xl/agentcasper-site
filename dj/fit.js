// Scale each line of the hero headline to span the content width, like the DJ deck slide,
// but cap it by screen height so the photo and Book button stay on the first screen.
// When the height cap makes a line shorter than the width, widen the letter spacing so the
// line still ends flush with the right edge of the content (the end of the Book button).
function fitHeadline() {
  const h1 = document.querySelector('.hero h1');
  if (!h1) return;
  const width = h1.clientWidth;
  const maxByHeight = window.innerHeight * 0.25;
  h1.querySelectorAll('span').forEach(line => {
    line.style.letterSpacing = '';
    line.style.marginRight = '';
    line.style.fontSize = '100px';
    const byWidth = 100 * width / line.getBoundingClientRect().width;
    line.style.fontSize = Math.min(byWidth, maxByHeight, 360) + 'px';

    // Letter spacing also follows the last letter, so leave it out of the visible width.
    const base = parseFloat(getComputedStyle(line).letterSpacing) || 0;
    const visible = line.getBoundingClientRect().width - base;
    const gaps = line.textContent.length - 1;
    const extra = (width - visible) / gaps;
    if (gaps > 0 && extra > 0.5) {
      const spacing = base + extra;
      line.style.letterSpacing = spacing + 'px';
      line.style.marginRight = -spacing + 'px';
    }
  });
}
// Measure only after the headline font has loaded, or the fallback font's width is used and it overflows.
fitHeadline();
document.fonts.load('800 100px "Inter Tight"').then(fitHeadline);
document.fonts.ready.then(fitHeadline);
window.addEventListener('load', fitHeadline);
window.addEventListener('resize', fitHeadline);
