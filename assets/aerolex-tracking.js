(function () {
  'use strict';

  /**
   * Configuración central de analítica y conversiones AeroLex.
   * Para activar Google Analytics 4 y/o Google Ads en todo el sitio (15 URLs),
   * complete los IDs reales obtenidos desde Google Analytics / Google Ads y guarde.
   */
  const DEFAULT_CONFIG = {
    ga4Id: '',            // Ej: 'G-XXXXXXXXXX'
    adsId: '',            // Ej: 'AW-XXXXXXXXXX'
    adsWhatsappLabel: '', // Ej: 'AW-XXXXXXXXXX/AbCdEfGhIjKlMnOp'
    adsPhoneLabel: '',    // Ej: 'AW-XXXXXXXXXX/ZyXwVuTsRqPoNmLk'
    adsFormLabel: ''      // Ej: 'AW-XXXXXXXXXX/QrStUvWxYzAbCdEf'
  };

  const cfg = Object.assign({}, DEFAULT_CONFIG, window.AEROLEX_TRACKING || {});
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }

  const validGa4 = /^G-[A-Z0-9]+$/i.test((cfg.ga4Id || '').trim());
  const validAds = /^AW-[0-9]+$/i.test((cfg.adsId || '').trim());
  const primaryId = validGa4 ? cfg.ga4Id.trim() : (validAds ? cfg.adsId.trim() : '');

  if (primaryId && !document.querySelector('script[data-aerolex-gtag]')) {
    const s = document.createElement('script');
    s.async = true;
    s.dataset.aerolexGtag = '1';
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(primaryId);
    document.head.appendChild(s);

    window.gtag('js', new Date());
    if (validGa4) window.gtag('config', cfg.ga4Id.trim(), { send_page_view: true });
    if (validAds) window.gtag('config', cfg.adsId.trim());
  }

  function emitEvent(eventName, params, conversionLabel) {
    const payload = Object.assign({
      page_path: location.pathname,
      page_title: document.title
    }, params || {});

    window.gtag('event', eventName, payload);

    if (conversionLabel && /^AW-[0-9]+\/[A-Za-z0-9_-]+$/.test(conversionLabel.trim())) {
      window.gtag('event', 'conversion', {
        send_to: conversionLabel.trim(),
        value: params && typeof params.value === 'number' ? params.value : 1,
        currency: 'CLP'
      });
    }
  }

  // Exponer helper para pruebas e invocación desde calculadoras
  window.aerolexTrackEvent = function (eventName, params) {
    emitEvent(eventName, params, '');
  };

  document.addEventListener('click', function (ev) {
    const link = ev.target.closest('a, button');
    if (!link) return;

    const href = (link.getAttribute('href') || '').toLowerCase();
    const id = link.id || '';

    if (href.includes('wa.me/') || href.includes('whatsapp.com')) {
      emitEvent('generate_lead', {
        lead_channel: 'whatsapp',
        link_text: (link.textContent || '').trim().slice(0, 60)
      }, cfg.adsWhatsappLabel);
      return;
    }

    if (href.startsWith('tel:')) {
      emitEvent('generate_lead', {
        lead_channel: 'phone',
        phone_number: href.replace('tel:', '')
      }, cfg.adsPhoneLabel);
      return;
    }

    if (href.includes('/plantillas/') || href.endsWith('.docx') || link.hasAttribute('download')) {
      emitEvent('file_download', {
        file_name: href.split('/').pop() || 'documento',
        file_extension: href.endsWith('.docx') ? 'docx' : 'other'
      }, cfg.adsFormLabel);
      return;
    }

    if (id === 'aud-copy-btn' || id === 'doc-copy-btn' || id === 'doc-print-btn' || link.classList.contains('alc-cta')) {
      emitEvent('tool_interaction', {
        tool_action: id || 'calculator_cta',
        tool_name: location.pathname
      }, '');
    }
  });
})();
