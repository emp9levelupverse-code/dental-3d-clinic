import { initHeroVideo } from './heroVideo.js';
import { initCursorScrubCard } from './cursorScrub.js';
import { initExamineModal } from './examineModal.js';

// 1. Top Split Hero pure 168-frame video (every visible tooth clickable to explode & slice)
const heroEl = document.getElementById('hero');
const heroCanvas = document.getElementById('hero-canvas');
if (heroEl && heroCanvas) {
  initHeroVideo(heroEl, heroCanvas);
}

// 2. Smooth cursor-movement video scrubbers on Teeth & Sensitivity cards!
document.querySelectorAll('[data-scrub-folder]').forEach((el) => {
  initCursorScrubCard(el);
});

// 3. On-demand 3D Examine Modal bound to every [data-examine] card (also keyboard Enter/Space)
initExamineModal();
document.querySelectorAll('[role="button"][data-examine]').forEach((el) => {
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      el.click();
    }
  });
});
