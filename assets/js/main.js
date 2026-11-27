/**
 * SÉCURITÉ & LOGIQUE CLIENT - PACK ULTIME 20 FORMATIONS
 * Protection contre le détournement de lien et manipulation DOM
 * + Télémétrie Analytics (avec exclusion de l'appareil administrateur)
 */
(function () {
  'use strict';

  // 1. Définition scellée et immuable des URL et contacts de confiance
  const TRUSTED_CONFIG = Object.freeze({
    chariowCheckout: Object.freeze("https://elhadji.mychariow.shop/prd_30xbv0zp"),
    whatsappUrl: Object.freeze("https://wa.me/221767327046"),
    promoStorageKey: Object.freeze("pack_timer_24h"),
    promoDurationHours: 24
  });

  // 2. Module de Télémétrie (Visites & Clics)
  function trackEvent(eventType) {
    try {
      // Si l'administrateur a exclu son appareil, on ne tracke rien du tout !
      if (localStorage.getItem('admin_exclude_device') === 'true') {
        return;
      }

      const payload = JSON.stringify({
        event: eventType,
        path: window.location.pathname || '/',
        referrer: document.referrer || '',
        device: /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop'
      });

      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/track', payload);
      } else {
        fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true
        }).catch(() => {});
      }
    } catch (e) {}
  }

  // 3. Sécurisation stricte des boutons d'achat & tracking
  function enforceSecureCheckout() {
    const buyButtons = document.querySelectorAll('a[data-buy]');
    buyButtons.forEach(btn => {
      btn.setAttribute('href', TRUSTED_CONFIG.chariowCheckout);
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener noreferrer');

      btn.addEventListener('click', function (e) {
        trackEvent('click_buy');

        // Validation stricte du protocole et de l'origine
        if (!this.href.startsWith("https://elhadji.mychariow.shop/")) {
          e.preventDefault();
          window.open(TRUSTED_CONFIG.chariowCheckout, '_blank', 'noopener,noreferrer');
        }
      });
    });
  }

  // 4. Sécurisation des liens d'assistance WhatsApp & tracking
  function enforceSecureSupport() {
    const waButtons = document.querySelectorAll('a[data-wa]');
    waButtons.forEach(btn => {
      btn.setAttribute('href', TRUSTED_CONFIG.whatsappUrl);
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener noreferrer');

      btn.addEventListener('click', function () {
        trackEvent('click_wa');
      });
    });
  }

  // 5. Compte à rebours sécurisé (persistant 24h)
  function initPromoCountdown() {
    const clockEl = document.getElementById('clock');
    if (!clockEl) return;

    let end;
    try {
      end = localStorage.getItem(TRUSTED_CONFIG.promoStorageKey);
      if (!end || isNaN(end) || Date.now() > parseInt(end, 10)) {
        end = Date.now() + (TRUSTED_CONFIG.promoDurationHours * 3600 * 1000);
        localStorage.setItem(TRUSTED_CONFIG.promoStorageKey, end.toString());
      } else {
        end = parseInt(end, 10);
      }
    } catch (err) {
      end = Date.now() + (TRUSTED_CONFIG.promoDurationHours * 3600 * 1000);
    }

    function tick() {
      const now = Date.now();
      let diff = Math.max(0, Math.floor((end - now) / 1000));
      
      if (diff <= 0) {
        end = Date.now() + (TRUSTED_CONFIG.promoDurationHours * 3600 * 1000);
        try {
          localStorage.setItem(TRUSTED_CONFIG.promoStorageKey, end.toString());
        } catch (e) {}
        diff = TRUSTED_CONFIG.promoDurationHours * 3600;
      }

      const pad = n => String(n).padStart(2, '0');
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      clockEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    }

    tick();
    setInterval(tick, 1000);
  }

  // 6. Verrouillage du DOM contre les injections ou modifications malveillantes
  function observeTampering() {
    if (!window.MutationObserver) return;

    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'href') {
          const target = mutation.target;
          if (target.hasAttribute('data-buy') && target.getAttribute('href') !== TRUSTED_CONFIG.chariowCheckout) {
            target.setAttribute('href', TRUSTED_CONFIG.chariowCheckout);
          }
          if (target.hasAttribute('data-wa') && target.getAttribute('href') !== TRUSTED_CONFIG.whatsappUrl) {
            target.setAttribute('href', TRUSTED_CONFIG.whatsappUrl);
          }
        }
      });
    });

    observer.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ['href', 'target']
    });
  }

  // Initialisation dès que le document est prêt
  function init() {
    enforceSecureCheckout();
    enforceSecureSupport();
    initPromoCountdown();
    observeTampering();
    // Enregistrement de la visite de la page
    trackEvent('visit');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
