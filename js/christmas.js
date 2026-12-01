/**
 * Axentra Tech - Christmas Festive Interactive Suite
 * Lightweight, High-Performance Winter Wonderland Theme Engine
 */
(function() {
  'use strict';

  // 1. Initial State: Active by default during Christmas Season
  const THEME_KEY = 'axentra_christmas_active';
  try {
    localStorage.removeItem('axentra_halloween_active');
    localStorage.setItem(THEME_KEY, 'true');
  } catch (e) {}
  let isChristmas = true;

  function applyTheme(active) {
    document.body.classList.remove('halloween-active');
    if (active) {
      document.body.classList.add('christmas-active');
      const toggleText = document.getElementById('xmasToggleStatus');
      if (toggleText) toggleText.textContent = 'ON';
    } else {
      document.body.classList.remove('christmas-active');
      const toggleText = document.getElementById('xmasToggleStatus');
      if (toggleText) toggleText.textContent = 'OFF';
    }
    try {
      localStorage.setItem(THEME_KEY, active ? 'true' : 'false');
    } catch (e) {}
    if (typeof window.refreshKineticPalette === 'function') {
      window.refreshKineticPalette();
    }
  }

  // 2. Top-Left & Top-Right Pine & Holly Garlands
  function injectGarlandCorners() {
    if (document.querySelector('.xmas-garland-corner')) return;

    const leftCorner = document.createElement('img');
    leftCorner.className = 'xmas-garland-corner xmas-garland-left';
    leftCorner.src = 'assets/xmas_corner_holly_left.svg';
    leftCorner.alt = 'Christmas Holly Garland Left';
    leftCorner.setAttribute('aria-hidden', 'true');

    const rightCorner = document.createElement('img');
    rightCorner.className = 'xmas-garland-corner xmas-garland-right';
    rightCorner.src = 'assets/xmas_corner_holly_right.svg';
    rightCorner.alt = 'Christmas Holly Garland Right';
    rightCorner.setAttribute('aria-hidden', 'true');

    document.body.appendChild(leftCorner);
    document.body.appendChild(rightCorner);
  }

  // 3. Bottom-Left Mini Illuminated Christmas Tree & Gift Boxes
  function injectBottomGifts() {
    if (document.querySelector('.xmas-corner-gifts')) return;

    const giftsCorner = document.createElement('img');
    giftsCorner.className = 'xmas-corner-gifts';
    giftsCorner.src = 'assets/xmas_corner_gifts.svg';
    giftsCorner.alt = 'Christmas Tree and Gift Boxes Decoration';
    giftsCorner.setAttribute('aria-hidden', 'true');

    document.body.appendChild(giftsCorner);
  }

  // 4. Gliding Santa's Sleigh & Crystalline Snowflakes Across Sky
  function injectChristmasSkyWall() {
    if (document.querySelector('.xmas-sky-wall')) return;
    const skyWall = document.createElement('div');
    skyWall.className = 'xmas-sky-wall';
    skyWall.setAttribute('aria-hidden', 'true');
    skyWall.innerHTML = `
      <img src="assets/xmas_sleigh.svg" class="xmas-fly-item xmas-fly-sleigh" alt="Santa Sleigh" />
      <img src="assets/xmas_snowflake.svg" class="xmas-fly-item xmas-drift-flake-1" alt="Snowflake" />
      <img src="assets/xmas_snowflake.svg" class="xmas-fly-item xmas-drift-flake-2" alt="Snowflake" />
    `;
    document.body.appendChild(skyWall);
  }

  // 5. Lightweight Pure-CSS Gentle Snowfall Layer (Zero JS rAF Overhead)
  function injectSnowfall() {
    if (document.querySelector('.xmas-snow-layer')) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const layer = document.createElement('div');
    layer.className = 'xmas-snow-layer';
    layer.setAttribute('aria-hidden', 'true');

    const count = window.innerWidth < 768 ? 10 : 18;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      flake.className = 'xmas-snowflake-dot';
      const size = (2.5 + Math.random() * 3.5).toFixed(1);
      const left = (Math.random() * 100).toFixed(1);
      const dur = (10 + Math.random() * 12).toFixed(1);
      const delay = (-Math.random() * 14).toFixed(1);
      const drift = ((Math.random() - 0.5) * 70).toFixed(0);
      const op = (0.42 + Math.random() * 0.45).toFixed(2);

      flake.style.cssText = `width:${size}px;height:${size}px;left:${left}%;--dur:${dur}s;--delay:${delay}s;--drift:${drift}px;--op:${op};`;
      frag.appendChild(flake);
    }

    layer.appendChild(frag);
    document.body.appendChild(layer);
  }

  // 6. Plush Santa Hat on Navbar Logo
  function injectSantaHat() {
    const logoEl = document.querySelector('.nav-logo');
    if (!logoEl || document.querySelector('.xmas-santa-hat-logo')) return;
    const hat = document.createElement('div');
    hat.className = 'xmas-santa-hat-logo';
    hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = `
      <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5,24 C8,8 22,5 30,15 C32,18 33,22 31,24 C27,19 22,18 18,22 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1"/>
        <rect x="3" y="22" width="24" height="6" rx="3" fill="#ffffff"/>
        <circle cx="31" cy="22" r="4" fill="#ffffff"/>
        <circle cx="31" cy="22" r="1.6" fill="#fde047"/>
      </svg>
    `;
    logoEl.appendChild(hat);
  }

  // 7. Festive Holiday Burst Effect on Theme Toggle
  function burstHolidaySparkles(x, y) {
    const emojis = ['🎄', '❄️', '🎁', '⭐', '🎅', '✨', '🔔', '☃️'];
    const count = 12;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'xmas-burst-particle';
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];

      const angle = Math.random() * 2 * Math.PI;
      const dist = 60 + Math.random() * 130;
      const dx = `${Math.cos(angle) * dist}px`;
      const dy = `${Math.sin(angle) * dist}px`;
      const rot = `${(Math.random() - 0.5) * 360}deg`;

      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty('--dx', dx);
      p.style.setProperty('--dy', dy);
      p.style.setProperty('--rot', rot);

      document.body.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }

  // 8. Setup Christmas Theme Toggle Button
  function setupToggle() {
    const btn = document.getElementById('xmasThemeToggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      isChristmas = !isChristmas;
      applyTheme(isChristmas);
      const rect = btn.getBoundingClientRect();
      burstHolidaySparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  }

  // 9. Update Chatbot Avatar with Crisp SVG Fallback
  function updateChatbotForChristmas() {
    const teaserTitle = document.querySelector('.chatbot-teaser .teaser-title');
    const teaserText = document.querySelector('.chatbot-teaser .teaser-text');
    if (teaserTitle) teaserTitle.innerHTML = '🎄 Christmas Deals Active!';
    if (teaserText) teaserText.innerHTML = 'Ask our Holiday AI about up to 50% OFF Christmas web &amp; software packages!';

    const robotImgs = document.querySelectorAll('.teaser-robot-img, .toggle-robot-img, .header-robot-img');
    robotImgs.forEach(img => {
      img.addEventListener('error', function() {
        if (!this.dataset.fallbackApplied) {
          this.dataset.fallbackApplied = 'true';
          this.src = 'assets/christmas_santa_ai_mascot.svg';
        }
      });
      img.style.borderRadius = '50%';
    });
  }

  // 10. Christmas 50% OFF Best Offer Notification Modal
  function setupChristmasPromoNotification() {
    const promoModal = document.getElementById('xmasPromoModal');
    if (!promoModal) return;

    const closeBtn = document.getElementById('xmasPromoClose');
    const quoteBtn = document.getElementById('xmasPromoQuoteBtn');
    const claimBtn = promoModal.querySelector('.xmas-simple-cta-btn');
    const promoImg = promoModal.querySelector('.xmas-simple-img');

    if (promoImg) {
      promoImg.addEventListener('error', function() {
        this.src = 'assets/christmas_template_showcase.svg';
      });
    }

    function openPromo() {
      promoModal.style.display = 'flex';
      promoModal.offsetHeight;
      promoModal.classList.add('active');
    }

    function closePromo() {
      promoModal.classList.remove('active');
      setTimeout(() => {
        promoModal.style.display = 'none';
      }, 350);
      try {
        sessionStorage.setItem('axentra_xmas_50off_seen', 'true');
      } catch (e) {}
    }

    if (closeBtn) closeBtn.addEventListener('click', closePromo);

    promoModal.addEventListener('click', (e) => {
      if (e.target === promoModal) closePromo();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && promoModal.classList.contains('active')) {
        closePromo();
      }
    });

    if (quoteBtn) {
      quoteBtn.addEventListener('click', () => {
        closePromo();
        const quoteModal = document.getElementById('quick-quote-modal');
        if (quoteModal) {
          quoteModal.classList.add('active');
          const serviceSelect = document.getElementById('quote-service');
          if (serviceSelect) {
            serviceSelect.value = 'Christmas Special Offer';
          }
        }
      });
    }

    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        setTimeout(closePromo, 500);
      });
    }

    // Wire ".open-christmas-modal" links (Announcement Bar "Claim 50% OFF")
    document.querySelectorAll('.open-christmas-modal').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openPromo();
      });
    });

    // Auto-trigger once smoothly after page load
    setTimeout(() => {
      openPromo();
    }, 1200);
  }

  // Initialize on DOM Ready
  function initChristmas() {
    applyTheme(isChristmas);
    injectGarlandCorners();
    injectBottomGifts();
    injectChristmasSkyWall();
    injectSnowfall();
    injectSantaHat();
    setupToggle();
    updateChatbotForChristmas();
    setupChristmasPromoNotification();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChristmas);
  } else {
    initChristmas();
  }
})();
