/**
 * PLUS ONE PRODUCTIONS — script.js
 * DIY / zine interactions. Deliberately weird in places.
 */

document.addEventListener('DOMContentLoaded', () => {

  // === Copyright year ===
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  // === Mobile menu ===
  const burger = document.querySelector('.topnav-burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileClose = document.querySelector('.mobile-menu-close');
  const mobileLinks = mobileMenu ? mobileMenu.querySelectorAll('a') : [];

  const openMenu = () => {
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  if (burger) burger.addEventListener('click', openMenu);
  if (mobileClose) mobileClose.addEventListener('click', closeMenu);
  mobileLinks.forEach(l => l.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMenu();
  });


  // === Smooth scroll with offset ===
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 55;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });


  // === Work items: random rotation wobble on hover ===
  const workItems = document.querySelectorAll('.work-item');
  workItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      // Slight random rotation jitter
      const r = (Math.random() - 0.5) * 3;
      item.style.transform = `rotate(${r}deg) scale(1.01)`;
    });
    item.addEventListener('mouseleave', () => {
      item.style.transform = '';
    });
  });


  // === Stickers: wiggle when scrolled into view ===
  const stickers = document.querySelectorAll('.sticker');
  if (stickers.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const stickerObs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('wiggle');
          setTimeout(() => e.target.classList.remove('wiggle'), 400);
        }
      });
    }, { threshold: 0.5 });
    stickers.forEach(s => stickerObs.observe(s));
  }


  // === Random sticker spawn on click (desktop only) ===
  const stickEmojis = ['⭐', '🔥', '🎬', '💥', '❤️', '💀', '🤘', '🌟', '⚡', '👾'];
  if (window.innerWidth > 768) {
    let clickCount = 0;
    document.addEventListener('click', (e) => {
      // Don't spawn on interactive elements
      if (e.target.closest('a, button, input, textarea, .contact-form')) return;
      clickCount++;
      // Only spawn every 3rd click to keep it restrained
      if (clickCount % 3 !== 0) return;

      const sticker = document.createElement('div');
      sticker.textContent = stickEmojis[Math.floor(Math.random() * stickEmojis.length)];
      sticker.style.cssText = `
        position: fixed;
        left: ${e.clientX - 15}px;
        top: ${e.clientY - 15}px;
        font-size: 30px;
        pointer-events: none;
        z-index: 9997;
        transform: rotate(${(Math.random() - 0.5) * 40}deg);
        transition: opacity 1.5s, transform 1.5s;
      `;
      document.body.appendChild(sticker);
      // Fade out
      requestAnimationFrame(() => {
        sticker.style.opacity = '0';
        sticker.style.transform += ' translateY(-30px) scale(1.5)';
      });
      setTimeout(() => sticker.remove(), 2000);
    });
  }


  // === Work images: invert on right-click (easter egg) ===
  workItems.forEach(item => {
    const img = item.querySelector('img');
    if (!img) return;
    item.addEventListener('contextmenu', (e) => {
      // Toggle invert briefly then revert
      img.style.filter = 'invert(1) contrast(1.2)';
      setTimeout(() => { img.style.filter = ''; }, 800);
    });
  });


  // === Title: cycle through subtitle text on click ===
  const tagline = document.querySelector('.title-tagline');
  if (tagline) {
    const phrases = [
      'independent music + visual production',
      'we make things look good',
      'brisbane \u2192 everywhere',
      'cameras, lights, vibes',
      'DIY or die',
      'independent music + visual production',
    ];
    let phraseIdx = 0;
    tagline.style.cursor = 'pointer';
    tagline.addEventListener('click', () => {
      phraseIdx = (phraseIdx + 1) % phrases.length;
      tagline.textContent = phrases[phraseIdx];
    });
  }


  // === Services list: random highlight color on hover ===
  const colors = ['#ff0', '#f00', '#0f0', '#0ff', '#f0f', '#ff6600'];
  document.querySelectorAll('.services-list li').forEach(li => {
    li.addEventListener('mouseenter', () => {
      const c = colors[Math.floor(Math.random() * colors.length)];
      li.style.background = c;
      li.style.color = c === '#ff0' || c === '#0f0' || c === '#0ff' ? '#000' : '#fff';
    });
    li.addEventListener('mouseleave', () => {
      li.style.background = '';
      li.style.color = '';
    });
  });


  // === Nav scroll effect: add border flash on scroll past hero ===
  const nav = document.querySelector('.topnav');
  let scrolledPast = false;
  window.addEventListener('scroll', () => {
    const past = window.scrollY > window.innerHeight * 0.7;
    if (past && !scrolledPast) {
      nav.style.borderBottomColor = '#f00';
      setTimeout(() => { nav.style.borderBottomColor = '#000'; }, 300);
      scrolledPast = true;
    }
    if (!past) scrolledPast = false;
  }, { passive: true });

});
