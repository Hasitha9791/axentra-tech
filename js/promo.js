/**
 * Axentra Tech — Clean Corporate Promotional Offer Modal Controller
 */
(function() {
  'use strict';

  function setupPromoModal() {
    // Clear any legacy seasonal localStorage keys
    try {
      localStorage.removeItem('axentra_halloween_active');
      localStorage.removeItem('axentra_christmas_active');
    } catch (e) {}

    const promoModal = document.getElementById('corpPromoModal');
    if (!promoModal) return;

    const closeBtn = document.getElementById('corpPromoClose');
    const quoteBtn = document.getElementById('corpPromoQuoteBtn');
    const claimBtn = promoModal.querySelector('.corp-promo-cta-btn');

    function openPromo() {
      promoModal.style.display = 'flex';
      promoModal.offsetHeight;
      promoModal.classList.add('active');
    }

    function closePromo() {
      promoModal.classList.remove('active');
      setTimeout(() => {
        promoModal.style.display = 'none';
      }, 300);
      try {
        sessionStorage.setItem('axentra_promo_50off_seen', 'true');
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
            serviceSelect.value = 'Special Business Website Offer';
          }
        }
      });
    }

    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        setTimeout(closePromo, 500);
      });
    }

    document.querySelectorAll('.open-promo-modal').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openPromo();
      });
    });

    // Show once per session after initial hero impression
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem('axentra_promo_50off_seen') === 'true';
    } catch (e) {}

    if (!alreadySeen) {
      setTimeout(() => {
        openPromo();
      }, 2200);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupPromoModal);
  } else {
    setupPromoModal();
  }
})();
