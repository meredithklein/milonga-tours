const SECONDS = 3; // how long each photo stays up
const show = document.querySelector('.slideshow');
const track = show.querySelector('.slideshow__track');
const toggle = show.querySelector('[data-toggle]');
const start = show.querySelector('[data-start]');
const count = show.querySelector('.slideshow__count');
const slides = track.children;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let playing = !calm, busy = false, visible = false, due = 0;
const current = () => Math.round(track.scrollLeft / track.clientWidth);
const label = () => { count.textContent = `${current() + 1} / ${slides.length}`;
  // Fetch the next photo early so it is ready when its turn comes.
  slides[(current() + 1) % slides.length].querySelector('img').loading = 'eager';
};
function go(step) {
  start.hidden = true;
  due = Date.now() + SECONDS * 1000;
  const from = current(), to = (from + step + slides.length) % slides.length;
  track.scrollTo({ left: to * track.clientWidth, behavior: calm || Math.abs(to - from) > 1 ? 'instant' : 'smooth' });
}
function setPlaying(on) { playing = on; toggle.textContent = on ? 'Pause' : 'Play'; }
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
  if (!playing || busy || !visible || document.hidden) due = Date.now() + SECONDS * 1000;
  else if (Date.now() >= due) go(1);
}, 100);
start.hidden = playing; // the big play icon shows only when the show starts paused
setPlaying(playing); label();
