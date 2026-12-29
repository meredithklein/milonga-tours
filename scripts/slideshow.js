const SECONDS = 3; // how long each photo stays up
const show = document.querySelector('.slideshow');
const track = show.querySelector('.slideshow__track');
const toggle = show.querySelector('[data-toggle]');
const full = show.querySelector('[data-full]');
const start = show.querySelector('[data-start]');
const count = show.querySelector('.slideshow__count');
const slides = track.children;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let playing = !calm, busy = false, visible = false, due = 0;
const current = () => Math.round(track.scrollLeft / track.clientWidth);
const label = () => { if (track.clientWidth === width) shown = current();
  count.textContent = `${current() + 1} / ${slides.length}`;
  // Fetch the next photo early so it is ready when its turn comes.
  slides[(current() + 1) % slides.length].querySelector('img').loading = 'eager';
};
function go(step) {
  start.hidden = true;
  due = Date.now() + SECONDS * 1000;
  const from = current(), to = (from + step + slides.length) % slides.length;
  track.scrollTo({ left: to * track.clientWidth, behavior: calm || Math.abs(to - from) > 1 ? 'instant' : 'smooth' });
}
function setPlaying(on) {
  playing = on;
  show.classList.toggle('is-paused', !on);
  toggle.setAttribute('aria-label', on ? 'Pause slide show' : 'Play slide show');
}
const isFull = () => show.classList.contains('is-full');
function setFull(on) {
  if (on === isFull()) return;
  const at = current();
  show.classList.toggle('is-full', on);
  full.setAttribute('aria-label', on ? 'Close full screen' : 'Full screen');
  track.scrollTo({ left: at * track.clientWidth, behavior: 'instant' });
  // Also hide the browser's own bars where that is possible; elsewhere the photo simply fills the window.
  if (on) show.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
full.onclick = () => setFull(!isFull());
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) setFull(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setFull(false); });
// Keep the same photo in view when the window or phone changes shape.
let width = track.clientWidth, shown = 0;
new ResizeObserver(() => {
  if (track.clientWidth === width) return;
  width = track.clientWidth;
  track.scrollTo({ left: shown * width, behavior: 'instant' });
}).observe(track);
show.querySelector('[data-prev]').onclick = () => { setPlaying(false); go(-1); };
show.querySelector('[data-next]').onclick = () => { setPlaying(false); go(1); };
function play() { setPlaying(true); busy = false; go(1); }
start.onclick = play;
toggle.onclick = () => { if (playing) setPlaying(false); else play(); };
track.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault(); setPlaying(false); go(e.key === 'ArrowLeft' ? -1 : 1);
});
track.addEventListener('scroll', label, { passive: true });
track.addEventListener('touchstart', () => setPlaying(false), { passive: true });
show.addEventListener('pointerenter', (e) => { busy = e.pointerType === 'mouse'; });
show.addEventListener('pointerleave', () => { busy = false; });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(show);
setInterval(() => {
  if (!playing || (busy && !isFull()) || !visible || document.hidden) due = Date.now() + SECONDS * 1000;
  else if (Date.now() >= due) go(1);
}, 100);
start.hidden = playing; // the big play icon shows only when the show starts paused
setPlaying(playing); label();
