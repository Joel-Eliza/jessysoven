import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.querySelector('#brownie-film');
const ctx = canvas.getContext('2d');
const captions = [...document.querySelectorAll('[data-hero-caption]')];
const mobile = window.matchMedia('(max-width: 767px)').matches;
const frameDir = mobile ? 'frames/brownie-m-q70' : 'frames/brownie-q70';
const frameCount = 96;
const frameNumbers = Array.from({ length: frameCount }, (_, index) => String(index * 2 + 1).padStart(4, '0'));
const frames = new Array(frameCount);
let currentFrame = 0;

function drawImageCover(image) {
  if (!image?.complete || !image.naturalWidth) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.floor(canvas.clientWidth * dpr);
  const height = Math.floor(canvas.clientHeight * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const x = (width - image.naturalWidth * scale) / 2;
  const y = (height - image.naturalHeight * scale) / 2;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(image, x, y, image.naturalWidth * scale, image.naturalHeight * scale);
}

function loadFrame(index) {
  if (frames[index]) return frames[index];
  const image = new Image();
  image.decoding = 'async';
  image.src = `${frameDir}/${frameNumbers[index]}.jpg`;
  frames[index] = image;
  return image;
}

function showFrame(index) {
  currentFrame = Math.max(0, Math.min(frameCount - 1, Math.round(index)));
  const image = loadFrame(currentFrame);
  if (image.complete) drawImageCover(image);
  else image.addEventListener('load', () => drawImageCover(image), { once: true });
}

function setCaption(progress) {
  captions.forEach((caption, index) => {
    const centers = [0.17, 0.5, 0.82];
    const distance = Math.abs(progress - centers[index]);
    const opacity = Math.max(0, 1 - distance / 0.14);
    caption.style.opacity = opacity.toFixed(3);
    caption.style.transform = `translateY(${(1 - opacity) * 18}px)`;
  });
}

loadFrame(0).addEventListener('load', () => showFrame(0), { once: true });
for (let i = 0; i < 12; i += 1) loadFrame(i);

const loadRest = () => {
  for (let i = 12; i < frameCount; i += 1) loadFrame(i);
};
if ('requestIdleCallback' in window) window.requestIdleCallback(loadRest, { timeout: 2200 });
else window.setTimeout(loadRest, 900);

window.addEventListener('resize', () => showFrame(currentFrame));

if (reduced) {
  showFrame(34);
  setCaption(0.17);
} else {
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.86, touchMultiplier: 1.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const state = { frame: 0 };
  gsap.to(state, {
    frame: frameCount - 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (self) => setCaption(self.progress)
    },
    onUpdate: () => showFrame(state.frame)
  });

  gsap.utils.toArray('[data-reveal-scope]').forEach((scope) => {
    const items = gsap.utils.toArray(scope.querySelectorAll('[data-reveal]'));
    items.forEach((item, index) => item.style.setProperty('--delay', `${index * 80}ms`));
    ScrollTrigger.create({
      trigger: scope,
      start: 'top 85%',
      once: true,
      onEnter: () => items.forEach((item) => item.classList.add('is-visible'))
    });
  });
}
