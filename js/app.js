/**
 * QR3D Studio - Main Application Controller (v3.4.0)
 * Coordinates UI inputs, 7 3D Object Formats (incl. Support-Free 68° Stand,
 * Gridfinity 42 mm & Multiboard/Skådis), Print Finish (Raised vs. Flush Face-Down PEI),
 * Sealed Internal NFC Cavity (Ø 25.5 × 0.8 mm) with Dynamic Pause-Z Guidance,
 * Unified Plate Text (max 22 chars, Top/Bottom), 1-Click Presets, Contrast Checker,
 * i18n ES/EN Sync, WebGL 3D Preview, and .3MF / .STL / PNG / SVG Exports.
 */
(function() {
  'use strict';

  // Application State
  const state = {
    text: 'WIFI:S:QR3DSTUDIO;T:WPA;P:qr3dstudio2026;;',
    objectFormat: 'stand', // 'stand' | 'keychain' | 'plaque' | 'magnetic' | 'countersunk' | 'gridfinity' | 'multiboard'
    magnetSize: '6x2',     // '6x2' | '10x2'
    printStyle: 'raised',  // 'raised' | 'flush'
    flushDepth: 0.6,       // 0.4 | 0.6
    nfcEnabled: false,
    baseColor: '#FFFFFF',
    reliefColor: '#111827',
    moduleShape: 'square', // 'square' | 'rounded' | 'dots'
    centerEmoji: '📶',
    plateText: 'CONECTATE AL WIFI',
    plateTextPos: 'bottom', // 'top' | 'bottom'
    textScale: 1.0,         // 0.5 to 1.5
    baseThickness: 2.4,
    reliefHeight: 1.4,
    currentModelData: null
  };

  let viewer = null;
  let qrMatrixObj = null;
  let userEditedTexts = false;

  function tr(key, fallback) {
    return window.i18n ? window.i18n.t(key, fallback) : (fallback || key);
  }

  function applyDefaultExampleTexts(lang, rerender) {
    if (userEditedTexts) return;
    const isEn = lang === 'en';
    state.plateText = isEn ? 'SCAN FOR WIFI' : 'CONECTATE AL WIFI';
    syncPlateTextUI();
    if (rerender) {
      update3D();
    }
  }

  // DOM Elements
  const el = {
    langSwitchBtn: document.getElementById('langSwitchBtn'),
    presetBtns: document.querySelectorAll('.quick-preset-btn'),

    qrInput: document.getElementById('qrInput'),
    wifiHelperBtn: document.getElementById('wifiHelperBtn'),
    wifiModal: document.getElementById('wifiModal'),
    wifiSsid: document.getElementById('wifiSsid'),
    wifiPass: document.getElementById('wifiPass'),
    wifiType: document.getElementById('wifiType'),
    applyWifiBtn: document.getElementById('applyWifiBtn'),
    closeWifiBtn: document.getElementById('closeWifiBtn'),

    formatBtns: document.querySelectorAll('.format-card'),
    magnetSizeGroup: document.getElementById('magnetSizeGroup'),
    magnetSizeBtns: document.querySelectorAll('.magnet-size-btn'),

    // Print Finish & NFC Cavity
    printStyleBtns: document.querySelectorAll('.finish-card'),
    flushDepthGroup: document.getElementById('flushDepthGroup'),
    flushDepthBtns: document.querySelectorAll('.flush-depth-btn'),
    nfcEnabledToggle: document.getElementById('nfcEnabledToggle'),
    nfcPauseNotice: document.getElementById('nfcPauseNotice'),

    baseColorInput: document.getElementById('baseColorInput'),
    baseColorHex: document.getElementById('baseColorHex'),
    reliefColorInput: document.getElementById('reliefColorInput'),
    reliefColorHex: document.getElementById('reliefColorHex'),
    colorPresets: document.querySelectorAll('.color-preset-btn'),
    contrastBadge: document.getElementById('contrastBadge'),

    shapeBtns: document.querySelectorAll('.shape-btn[data-shape]'),
    emblemBtns: document.querySelectorAll('.emblem-btn'),
    customEmojiInput: document.getElementById('customEmojiInput'),
    clearEmojiBtn: document.getElementById('clearEmojiBtn'),

    baseThickSlider: document.getElementById('baseThickSlider'),
    baseThickVal: document.getElementById('baseThickVal'),
    reliefHeightItem: document.getElementById('reliefHeightItem'),
    reliefHeightSlider: document.getElementById('reliefHeightSlider'),
    reliefHeightVal: document.getElementById('reliefHeightVal'),

    // Unified Plate Text Controls
    plateTextInput: document.getElementById('plateTextInput'),
    plateTextCount: document.getElementById('plateTextCount'),
    clearPlateTextBtn: document.getElementById('clearPlateTextBtn'),
    platePosBtns: document.querySelectorAll('.plate-pos-btn'),
    textSizeSlider: document.getElementById('textSizeSlider'),
    textSizeVal: document.getElementById('textSizeVal'),

    canvas3d: document.getElementById('qrCanvas3d'),
    canvas2dFull: document.getElementById('qrCanvas2dFull'),
    reset3dBtn: document.getElementById('reset3dBtn'),
    dimsBadge: document.getElementById('dimsBadge'),
    viewportModeBadge: document.getElementById('viewportModeBadge'),
    viewportNfcBadge: document.getElementById('viewportNfcBadge'),
    purgeOptText: document.getElementById('purgeOptText'),

    // Viewport Floating Controls
    btnAutoRotate: document.getElementById('btnAutoRotate'),
    btnRotateLeft: document.getElementById('btnRotateLeft'),
    btnRotateRight: document.getElementById('btnRotateRight'),
    btnTiltUp: document.getElementById('btnTiltUp'),
    btnTiltDown: document.getElementById('btnTiltDown'),
    btnZoomIn: document.getElementById('btnZoomIn'),
    btnZoomOut: document.getElementById('btnZoomOut'),

    // Zoom Slider & Step Buttons
    zoomSlider: document.getElementById('zoomSlider'),
    btnZoomOutSlider: document.getElementById('btnZoomOutSlider'),
    btnZoomInSlider: document.getElementById('btnZoomInSlider'),

    // Download Buttons
    btnDownload3MF: document.getElementById('btnDownload3MF'),
    btnDownloadSTL: document.getElementById('btnDownloadSTL'),
    btnDownloadPNG2D: document.getElementById('btnDownloadPNG2D'),
    btnDownloadSVG2D: document.getElementById('btnDownloadSVG2D'),
    downloadToast: document.getElementById('downloadToast'),

    // Legal Modals
    termsModal: document.getElementById('termsModal'),
    contactModal: document.getElementById('contactModal'),
    openTermsBtn: document.getElementById('openTermsBtn'),
    openContactBtn: document.getElementById('openContactBtn'),
    closeTermsBtn: document.getElementById('closeTermsBtn'),
    closeContactBtn: document.getElementById('closeContactBtn')
  };

  function syncPlateTextUI() {
    if (el.plateTextInput) {
      el.plateTextInput.value = state.plateText;
    }
    if (el.plateTextCount) {
      el.plateTextCount.textContent = `${state.plateText.length}/22`;
    }
    el.platePosBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.pos === state.plateTextPos);
    });
  }

  function updateFinishAndNfcUI(modelData) {
    const isFlush = state.printStyle === 'flush';

    el.printStyleBtns.forEach(btn => {
      const active = btn.dataset.style === state.printStyle;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    if (el.flushDepthGroup) {
      el.flushDepthGroup.style.display = isFlush ? 'block' : 'none';
    }
    el.flushDepthBtns.forEach(btn => {
      btn.classList.toggle('active', Math.abs(parseFloat(btn.dataset.depth) - state.flushDepth) < 0.05);
    });

    // Lock / unlock Relief Height slider in Flush mode
    if (el.reliefHeightSlider) {
      el.reliefHeightSlider.disabled = isFlush;
    }
    if (el.reliefHeightItem) {
      el.reliefHeightItem.classList.toggle('is-locked', isFlush);
    }
    if (el.reliefHeightVal) {
      el.reliefHeightVal.textContent = isFlush
        ? tr('relief.flush_locked', '0.0 mm (Cara plana)')
        : `${state.reliefHeight.toFixed(1)} mm`;
    }

    // Enforce min base thickness readout when NFC slot is active
    if (el.baseThickSlider) {
      el.baseThickSlider.value = state.baseThickness.toFixed(1);
    }
    if (el.baseThickVal) {
      el.baseThickVal.textContent = `${state.baseThickness.toFixed(1)} mm`;
    }

    // Viewport top badges
    if (el.viewportModeBadge) {
      el.viewportModeBadge.textContent = isFlush
        ? tr('badge.mode_flush', 'PEI Cara Plana 0.0 mm')
        : tr('badge.mode_raised', '3MF Multi-Material');
    }
    if (el.viewportNfcBadge) {
      el.viewportNfcBadge.style.display = state.nfcEnabled ? 'inline-block' : 'none';
      el.viewportNfcBadge.textContent = tr('nfc.badge_viewport', 'NFC Ø25.5');
    }

    // Purge / filament optimization pill
    if (el.purgeOptText) {
      if (isFlush) {
        const swaps = (modelData && modelData.colorChanges) ? modelData.colorChanges : Math.max(2, Math.round(state.flushDepth / 0.2));
        const tpl = tr('purge.flush_opt', 'Optimizado: solo {n} cambios de filamento ({d} mm incrustados en cara frontal)');
        el.purgeOptText.textContent = tpl.replace('{n}', String(swaps)).replace('{d}', state.flushDepth.toFixed(1));
      } else {
        el.purgeOptText.textContent = tr('purge.raised_opt', 'Optimizado: 1 cambio de filamento en multicolor (base plana + relieve encima)');
      }
    }

    // Dynamic NFC Pause Height Notice
    if (el.nfcPauseNotice) {
      if (state.nfcEnabled && modelData && modelData.nfcPauseZ !== null) {
        const prefix = tr('nfc.pause_prefix', 'Pausa para insertar NFC:');
        const layerTpl = tr('nfc.pause_layer_tpl', 'Z = {z} mm (capa ~{layer} a 0.2 mm)');
        const slicers = tr('nfc.pause_slicers', 'Usa <strong>Add Pause</strong> / <strong>Pause at height</strong> en Bambu Studio, OrcaSlicer o PrusaSlicer.');
        const formatted = layerTpl
          .replace('{z}', modelData.nfcPauseZ.toFixed(2))
          .replace('{layer}', String(modelData.nfcPauseLayer || 10));
        el.nfcPauseNotice.innerHTML = `<strong>${prefix}</strong> ${formatted} — ${slicers}`;
        el.nfcPauseNotice.style.display = 'block';
      } else {
        el.nfcPauseNotice.style.display = 'none';
      }
    }
  }

  function init() {
    if (window.i18n) {
      const lang = window.i18n.getLanguage();
      window.i18n.setLanguage(lang);
      applyDefaultExampleTexts(lang, false);
    }
    syncPlateTextUI();

    viewer = new window.QR3DViewer('qrCanvas3d');
    viewer.onZoomChange = function(distance) {
      if (el.zoomSlider) {
        el.zoomSlider.value = Math.round(distance);
      }
    };

    bindEvents();
    updateAll();
  }

  function bindEvents() {
    // Language Change Sync (button click owned globally by js/i18n.js)
    window.addEventListener('qr3d:langchange', e => {
      const lang = (e && e.detail && e.detail.lang) ? e.detail.lang : 'es';
      applyDefaultExampleTexts(lang, false);
      updateContrastUI();
      update3D();
    });

    // 1-Click Quick Presets
    el.presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        el.presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        userEditedTexts = true;
        const isEn = window.i18n && window.i18n.getLanguage() === 'en';
        const preset = btn.dataset.preset;
        if (preset === 'menu') {
          state.text = 'https://ejemplo.com/menu';
          state.objectFormat = 'stand';
          state.centerEmoji = '🍽️';
          state.plateText = isEn ? 'DIGITAL MENU' : 'MENU DIGITAL';
          state.plateTextPos = 'bottom';
          state.textScale = 1.0;
          state.baseColor = '#FFFFFF';
          state.reliefColor = '#111827';
        } else if (preset === 'reviews') {
          state.text = 'https://g.page/r/tu-negocio/review';
          state.objectFormat = 'stand';
          state.centerEmoji = '⭐';
          state.plateText = isEn ? 'REVIEW US ON GOOGLE' : 'VALORANOS EN GOOGLE';
          state.plateTextPos = 'bottom';
          state.textScale = 1.0;
          state.baseColor = '#FFFFFF';
          state.reliefColor = '#0071E3';
        } else if (preset === 'wifi') {
          state.text = 'WIFI:S:WiFi_Huespedes;T:WPA;P:clave123;;';
          state.objectFormat = 'plaque';
          state.centerEmoji = '📶';
          state.plateText = isEn ? 'GUEST WI-FI' : 'WI-FI INVITADOS';
          state.plateTextPos = 'top';
          state.textScale = 1.0;
          state.baseColor = '#161B22';
          state.reliefColor = '#2997FF';
        } else if (preset === 'instagram') {
          state.text = 'https://instagram.com/tu_cuenta';
          state.objectFormat = 'keychain';
          state.centerEmoji = '📷';
          state.plateText = isEn ? 'FOLLOW US' : 'SÍGUENOS';
          state.plateTextPos = 'bottom';
          state.textScale = 1.0;
          state.baseColor = '#111827';
          state.reliefColor = '#F59E0B';
        } else if (preset === 'magnet') {
          state.text = 'https://ejemplo.com';
          state.objectFormat = 'magnetic';
          state.centerEmoji = '⭐';
          state.plateText = isEn ? 'SCAN HERE' : 'ESCANEA AQUI';
          state.plateTextPos = 'bottom';
          state.textScale = 1.0;
          state.baseColor = '#FFFFFF';
          state.reliefColor = '#111827';
        }

        el.qrInput.value = state.text;
        syncPlateTextUI();
        if (el.textSizeSlider) {
          el.textSizeSlider.value = Math.round(state.textScale * 100);
          if (el.textSizeVal) el.textSizeVal.textContent = Math.round(state.textScale * 100) + '%';
        }
        el.baseColorInput.value = state.baseColor;
        el.baseColorHex.textContent = state.baseColor.toUpperCase();
        el.reliefColorInput.value = state.reliefColor;
        el.reliefColorHex.textContent = state.reliefColor.toUpperCase();

        el.formatBtns.forEach(f => f.classList.toggle('active', f.dataset.format === state.objectFormat));
        updateMagnetGroupVisibility();
        el.emblemBtns.forEach(e => e.classList.toggle('active', e.dataset.emoji === state.centerEmoji));

        updateAll();
      });
    });

    // Input text
    el.qrInput.addEventListener('input', e => {
      state.text = e.target.value.trim() || 'https://ejemplo.com';
      updateAll();
    });

    // WiFi Helper Modal
    if (el.wifiHelperBtn) {
      el.wifiHelperBtn.addEventListener('click', () => {
        el.wifiModal.classList.add('active');
      });
      el.closeWifiBtn.addEventListener('click', () => {
        el.wifiModal.classList.remove('active');
      });
      el.applyWifiBtn.addEventListener('click', () => {
        const escapeWifi = v => String(v || '').replace(/([\\;,:"])/g, '\\$1');
        const ssidRaw = el.wifiSsid.value.trim() || 'WiFi';
        const ssid = escapeWifi(ssidRaw);
        const pass = escapeWifi(el.wifiPass.value);
        const type = el.wifiType.value;
        const wifiString = type === 'nopass'
          ? `WIFI:S:${ssid};T:nopass;;`
          : `WIFI:S:${ssid};T:${type};P:${pass};;`;
        el.qrInput.value = wifiString;
        state.text = wifiString;
        userEditedTexts = true;
        const prefix = tr('wifi.auto_bottom_prefix', 'RED: ');
        state.plateText = (prefix + ssidRaw.toUpperCase()).slice(0, 22);
        state.plateTextPos = 'bottom';
        syncPlateTextUI();
        state.centerEmoji = '📶';
        el.emblemBtns.forEach(b => b.classList.toggle('active', b.dataset.emoji === '📶'));
        el.wifiModal.classList.remove('active');
        updateAll();
      });
    }

    // Format selection (7 formats)
    el.formatBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        el.formatBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.objectFormat = btn.dataset.format;
        updateMagnetGroupVisibility();
        update3D();
      });
    });

    // Magnet size selection
    el.magnetSizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        el.magnetSizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.magnetSize = btn.dataset.size;
        update3D();
      });
    });

    // Print Finish (Raised vs. Flush Face-Down PEI)
    el.printStyleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.printStyle = btn.dataset.style === 'flush' ? 'flush' : 'raised';
        update3D();
      });
    });

    // Flush embedded depth (0.4 mm / 0.6 mm)
    el.flushDepthBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.flushDepth = parseFloat(btn.dataset.depth) || 0.6;
        update3D();
      });
    });

    // Internal NFC Cavity Toggle
    if (el.nfcEnabledToggle) {
      el.nfcEnabledToggle.addEventListener('change', e => {
        state.nfcEnabled = Boolean(e.target.checked);
        if (state.nfcEnabled && state.baseThickness < 2.6) {
          state.baseThickness = 2.6;
        }
        update3D();
      });
    }

    // Colors
    el.baseColorInput.addEventListener('input', e => {
      state.baseColor = e.target.value;
      el.baseColorHex.textContent = e.target.value.toUpperCase();
      updateVisuals();
    });
    el.reliefColorInput.addEventListener('input', e => {
      state.reliefColor = e.target.value;
      el.reliefColorHex.textContent = e.target.value.toUpperCase();
      updateVisuals();
    });

    // Color Presets
    el.colorPresets.forEach(preset => {
      preset.addEventListener('click', () => {
        state.baseColor = preset.dataset.base;
        state.reliefColor = preset.dataset.relief;
        el.baseColorInput.value = state.baseColor;
        el.baseColorHex.textContent = state.baseColor.toUpperCase();
        el.reliefColorInput.value = state.reliefColor;
        el.reliefColorHex.textContent = state.reliefColor.toUpperCase();
        updateVisuals();
      });
    });

    // Module Shapes
    el.shapeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        el.shapeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.moduleShape = btn.dataset.shape;
        updateAll();
      });
    });

    // Center Emblem Buttons
    el.emblemBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        el.emblemBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.centerEmoji = btn.dataset.emoji;
        el.customEmojiInput.value = '';
        updateAll();
      });
    });

    el.customEmojiInput.addEventListener('input', e => {
      const val = e.target.value.trim();
      el.emblemBtns.forEach(b => b.classList.remove('active'));
      state.centerEmoji = val;
      updateAll();
    });

    el.clearEmojiBtn.addEventListener('click', () => {
      el.emblemBtns.forEach(b => b.classList.remove('active'));
      el.customEmojiInput.value = '';
      state.centerEmoji = '';
      updateAll();
    });

    // Thickness Sliders
    if (el.baseThickSlider) {
      el.baseThickSlider.addEventListener('input', e => {
        const val = parseFloat(e.target.value);
        state.baseThickness = state.nfcEnabled ? Math.max(2.6, val) : val;
        if (el.baseThickVal) el.baseThickVal.textContent = state.baseThickness.toFixed(1) + ' mm';
        update3D();
      });
    }
    if (el.reliefHeightSlider) {
      el.reliefHeightSlider.addEventListener('input', e => {
        if (state.printStyle === 'flush') return;
        state.reliefHeight = parseFloat(e.target.value);
        if (el.reliefHeightVal) el.reliefHeightVal.textContent = state.reliefHeight.toFixed(1) + ' mm';
        update3D();
      });
    }

    // Unified Plate Text Controls
    if (el.plateTextInput) {
      el.plateTextInput.addEventListener('input', e => {
        userEditedTexts = true;
        state.plateText = e.target.value.slice(0, 22);
        if (el.plateTextCount) {
          el.plateTextCount.textContent = `${state.plateText.length}/22`;
        }
        update3D();
      });
    }
    if (el.clearPlateTextBtn) {
      el.clearPlateTextBtn.addEventListener('click', () => {
        userEditedTexts = true;
        state.plateText = '';
        syncPlateTextUI();
        update3D();
      });
    }
    el.platePosBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        state.plateTextPos = btn.dataset.pos === 'top' ? 'top' : 'bottom';
        syncPlateTextUI();
        update3D();
      });
    });

    // Font Size Scale Slider
    if (el.textSizeSlider) {
      el.textSizeSlider.addEventListener('input', e => {
        const percent = parseInt(e.target.value, 10);
        state.textScale = percent / 100;
        if (el.textSizeVal) el.textSizeVal.textContent = percent + '%';
        update3D();
      });
    }

    // 3D Viewport Controls
    if (el.reset3dBtn) {
      el.reset3dBtn.addEventListener('click', () => {
        viewer.resetView();
        if (el.btnAutoRotate) el.btnAutoRotate.classList.remove('active');
      });
    }
    if (el.btnAutoRotate) {
      el.btnAutoRotate.addEventListener('click', () => {
        const isAuto = viewer.toggleAutoRotate();
        el.btnAutoRotate.classList.toggle('active', isAuto);
      });
    }
    if (el.btnRotateLeft) el.btnRotateLeft.addEventListener('click', () => viewer.rotateBy(-0.25, 0));
    if (el.btnRotateRight) el.btnRotateRight.addEventListener('click', () => viewer.rotateBy(0.25, 0));
    if (el.btnTiltUp) el.btnTiltUp.addEventListener('click', () => viewer.rotateBy(0, -0.18));
    if (el.btnTiltDown) el.btnTiltDown.addEventListener('click', () => viewer.rotateBy(0, 0.18));
    if (el.btnZoomIn) el.btnZoomIn.addEventListener('click', () => viewer.zoomBy(-35));
    if (el.btnZoomOut) el.btnZoomOut.addEventListener('click', () => viewer.zoomBy(35));

    // Zoom Slider & Step Buttons
    if (el.zoomSlider) {
      el.zoomSlider.addEventListener('input', e => {
        viewer.setDistance(parseFloat(e.target.value));
      });
    }
    if (el.btnZoomOutSlider) el.btnZoomOutSlider.addEventListener('click', () => viewer.zoomBy(35));
    if (el.btnZoomInSlider) el.btnZoomInSlider.addEventListener('click', () => viewer.zoomBy(-35));

    // Hero CTA Smooth Scroll
    const heroCtaBtn = document.getElementById('heroCtaBtn');
    if (heroCtaBtn) {
      heroCtaBtn.addEventListener('click', () => {
        const target = document.getElementById('studioConfigurator');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Inspiration Gallery Cards (1-Click Auto Load)
    document.querySelectorAll('.gallery-card').forEach(card => {
      card.addEventListener('click', () => {
        userEditedTexts = true;
        const isEn = window.i18n && window.i18n.getLanguage() === 'en';
        const design = card.dataset.design;
        if (design === 'menu-steel') {
          state.text = 'https://tu-restaurante.com/menu';
          state.objectFormat = 'stand';
          state.centerEmoji = '🍽️';
          state.plateText = isEn ? 'DIGITAL MENU' : 'MENÚ DIGITAL';
          state.plateTextPos = 'bottom';
          state.baseColor = '#D1D5DB';
          state.reliefColor = '#1F2937';
          state.moduleShape = 'rounded';
        } else if (design === 'google-reviews') {
          state.text = 'https://g.page/r/tu-negocio/review';
          state.objectFormat = 'plaque';
          state.centerEmoji = '⭐';
          state.plateText = isEn ? '5-STAR GOOGLE REVIEW' : 'RESEÑA GOOGLE 5★';
          state.plateTextPos = 'bottom';
          state.baseColor = '#FFFFFF';
          state.reliefColor = '#0071E3';
          state.moduleShape = 'rounded';
        } else if (design === 'keychain-gold') {
          state.text = 'https://instagram.com/tu_cuenta';
          state.objectFormat = 'keychain';
          state.centerEmoji = '📷';
          state.plateText = isEn ? 'FOLLOW US' : 'SÍGUENOS';
          state.plateTextPos = 'bottom';
          state.baseColor = '#111827';
          state.reliefColor = '#F59E0B';
          state.moduleShape = 'square';
        } else if (design === 'wifi-magnetic') {
          state.text = 'WIFI:S:WiFi_Huespedes;T:WPA;P:clave2026;;';
          state.objectFormat = 'magnetic';
          state.centerEmoji = '📶';
          state.plateText = isEn ? 'GUEST WI-FI' : 'WI-FI INVITADOS';
          state.plateTextPos = 'top';
          state.baseColor = '#1E293B';
          state.reliefColor = '#2997FF';
          state.moduleShape = 'rounded';
        }

        el.qrInput.value = state.text;
        syncPlateTextUI();
        el.baseColorInput.value = state.baseColor;
        el.baseColorHex.textContent = state.baseColor.toUpperCase();
        el.reliefColorInput.value = state.reliefColor;
        el.reliefColorHex.textContent = state.reliefColor.toUpperCase();

        el.formatBtns.forEach(f => f.classList.toggle('active', f.dataset.format === state.objectFormat));
        updateMagnetGroupVisibility();
        el.emblemBtns.forEach(e => e.classList.toggle('active', e.dataset.emoji === state.centerEmoji));
        el.shapeBtns.forEach(s => s.classList.toggle('active', s.dataset.shape === state.moduleShape));

        updateAll();
        const target = document.getElementById('studioConfigurator');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Viral Share & Snapshot Modal
    const btnShareSnapshot = document.getElementById('btnShareSnapshot');
    const shareModal = document.getElementById('shareModal');
    const closeShareBtn = document.getElementById('closeShareBtn');
    const shareImgPreview = document.getElementById('shareImgPreview');
    const btnDownloadSnapshotImg = document.getElementById('btnDownloadSnapshotImg');
    let currentSnapshotBlob = null;
    let currentSnapshotUrl = null;

    if (btnShareSnapshot && shareModal) {
      btnShareSnapshot.addEventListener('click', () => {
        viewer.captureSnapshot(blob => {
          currentSnapshotBlob = blob;
          if (shareImgPreview && blob) {
            if (currentSnapshotUrl) URL.revokeObjectURL(currentSnapshotUrl);
            currentSnapshotUrl = URL.createObjectURL(blob);
            shareImgPreview.src = currentSnapshotUrl;
            shareImgPreview.style.display = 'inline-block';
          }
          shareModal.classList.add('active');
        });
      });

      if (closeShareBtn) closeShareBtn.addEventListener('click', () => shareModal.classList.remove('active'));
      shareModal.addEventListener('click', e => {
        if (e.target === shareModal) shareModal.classList.remove('active');
      });
      if (btnDownloadSnapshotImg) {
        btnDownloadSnapshotImg.addEventListener('click', () => {
          if (currentSnapshotBlob) saveBlob(currentSnapshotBlob, 'qr3d_render_snapshot.png');
        });
      }

      const btnShareReddit = document.getElementById('btnShareReddit');
      const btnShareX = document.getElementById('btnShareX');
      const btnShareWhatsApp = document.getElementById('btnShareWhatsApp');
      if (btnShareReddit) {
        btnShareReddit.addEventListener('click', e => {
          e.preventDefault();
          window.open('https://www.reddit.com/r/3Dprinting/submit?title=Custom%203D%20Printed%20QR%20Design%20(3MF%20Multicolor)&url=https://qr3dstudio.online', '_blank');
        });
      }
      if (btnShareX) {
        btnShareX.addEventListener('click', e => {
          e.preventDefault();
          window.open('https://twitter.com/intent/tweet?text=Generador%20de%20C%C3%B3digos%20QR%20para%20Impresi%C3%B3n%203D%20Multicolor%20(.3MF%20y%20.STL)%20gratis%20en%20el%20navegador:%20https://qr3dstudio.online', '_blank');
        });
      }
      if (btnShareWhatsApp) {
        btnShareWhatsApp.addEventListener('click', e => {
          e.preventDefault();
          window.open('https://api.whatsapp.com/send?text=Mira%20este%20generador%20de%20c%C3%B3digos%20QR%20para%20impresi%C3%B3n%203D%20multicolor:%20https://qr3dstudio.online', '_blank');
        });
      }
    }

    // Direct 1-Click Instant Downloads
    el.btnDownload3MF.addEventListener('click', () => executeDirectDownload('3mf'));
    el.btnDownloadSTL.addEventListener('click', () => executeDirectDownload('stl'));
    if (el.btnDownloadPNG2D) el.btnDownloadPNG2D.addEventListener('click', () => executeDirectDownload('png'));
    if (el.btnDownloadSVG2D) el.btnDownloadSVG2D.addEventListener('click', () => executeDirectDownload('svg'));

    // Legal Modals
    setupModal(el.openTermsBtn, el.termsModal, el.closeTermsBtn);
    setupModal(el.openContactBtn, el.contactModal, el.closeContactBtn);

    // Keyboard activation for role="button" cards
    document.querySelectorAll('.format-card, .gallery-card').forEach(card => {
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });

    // FAQ Accordion (Mouse + Keyboard + aria-expanded)
    document.querySelectorAll('.faq-question').forEach(q => {
      const toggleFaq = () => {
        const item = q.parentElement;
        const isActive = item.classList.toggle('active');
        q.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      };
      q.addEventListener('click', toggleFaq);
      q.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFaq();
        }
      });
    });
  }

  function updateMagnetGroupVisibility() {
    if (el.magnetSizeGroup) {
      el.magnetSizeGroup.style.display = (state.objectFormat === 'magnetic') ? 'block' : 'none';
    }
  }

  function setupModal(openBtn, modalEl, closeBtn) {
    if (!openBtn || !modalEl) return;
    openBtn.addEventListener('click', e => {
      e.preventDefault();
      modalEl.classList.add('active');
    });
    if (closeBtn) closeBtn.addEventListener('click', () => modalEl.classList.remove('active'));
    modalEl.addEventListener('click', e => {
      if (e.target === modalEl) modalEl.classList.remove('active');
    });
  }

  function updateAll() {
    qrMatrixObj = window.QRGenerator.generateMatrix(state.text, state.centerEmoji ? 'H' : 'Q');
    render2DCanvas();
    updateContrastUI();
    update3D();
  }

  function updateContrastUI() {
    if (window.ContrastChecker && el.contrastBadge) {
      window.ContrastChecker.updateUI(el.contrastBadge, state.baseColor, state.reliefColor);
    }
  }

  function render2DCanvas() {
    if (el.canvas2dFull) {
      window.QRGenerator.renderCanvas(el.canvas2dFull, {
        matrixObj: qrMatrixObj,
        bgColor: state.baseColor,
        fgColor: state.reliefColor,
        shape: state.moduleShape,
        centerEmoji: state.centerEmoji,
        canvasSize: 512
      });
    }
  }

  function updateVisuals() {
    render2DCanvas();
    updateContrastUI();
    if (state.currentModelData) {
      viewer.updateModel(state.currentModelData, {
        baseColor: state.baseColor,
        reliefColor: state.reliefColor
      });
    }
  }

  function update3D() {
    const modelData = window.GeometryBuilder.build3DModel({
      objectFormat: state.objectFormat,
      magnetSize: state.magnetSize,
      printStyle: state.printStyle,
      flushDepth: state.flushDepth,
      nfcEnabled: state.nfcEnabled,
      matrixObj: qrMatrixObj,
      baseThickness: state.baseThickness,
      reliefHeight: state.reliefHeight,
      moduleShape: state.moduleShape,
      centerEmoji: state.centerEmoji,
      plateText: state.plateText,
      plateTextPos: state.plateTextPos,
      textScale: state.textScale
    });

    state.currentModelData = modelData;

    const d = modelData.dimensions;
    if (el.dimsBadge) {
      el.dimsBadge.textContent = `${d.width} × ${d.height} × ${d.totalZ.toFixed(1)} mm`;
    }

    updateFinishAndNfcUI(modelData);

    viewer.updateModel(modelData, {
      baseColor: state.baseColor,
      reliefColor: state.reliefColor
    });

    if (el.zoomSlider) {
      el.zoomSlider.value = Math.round(viewer.distance);
    }
  }

  function executeDirectDownload(type) {
    const textLabel = (state.plateText || 'QR3D').trim();
    const cleanName = (textLabel.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'qr3d').toLowerCase();
    const modeTag = state.printStyle === 'flush' ? '_flush' : '';
    const nfcTag = state.nfcEnabled ? '_nfc' : '';
    const filename = `qr3d_${state.objectFormat}${modeTag}${nfcTag}_${cleanName}`;

    if (typeof gtag === 'function') {
      gtag('event', 'generate_lead', {
        'event_category': 'Download',
        'event_label': type + '_' + state.objectFormat + modeTag + nfcTag
      });
    }

    if (type === '3mf') {
      const blob = window.ThreeMFExporter.generate3MF(state.currentModelData, {
        baseColor: state.baseColor,
        reliefColor: state.reliefColor
      });
      saveBlob(blob, `${filename}_multicolor.3mf`);
    } else if (type === 'stl') {
      const blob = window.STLExporter.generateSTL(state.currentModelData);
      saveBlob(blob, `${filename}.stl`);
    } else if (type === 'png') {
      const hdCanvas = document.createElement('canvas');
      window.QRGenerator.renderCanvas(hdCanvas, {
        matrixObj: qrMatrixObj,
        bgColor: state.baseColor,
        fgColor: state.reliefColor,
        shape: state.moduleShape,
        centerEmoji: state.centerEmoji,
        canvasSize: 1024
      });
      hdCanvas.toBlob(blob => saveBlob(blob, `${filename}_hd.png`));
    } else if (type === 'svg') {
      const svgStr = window.QRGenerator.generateSVG({
        matrixObj: qrMatrixObj,
        bgColor: state.baseColor,
        fgColor: state.reliefColor,
        shape: state.moduleShape,
        centerEmoji: state.centerEmoji
      });
      const blob = new Blob([svgStr], { type: 'image/svg+xml' });
      saveBlob(blob, `${filename}.svg`);
    }

    showDownloadToast();
  }

  function showDownloadToast() {
    if (!el.downloadToast) return;
    el.downloadToast.classList.add('show');
    setTimeout(() => {
      el.downloadToast.classList.remove('show');
    }, 3800);
  }

  function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
