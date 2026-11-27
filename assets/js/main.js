/**
 * SÉCURITÉ & LOGIQUE CLIENT - PACK ULTIME 20 FORMATIONS
 * Protection contre le détournement de lien et manipulation DOM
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

  // 2. Sécurisation stricte des boutons d'achat
  function enforceSecureCheckout() {
    const buyButtons = document.querySelectorAll('a[data-buy]');
    buyButtons.forEach(btn => {
      // Forcer l'URL légitime
      btn.setAttribute('href', TRUSTED_CONFIG.chariowCheckout);
      btn.setAttribute('target', '_blank');
      // Protection contre le tabnabbing et fuite d'informations
      btn.setAttribute('rel', 'noopener noreferrer');

      // Écouteur d'événement inviolable
      btn.addEventListener('click', function (e) {
        // Validation stricte du protocole et de l'origine
        if (!this.href.startsWith("https://elhadji.mychariow.shop/")) {
          e.preventDefault();
          window.open(TRUSTED_CONFIG.chariowCheckout, '_blank', 'noopener,noreferrer');
        }
      });
    });
  }

  // 3. Sécurisation des liens d'assistance WhatsApp
  function enforceSecureSupport() {
    const waButtons = document.querySelectorAll('a[data-wa]');
    waButtons.forEach(btn => {
      btn.setAttribute('href', TRUSTED_CONFIG.whatsappUrl);
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener noreferrer');
    });
  }

  // 4. Compte à rebours sécurisé (persistant 24h)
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
      // Secours en cas de navigation privée ou cookies bloqués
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

  // 5. Verrouillage du DOM contre les injections ou modifications malveillantes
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
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      enforceSecureCheckout();
      enforceSecureSupport();
      initPromoCountdown();
      observeTampering();
    });
  } else {
    enforceSecureCheckout();
    enforceSecureSupport();
    initPromoCountdown();
    observeTampering();
  }
})();
