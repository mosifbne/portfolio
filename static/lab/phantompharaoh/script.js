const scraps = [...document.querySelectorAll('[data-drag]')];
let highest = 20;

scraps.forEach(el => {
  let dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0;
  el.addEventListener('pointerdown', e => {
    dragging = true;
    el.setPointerCapture(e.pointerId);
    highest += 1;
    el.style.zIndex = highest;
    startX = e.clientX; startY = e.clientY;
    const m = new DOMMatrix(getComputedStyle(el).transform);
    baseX = m.m41; baseY = m.m42;
    el.dataset.originalTransform = getComputedStyle(el).transform === 'none' ? '' : getComputedStyle(el).transform;
  });
  el.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    el.style.translate = `${dx}px ${dy}px`;
  });
  el.addEventListener('pointerup', e => {
    if (!dragging) return;
    dragging = false;
    el.releasePointerCapture(e.pointerId);
  });
});

const cursor = document.querySelector('.custom-cursor');
const weirdLinks = [...document.querySelectorAll('.weird-link')];
window.addEventListener('pointermove', e => {
  cursor.style.left = `${e.clientX}px`;
  cursor.style.top = `${e.clientY}px`;
});
weirdLinks.forEach(link => {
  link.addEventListener('pointerenter', () => document.body.classList.add('has-custom-cursor'));
  link.addEventListener('pointerleave', () => document.body.classList.remove('has-custom-cursor'));
});

const ticker = document.querySelector('.ticker span');
if (ticker) ticker.textContent += ticker.textContent;

document.getElementById('year').textContent = new Date().getFullYear();
setInterval(() => {
  const d = new Date();
  document.getElementById('clock').textContent = d.toLocaleTimeString([], {hour12:false});
}, 1000);
