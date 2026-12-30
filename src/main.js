import { initHeroVideo } from './heroVideo.js';
import { initCursorScrubCard } from './cursorScrub.js';
import { initExamineModal } from './examineModal.js';

// Detect touch capability early so gesture hints match the visitor's device
if (window.matchMedia('(hover: none)').matches || navigator.maxTouchPoints > 0) {
  document.documentElement.classList.add('is-touch-device');
}
window.addEventListener(
  'touchstart',
  () => {
    document.documentElement.classList.add('is-touch-device');
  },
  { passive: true, once: true }
);

// 1. Top Split Hero pure 168-frame video (every visible tooth clickable/tappable to explode & slice)
const heroEl = document.getElementById('hero');
const heroCanvas = document.getElementById('hero-canvas');
if (heroEl && heroCanvas) {
  initHeroVideo(heroEl, heroCanvas);
}

// 2. Smooth cursor & touch video scrubbers on condition + tooth zone cards
document.querySelectorAll('[data-scrub-folder]').forEach((el) => {
  initCursorScrubCard(el);
});

// 3. On-demand 3D Examine Modal (desktop) / Bottom Sheet (mobile)
initExamineModal();
document.querySelectorAll('[role="button"][data-examine]').forEach((el) => {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      el.click();
    }
  });
});

// 4. Fade out mobile "Swipe up to explore" cue after scrolling down slightly
const swipeUpHint = document.getElementById('swipe-up-hint');
if (swipeUpHint) {
  const onScroll = () => {
    if (window.scrollY > 36) {
      swipeUpHint.classList.add('is-hidden');
      window.removeEventListener('scroll', onScroll);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
}
