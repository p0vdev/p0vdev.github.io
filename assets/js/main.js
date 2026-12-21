/* ==========================================================================
   Roope Harju – roopeharju.cv
   Vanilla-JavaScript: navigaatio, headerin tila, mobiilivalikko,
   CornePSP-keymapin SVG-piirto, galleria/lightbox,
   sähköpostin kopiointi ja vastuslaskuri. Ei riippuvuuksia.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var $ = function (sel, ctx) { return (ctx || doc).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); };
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var narrowQuery = window.matchMedia ? window.matchMedia('(max-width: 640px)') : { matches: false };

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function onMediaChange(mq, fn) {
    if (!mq) return;
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn);
  }

  /* ======================================================================
     1. CornePSP-keymap: data & SVG-piirrin
        v2: 49 kytkintä + PSP-tatti, 5 kerrosta (BASE / ALT / ALT+ / NAV / FN).
        Visual order: rows 0-3 left c0..c6 then right c6..c0.
        Alakerta: cols [0,1,5,6]; left [Ctrl, Alt, Win, Space],
        right [JOY, Nav, Bksp, Enter] (right c6 = JOY, right c0 = Enter).
     ====================================================================== */
  var LAYERS = {
    base: {
      name: 'BASE',
      joy: 'point',
      desc: 'Peruskirjoitus suomalaisella SFS-5966-asettelulla. Oikea puoli on peilikuva vasemmasta, ja PSP-tatti liikuttaa osoitinta.',
      rows: [
        ['Esc', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'Å', 'Del', 'Home'],
        ['Tab', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ö', 'Ä', 'End', 'PgUp'],
        ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '-', '<', 'Shift', 'PgDn'],
        { left: ['Ctrl', '^Alt', 'Win', 'Space'], right: ['JOY', '^Nav', 'Bksp', 'Enter'] }
      ]
    },
    alt: {
      name: 'ALT',
      joy: 'point',
      desc: 'Pidä vasemman puolen Alt-näppäintä: numerot 1–0 löytyvät yläriviltä molemmilta puolilta, ja pilkku, piste ja miinus antavat merkit ; : _. Oikean puolen Nav-näppäin toimii samalla FN-näppäimenä.',
      rows: [
        ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '~', '~', '~', '~'],
        ['~', '~', '~', '~', '~', '(', ')', '~', '~', '~', '~', '~', '~', '~'],
        ['^Alt+', '<', '\\', '£', '$', '{', '}', '~', ';', ':', '_', '~', '~', '~'],
        { left: ['~', '^Alt', '~', '~'], right: ['JOY', '^FN', '~', '~'] }
      ]
    },
    altplus: {
      name: 'ALT+',
      joy: 'point',
      desc: 'Pidä Alt pohjassa ja paina vasenta Shiftiä: saat symbolit !, ", £, #, %, &, / sekä ( ) = ja [ ]. Myös , . - antavat edelleen ; : _.',
      rows: [
        ['!', '"', '£', '#', '%', '&', '/', '(', ')', '=', '~', '~', '~', '~'],
        ['~', '~', '~', '~', '~', '[', ']', '~', '~', '~', '~', '~', '~', '~'],
        ['^Alt+', '>', '\\', '£', '$', '{', '}', '~', ';', ':', '_', '~', '~', '~'],
        { left: ['~', '^Alt', '~', '~'], right: ['JOY', '^FN', '~', '~'] }
      ]
    },
    nav: {
      name: 'NAV',
      joy: 'scroll',
      desc: 'Pidä oikean puolen Nav-näppäintä: nuolet, media, Bluetooth-profiilit (BT0–BT4), parituksen tyhjennys (CLR) ja USB/BLE-vaihto (OUT). Tatti vaihtuu rullaustilaan, ja vasemman puolen Alt-näppäin toimii FN-näppäimenä.',
      rows: [
        ['~', '~', '~', '~', '~', '~', '~', 'CLR', 'BT0', 'BT1', 'BT2', 'BT3', 'BT4', 'OUT'],
        ['~', '~', '~', '~', '~', '~', '~', '←', '↓', '↑', '→', 'Home', 'End', 'Del'],
        ['~', '~', '~', '~', '~', '~', '~', 'Prev', 'Play', 'Next', 'Mute', 'Vol−', 'Vol+', 'Boot'],
        { left: ['~', '^FN', '~', '~'], right: ['JOY', '^Nav', '~', '~'] }
      ]
    },
    fn: {
      name: 'FN',
      joy: 'point',
      desc: 'Pidä vasemman puolen Alt ja oikean puolen Nav pohjassa, kummassa järjestyksessä tahansa. Ylärivin numeropaikoilta löytyvät F1–F12: vasemmalta F1–F7 ja oikealta F8–F12.',
      rows: [
        ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', '~', '~'],
        ['~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~'],
        ['~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~', '~'],
        { left: ['~', '^Alt', '~', '~'], right: ['JOY', '^Nav', '~', '~'] }
      ]
    }
  };

  var KB = {
    KW: 46,
    KH: 42,
    GAP: 6,
    ROW_GAP: 7,
    SPLIT_GAP: 36,
    STACK_GAP: 26,
    ROW3_COLS: [0, 1, 5, 6]
  };
  KB.PITCH = KB.KW + KB.GAP;       // 52
  KB.ROWPITCH = KB.KH + KB.ROW_GAP; // 49
  KB.HALF_W = 7 * KB.PITCH - KB.GAP; // 358
  KB.FULL_W = KB.HALF_W * 2 + KB.SPLIT_GAP; // 752
  KB.ROWS_H = 4 * KB.KH + 3 * KB.ROW_GAP;   // 189
  KB.STACK_H = KB.ROWS_H * 2 + KB.STACK_GAP; // 404

  var MOD_KEYS = {
    'Esc': 1, 'Tab': 1, 'Shift': 1, 'Ctrl': 1, 'Win': 1, 'Enter': 1, 'Bksp': 1,
    'Del': 1, 'Home': 1, 'End': 1, 'PgUp': 1, 'PgDn': 1, 'Space': 1,
    'Boot': 1, 'CLR': 1, 'OUT': 1, 'Prev': 1, 'Play': 1, 'Next': 1,
    'Mute': 1, 'Vol+': 1, 'Vol−': 1
  };

  function fontSizeFor(label) {
    var n = label.length;
    if (n <= 1) return 15;
    if (n === 2) return 14;
    if (n === 3) return 12.4;
    if (n === 4) return 11.2;
    return 10.2;
  }

  function keySVG(x, y, token, baseToken, layerKey, idx) {
    var trans = token === '~';
    var isHold = !trans && token.charAt(0) === '^';
    var baseLabel = String(baseToken).replace(/^\^/, '');
    var label = isHold ? token.slice(1) : (trans ? baseLabel : token);
    var cls = 'kb-key';
    if (isHold) {
      cls += ' kb-key--hold';
    } else if (trans) {
      cls += ' kb-key--trans';
    } else if (layerKey !== 'base' && token !== baseToken) {
      cls += ' kb-key--sym';
    } else if (MOD_KEYS[label]) {
      cls += ' kb-key--mod';
    }
    var cx = KB.KW / 2;
    var cy = KB.KH / 2;
    return '<g class="' + cls + '" transform="translate(' + x + ' ' + y + ')" style="--i:' + idx + '">' +
      '<rect class="kb-key__shadow" x="0" y="2.2" width="' + KB.KW + '" height="' + KB.KH + '" rx="9"/>' +
      '<rect class="kb-key__cap" x="0" y="0" width="' + KB.KW + '" height="' + KB.KH + '" rx="9"/>' +
      '<text class="kb-key__label" x="' + cx + '" y="' + (cy + 0.6) + '" text-anchor="middle" dominant-baseline="central" font-size="' + fontSizeFor(label).toFixed(1) + '">' + esc(label) + '</text>' +
      '</g>';
  }

  function joySVG(x, y, scroll, idx) {
    var cx = KB.KW / 2;
    var cy = KB.KH / 2;
    return '<g class="kb-key kb-key--joy' + (scroll ? ' is-scroll' : '') + '" transform="translate(' + x + ' ' + y + ')" style="--i:' + idx + '">' +
      '<rect class="kb-key__shadow" x="0" y="2.2" width="' + KB.KW + '" height="' + KB.KH + '" rx="9"/>' +
      '<rect class="kb-key__well" x="0" y="0" width="' + KB.KW + '" height="' + KB.KH + '" rx="9"/>' +
      '<circle class="kb-key__ring" cx="' + cx + '" cy="' + cy + '" r="13.5"/>' +
      '<circle class="kb-key__knob" cx="' + cx + '" cy="' + cy + '" r="7.8"/>' +
      '<circle class="kb-key__knob-hi" cx="' + (cx - 2.4) + '" cy="' + (cy - 2.6) + '" r="2.3"/>' +
      '</g>';
  }

  function blankSVG(x, y) {
    return '<rect class="kb-key__blank" x="' + x + '" y="' + y + '" width="' + KB.KW + '" height="' + KB.KH + '" rx="9"/>';
  }

  function renderKeyboard(layerKey, opts) {
    opts = opts || {};
    var stacked = (typeof opts.stacked === 'boolean') ? opts.stacked : !!narrowQuery.matches;
    var layer = LAYERS[layerKey] || LAYERS.base;
    var base = LAYERS.base;
    var left = [];
    var right = [];
    var i = 0;
    var r, c;

    for (r = 0; r < 3; r++) {
      for (c = 0; c < 7; c++) {
        left.push(keySVG(c * KB.PITCH, r * KB.ROWPITCH, layer.rows[r][c], base.rows[r][c], layerKey, i++));
        var tokR = layer.rows[r][7 + c];
        var baseR = base.rows[r][7 + c];
        if (tokR === 'JOY') {
          right.push(joySVG(c * KB.PITCH, r * KB.ROWPITCH, layerKey === 'nav', i++));
        } else {
          right.push(keySVG(c * KB.PITCH, r * KB.ROWPITCH, tokR, baseR, layerKey, i++));
        }
      }
    }

    var y3 = 3 * KB.ROWPITCH;
    for (c = 2; c <= 4; c++) {
      left.push(blankSVG(c * KB.PITCH, y3));
      right.push(blankSVG(c * KB.PITCH, y3));
    }
    KB.ROW3_COLS.forEach(function (col, j) {
      left.push(keySVG(col * KB.PITCH, y3, layer.rows[3].left[j], base.rows[3].left[j], layerKey, i++));
    });
    KB.ROW3_COLS.forEach(function (col, j) {
      var tok = layer.rows[3].right[j];
      var baseTok = base.rows[3].right[j];
      if (tok === 'JOY') {
        right.push(joySVG(col * KB.PITCH, y3, layerKey === 'nav', i++));
      } else {
        right.push(keySVG(col * KB.PITCH, y3, tok, baseTok, layerKey, i++));
      }
    });

    var vb = stacked
      ? '0 0 ' + KB.HALF_W + ' ' + KB.STACK_H
      : '0 0 ' + KB.FULL_W + ' ' + KB.ROWS_H;
    var rightTransform = stacked
      ? 'translate(0 ' + (KB.ROWS_H + KB.STACK_GAP) + ')'
      : 'translate(' + (KB.HALF_W + KB.SPLIT_GAP) + ' 0)';
    var aria = opts.aria || ('CornePSP-näppäimistön ' + layer.name + '-kerros: 49 näppäintä ja PSP-tatti');
    var cls = 'kb-svg' + (opts.animate ? ' is-anim' : '');

    return '<svg class="' + cls + '" xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" role="img" aria-label="' + esc(aria) + '">' +
      '<g class="kb-half kb-half--left">' + left.join('') + '</g>' +
      '<g class="kb-half kb-half--right" transform="' + rightTransform + '">' + right.join('') + '</g>' +
      '</svg>';
  }

  var JOY_ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="8" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="8" r="1.4" fill="currentColor"/><path d="M4 16.5c1.5-1.6 3.6-2.4 6-2.4s4.5.8 6 2.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var SCROLL_ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5.5" y="2.5" width="9" height="15" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 5.5v3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M7.8 13l2.2 2.2 2.2-2.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function setMode(el, joy) {
    if (!el) return;
    var scroll = joy === 'scroll';
    el.classList.toggle('is-scroll', scroll);
    el.innerHTML = (scroll ? SCROLL_ICON : JOY_ICON) + '<span>Tatti: ' + (scroll ? 'rullaus' : 'osoitin') + '</span>';
  }

  /* --- Hero: automaattisesti vaihtuva keymap-näyte --- */
  var heroKb = $('#heroKeyboard');
  if (heroKb) {
    var heroPills = $$('.kb-pill', $('#heroLayers'));
    var heroJoy = $('#heroJoy');
    var heroPause = $('#heroPause');
    var heroPauseLabel = $('#heroPauseLabel');
    var heroOrder = ['base', 'alt', 'altplus', 'nav', 'fn'];
    var heroWindow = $('#heroWindow');
    var heroLayer = 'base';
    var heroUser = false;
    var heroHover = false;
    var heroPaused = false;
    var heroVisible = true;
    var heroTimer = null;

    var setHeroLayer = function (key, animate) {
      if (!LAYERS[key]) key = 'base';
      heroLayer = key;
      heroKb.innerHTML = renderKeyboard(key, { animate: !!animate, aria: 'CornePSP-näppäimistön keymap, ' + LAYERS[key].name + '-kerros' });
      heroPills.forEach(function (p) {
        var on = p.getAttribute('data-layer') === key;
        p.classList.toggle('is-active', on);
        p.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      setMode(heroJoy, LAYERS[key].joy);
    };

    setHeroLayer('base', false);

    var advanceHero = function () {
      if (heroUser || heroPaused || heroHover || !heroVisible || doc.hidden) return;
      var idx = heroOrder.indexOf(heroLayer);
      setHeroLayer(heroOrder[(idx + 1) % heroOrder.length], true);
    };

    var updateHeroPause = function () {
      if (!heroPause) return;
      heroPause.hidden = heroUser || !heroTimer;
      heroPause.setAttribute('aria-pressed', heroPaused ? 'true' : 'false');
      heroPause.setAttribute('aria-label', heroPaused ? 'Jatka keymapin automaattista vaihtoa' : 'Pysäytä keymapin automaattinen vaihto');
      if (heroPauseLabel) heroPauseLabel.textContent = heroPaused ? 'Jatka' : 'Pysäytä';
    };

    if (!reduceMotion && window.setInterval) {
      heroTimer = window.setInterval(advanceHero, 3800);
      if (heroWindow) {
        heroWindow.addEventListener('mouseenter', function () { heroHover = true; });
        heroWindow.addEventListener('mouseleave', function () { heroHover = false; });
        heroWindow.addEventListener('focusin', function () { heroHover = true; });
        heroWindow.addEventListener('focusout', function () { heroHover = false; });
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (entries) {
            heroVisible = entries[0] ? entries[0].isIntersecting : true;
          }, { threshold: 0.05 }).observe(heroWindow);
        }
      }
      if (heroPause) {
        heroPause.addEventListener('click', function () {
          heroPaused = !heroPaused;
          updateHeroPause();
        });
      }
      updateHeroPause();
    }

    heroPills.forEach(function (p) {
      p.addEventListener('click', function () {
        heroUser = true;
        if (heroTimer) { window.clearInterval(heroTimer); heroTimer = null; }
        updateHeroPause();
        setHeroLayer(p.getAttribute('data-layer'), true);
      });
    });

    onMediaChange(narrowQuery, function () { setHeroLayer(heroLayer, false); });
  }

  /* --- CornePSP-osio: interaktiivinen keymap-tutkija --- */
  var explorerKb = $('#explorerKeyboard');
  if (explorerKb) {
    var exTabs = $$('.km-tab');
    var exDesc = $('#kmDesc');
    var exJoy = $('#explorerJoy');
    var exPanel = $('#kmPanel');
    var exCurrent = 'base';

    var setExplorerLayer = function (key, animate) {
      if (!LAYERS[key]) key = 'base';
      exCurrent = key;
      explorerKb.innerHTML = renderKeyboard(key, { animate: !!animate, aria: 'CornePSP-näppäimistön ' + LAYERS[key].name + '-kerros keymap-tutkijassa' });
      exTabs.forEach(function (t) {
        var on = t.getAttribute('data-layer') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && exPanel) exPanel.setAttribute('aria-labelledby', t.id);
      });
      if (exDesc) exDesc.textContent = LAYERS[key].desc;
      setMode(exJoy, LAYERS[key].joy);
    };

    setExplorerLayer('base', false);

    exTabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        setExplorerLayer(tab.getAttribute('data-layer'), true);
      });
      tab.addEventListener('keydown', function (e) {
        var nextIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % exTabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + exTabs.length) % exTabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = exTabs.length - 1;
        if (nextIdx === null) return;
        e.preventDefault();
        var nextTab = exTabs[nextIdx];
        nextTab.focus();
        setExplorerLayer(nextTab.getAttribute('data-layer'), true);
      });
    });

    onMediaChange(narrowQuery, function () { setExplorerLayer(exCurrent, false); });
  }

  /* ======================================================================
     2. Header ja aktiivinen valikkokohta
     ====================================================================== */
  var header = $('#header');
  var navLinks = $$('.nav a[data-nav], .mobile-menu a[data-nav]');
  var navSections = navLinks.map(function (a) { return doc.getElementById(a.getAttribute('data-nav')); }).filter(Boolean);
  navSections = navSections.filter(function (sec, idx, arr) { return arr.indexOf(sec) === idx; });

  var updateScrollUI = function () {
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 14);
    var line = Math.min(220, Math.max(140, window.innerHeight * 0.3));
    var active = '';
    navSections.forEach(function (sec) {
      if (sec.getBoundingClientRect().top <= line) active = sec.id;
    });
    var contactSection = doc.getElementById('yhteystiedot');
    var atBottom = y + window.innerHeight >= doc.documentElement.scrollHeight - 4;
    var contactLine = Math.max(line, window.innerHeight * 0.65);
    if (contactSection && (contactSection.getBoundingClientRect().top <= contactLine || atBottom)) active = '';
    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-nav') === active;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', updateScrollUI);
  window.addEventListener('load', updateScrollUI);
  updateScrollUI();

  /* ======================================================================
     3. Mobiilivalikko
     ====================================================================== */
  var navToggle = $('#navToggle');
  var mobileMenu = $('#mobileMenu');
  var pageRegions = [doc.getElementById('main'), doc.querySelector('.footer')].filter(Boolean);

  var setMenuState = function (open, refocus) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Sulje valikko' : 'Avaa valikko');
    mobileMenu.hidden = !open;
    doc.documentElement.classList.toggle('menu-open', open);
    pageRegions.forEach(function (el) { el.inert = open; });
    if (!open && refocus) navToggle.focus();
  };

  var closeMenu = function (refocus) { setMenuState(false, refocus); };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var open = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!open, false);
    });
    $$('a', mobileMenu).forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(false); });
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hidden) closeMenu(true);
    });
    doc.addEventListener('click', function (e) {
      if (mobileMenu.hidden) return;
      if (mobileMenu.contains(e.target) || navToggle.contains(e.target)) return;
      closeMenu(true);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && !mobileMenu.hidden) closeMenu(false);
    });
  }

  /* ======================================================================
     4. CornePSP-galleria & lightbox
     ====================================================================== */
  var GALLERY = [
    {
      src: 'assets/img/corne-eye.webp',
      alt: 'Leikkauskuva CornePSP-näppäimistön molemmista puoliskoista: akut, nice!nano-ohjaimet, OLEDit ja PSP-tatti.',
      cap: 'Molempien puoliskojen sisus: LiPo-akut, nice!nano v2 -ohjaimet, OLEDit ja PSP-tatti.'
    },
    {
      src: 'assets/img/corne-solid.webp',
      alt: 'CornePSP v2 valmiina kokonaisuutena: kaksi puoliskoa, OLED-ikkunat ja PSP-tatti oikealla.',
      cap: 'Valmis kokonaisuus: 49 kytkintä, OLED-ikkunat ja PSP-tatti oikealla.'
    },
    {
      src: 'assets/img/corne-cutaway.webp',
      alt: 'CornePSP-kotelo ylhäältä leikattuna: oranssit LiPo-akut ja keskituet näkyvissä.',
      cap: 'Kotelo ylhäältä: 2000 mAh LiPo -akkujen taskut, keskituet ja snap-fit-kiinnitys.'
    },
    {
      src: 'assets/img/corne-oled.webp',
      alt: 'Lähikuva CornePSP:n 0,96 tuuman OLED-näytöstä ja kotelon muotoillusta ikkunasta.',
      cap: '0,96″ SSD1306-OLED 22,5° kallistetussa ikkunassa.'
    },
    {
      src: 'assets/img/corne-joystick.webp',
      alt: 'Oikean puolen leikkauskuva: PSP-1000-tatti (violetti), 2000 mAh LiPo -akku (oranssi), OLED ja nice!nano v2.',
      cap: 'Oikea puolisko leikattuna: PSP-1000-tatti, 2000 mAh LiPo -akku, OLED ja nice!nano v2. Tämä puoli lukee tatin SAADC:llä ja lähettää liikkeen BLE:n yli.'
    }
  ];

  (function initGallery() {
    var mainBtn = $('#galleryMain');
    var mainImg = $('#galleryImg');
    var caption = $('#galleryCaption');
    var thumbs = $$('.gallery__thumb');
    var dlg = $('#lightbox');
    if (!mainBtn || !mainImg || !caption || !dlg) return;

    var lbImg = $('#lightboxImg');
    var lbCap = $('#lightboxCap');
    var lbCount = $('#lightboxCount');
    var current = 0;

    var updateCaption = function () {
      caption.innerHTML = '<span class="gallery__count">' + (current + 1) + ' / ' + GALLERY.length + '</span> ' + esc(GALLERY[current].cap);
    };

    var renderLightbox = function () {
      var item = GALLERY[current];
      if (lbImg) { lbImg.src = item.src; lbImg.alt = item.alt; }
      if (lbCap) lbCap.textContent = item.cap;
      if (lbCount) lbCount.textContent = (current + 1) + ' / ' + GALLERY.length;
    };

    var applyCurrent = function (index) {
      current = ((index % GALLERY.length) + GALLERY.length) % GALLERY.length;
      var item = GALLERY[current];
      mainImg.src = item.src;
      mainImg.alt = item.alt;
      mainBtn.setAttribute('aria-label', 'Avaa kuva ' + (current + 1) + ' isompana: ' + item.cap);
      updateCaption();
      thumbs.forEach(function (t, idx) {
        var on = idx === current;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-current', on ? 'true' : 'false');
      });
      if (dlg.open) renderLightbox();
    };

    var setCurrent = function (index) {
      var next = ((index % GALLERY.length) + GALLERY.length) % GALLERY.length;
      if (next === current) return;
      if (doc.startViewTransition && !reduceMotion) {
        doc.startViewTransition(function () { applyCurrent(next); });
      } else {
        applyCurrent(next);
      }
    };

    var openLightbox = function () {
      renderLightbox();
      if (typeof dlg.showModal === 'function') {
        if (!dlg.open) dlg.showModal();
      } else {
        dlg.setAttribute('open', '');
      }
    };

    var closeLightbox = function () {
      if (typeof dlg.close === 'function' && dlg.open) dlg.close();
      else dlg.removeAttribute('open');
    };

    mainBtn.addEventListener('click', openLightbox);
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        setCurrent(parseInt(t.getAttribute('data-index'), 10) || 0);
      });
    });
    var prevBtn = $('#lightboxPrev');
    var nextBtn = $('#lightboxNext');
    var closeBtn = $('#lightboxClose');
    if (prevBtn) prevBtn.addEventListener('click', function () { setCurrent(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { setCurrent(current + 1); });
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) closeLightbox();
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setCurrent(current - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setCurrent(current + 1); }
    });

    updateCaption();
  })();

  /* ======================================================================
     5. Sähköpostin kopiointi
     ====================================================================== */
  var copyBtn = $('#copyEmail');
  if (copyBtn) {
    var copyLabel = $('#copyEmailLabel');
    var copyStatus = $('#copyStatus');
    var copyTimer = null;

    var copyText = function (text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
      }
      return Promise.resolve(legacyCopy(text));
    };

    var legacyCopy = function (text) {
      try {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        doc.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = doc.execCommand('copy');
        doc.body.removeChild(ta);
        return ok;
      } catch (err) {
        return false;
      }
    };

    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || 'roopeanteroharju@gmail.com';
      copyText(email).then(function (ok) {
        if (copyLabel) copyLabel.textContent = ok ? 'Kopioitu!' : 'Kopiointi ei onnistunut';
        copyBtn.classList.toggle('is-copied', ok);
        if (copyStatus) {
          copyStatus.textContent = ok
            ? 'Sähköpostiosoite kopioitu leikepöydälle.'
            : 'Kopiointi ei onnistunut – osoite on roopeanteroharju@gmail.com.';
        }
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(function () {
          if (copyLabel) copyLabel.textContent = 'Kopioi osoite';
          copyBtn.classList.remove('is-copied');
        }, 2400);
      });
    });
  }

  /* ======================================================================
     5b. CV:n tulostus / PDF
     ====================================================================== */
  var printBtn = $('#printCv');
  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }

  /* ======================================================================
     6. Vastuslaskuri: värikoodeista ohmiarvoksi (4, 5 ja 6 raitaa)
     ====================================================================== */
  (function initResistorCalculator() {
    var tool = $('#resCalculator');
    if (!tool) return;

    var COLORS = {
      black:  { name: 'Musta',     hex: '#171513', digit: 0,    mult: 1,    mark: '× 1',    tol: null,  temp: 250 },
      brown:  { name: 'Ruskea',    hex: '#80502f', digit: 1,    mult: 10,   mark: '× 10',   tol: 1,     temp: 100 },
      red:    { name: 'Punainen',  hex: '#cf4038', digit: 2,    mult: 100,  mark: '× 10²',  tol: 2,     temp: 50 },
      orange: { name: 'Oranssi',   hex: '#e68433', digit: 3,    mult: 1e3,  mark: '× 10³',  tol: null,  temp: 15 },
      yellow: { name: 'Keltainen', hex: '#ebc94a', digit: 4,    mult: 1e4,  mark: '× 10⁴',  tol: null,  temp: 25 },
      green:  { name: 'Vihreä',    hex: '#3f9f66', digit: 5,    mult: 1e5,  mark: '× 10⁵',  tol: 0.5,   temp: 20 },
      blue:   { name: 'Sininen',   hex: '#427fd4', digit: 6,    mult: 1e6,  mark: '× 10⁶',  tol: 0.25,  temp: 10 },
      violet: { name: 'Violetti',  hex: '#9161ce', digit: 7,    mult: 1e7,  mark: '× 10⁷',  tol: 0.1,   temp: 5 },
      grey:   { name: 'Harmaa',    hex: '#96938d', digit: 8,    mult: 1e8,  mark: '× 10⁸',  tol: 0.05,  temp: 1 },
      white:  { name: 'Valkoinen', hex: '#f5f0e6', digit: 9,    mult: 1e9,  mark: '× 10⁹',  tol: null,  temp: null },
      gold:   { name: 'Kulta',     hex: '#cfa64e', digit: null, mult: 0.1,  mark: '× 0,1',  tol: 5,     temp: null },
      silver: { name: 'Hopea',     hex: '#bcc0c6', digit: null, mult: 0.01, mark: '× 0,01', tol: 10,    temp: null }
    };

    var DIGIT_FIRST = ['brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white'];
    var DIGIT_ALL = ['black'].concat(DIGIT_FIRST);
    var MULT_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey', 'white', 'gold', 'silver'];
    var TOL_COLORS = ['brown', 'red', 'green', 'blue', 'violet', 'grey', 'gold', 'silver'];
    var TEMP_COLORS = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'grey'];

    var R_FIRST = { type: 'digit', kind: 'first', label: '1. raita', colors: DIGIT_FIRST };
    var R_DIGIT2 = { type: 'digit', kind: 'second', label: '2. raita', colors: DIGIT_ALL };
    var R_DIGIT3 = { type: 'digit', kind: 'third', label: '3. raita', colors: DIGIT_ALL };
    var R_MULT = { type: 'mult', label: 'Kerroin', colors: MULT_COLORS };
    var R_TOL = { type: 'tol', label: 'Toleranssi', colors: TOL_COLORS };
    var R_TEMP = { type: 'temp', label: 'Lämpötila', aria: 'Lämpötilakerroin', colors: TEMP_COLORS };

    var BAND_ROLES = {
      4: [R_FIRST, R_DIGIT2, R_MULT, R_TOL],
      5: [R_FIRST, R_DIGIT2, R_DIGIT3, R_MULT, R_TOL],
      6: [R_FIRST, R_DIGIT2, R_DIGIT3, R_MULT, R_TOL, R_TEMP]
    };

    /* Raidat SVG-koordinaateissa (runko x 118–602, y 40–180). */
    var LAYOUTS = {
      4: { centers: [200, 272, 344, 520], width: 32, hit: 68 },
      5: { centers: [186, 250, 314, 378, 528], width: 28, hit: 60 },
      6: { centers: [176, 232, 288, 344, 482, 538], width: 24, hit: 52 }
    };

    /* Oletukset: 4,7 kΩ ±5 % (4 raitaa), 1 kΩ ±1 % (5 raitaa), 1 kΩ ±1 % 100 ppm/K (6 raitaa). */
    var picks = {
      4: ['yellow', 'violet', 'red', 'gold'],
      5: ['brown', 'black', 'black', 'brown', 'brown'],
      6: ['brown', 'black', 'black', 'brown', 'brown', 'brown']
    };

    function trimZero(str) {
      if (str.indexOf('.') >= 0) str = str.replace(/0+$/, '').replace(/\.$/, '');
      return str.replace('.', ',');
    }

    function fiNum(n) {
      return String(n).replace('.', ',');
    }

    function unitFor(value) {
      if (value >= 1e9) return { f: 1e9, u: 'GΩ' };
      if (value >= 1e6) return { f: 1e6, u: 'MΩ' };
      if (value >= 1e3) return { f: 1e3, u: 'kΩ' };
      return { f: 1, u: 'Ω' };
    }

    function formatOhm(value) {
      var unit = unitFor(value);
      return trimZero((value / unit.f).toFixed(4)) + ' ' + unit.u;
    }

    function formatRange(low, high) {
      var unit = unitFor(high);
      return trimZero((low / unit.f).toFixed(4)) + ' – ' + trimZero((high / unit.f).toFixed(4)) + ' ' + unit.u;
    }

    function fiGroup(intStr) {
      return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }

    function colorNames(cols) {
      return cols.map(function (key) { return COLORS[key].name.toLowerCase(); });
    }

    function roleValue(role, key) {
      var c = COLORS[key];
      if (role.type === 'digit') return String(c.digit);
      if (role.type === 'mult') return c.mark;
      if (role.type === 'tol') return '±' + fiNum(c.tol) + ' %';
      return c.temp + ' ppm/K';
    }

    function roleHelp(role, key) {
      var c = COLORS[key];
      var lower = c.name.toLowerCase();
      if (role.type === 'digit') {
        if (role.kind === 'first') return '1. numero: ' + lower + ' = ' + c.digit + '.';
        if (role.kind === 'second') return '2. numero: ' + lower + ' = ' + c.digit + '.';
        return '3. numero: ' + lower + ' = ' + c.digit + '.';
      }
      if (role.type === 'mult') {
        if (key === 'black') return 'Musta ei muuta arvoa.';
        if (key === 'gold') return 'Kulta jakaa arvon kymmenellä.';
        if (key === 'silver') return 'Hopea jakaa arvon sadalla.';
        return c.name + ' kertoo arvon ' + fiGroup(String(Math.round(c.mult))) + '-kertaiseksi.';
      }
      if (role.type === 'tol') return c.name + ' sallii ±' + fiNum(c.tol) + ' % poikkeaman.';
      return c.name + ' = ' + c.temp + ' ppm/K.';
    }

    function calculate(count, cols) {
      var digitCount = count === 4 ? 2 : 3;
      var digits = '';
      var i;
      for (i = 0; i < digitCount; i++) digits += String(COLORS[cols[i]].digit);
      var multColor = COLORS[cols[digitCount]];
      var tolColor = COLORS[cols[digitCount + 1]];
      var value = parseInt(digits, 10) * multColor.mult;
      var tol = tolColor.tol;
      var result = {
        value: value,
        digits: digits,
        multMark: multColor.mark,
        tolText: '±' + fiNum(tol) + ' %',
        tolName: tolColor.name.toLowerCase(),
        low: value * (1 - tol / 100),
        high: value * (1 + tol / 100),
        temp: null,
        tempName: ''
      };
      if (count === 6) {
        var tempColor = COLORS[cols[5]];
        result.temp = tempColor.temp;
        result.tempName = tempColor.name.toLowerCase();
      }
      result.formula = digits + ' ' + result.multMark + ' Ω = ' + formatOhm(value);
      return result;
    }

    /* --- Arvosta värit: syötteen luku, lähin värikoodi ja vertailu --- */
    var MULT_FACTORS = { r: 1, k: 1e3, m: 1e6, g: 1e9, '': 1 };

    function parseResistance(raw) {
      if (raw === null || raw === undefined) return null;
      var s = String(raw).toLowerCase().trim();
      if (!s) return null;
      s = s.replace(/\s+/g, '').replace(/,/g, '.');
      s = s.replace(/ohmia|ohmi|ohms|ohm|[ωΩ\u2126]/g, '');
      if (!s) return null;

      var value = null;
      var rkm = s.match(/^(\d*)([rkmg])(\d*)$/);
      if (rkm && (rkm[1] || rkm[3])) {
        var whole = rkm[1] || '0';
        var valStr = rkm[3] ? whole + '.' + rkm[3] : whole;
        value = parseFloat(valStr) * MULT_FACTORS[rkm[2]];
      } else {
        var plain = s.match(/^(\d+(?:\.\d*)?)([rkmg]?)$/);
        if (!plain) return null;
        value = parseFloat(plain[1]) * MULT_FACTORS[plain[2] || ''];
      }
      if (!isFinite(value) || value <= 0) return null;
      return value;
    }

    function bandLimits(count) {
      var digitCount = count === 4 ? 2 : 3;
      return {
        min: Math.pow(10, digitCount - 1) * 0.01,
        max: (Math.pow(10, digitCount) - 1) * 1e9
      };
    }

    function findClosestResistor(target, count) {
      var lim = bandLimits(count);
      if (target < lim.min * (1 - 1e-9) || target > lim.max * (1 + 1e-9)) return null;
      var digitCount = count === 4 ? 2 : 3;
      var lo = Math.pow(10, digitCount - 1);
      var hi = Math.pow(10, digitCount) - 1;
      var best = null;
      var bestErr = Infinity;
      var d, i, v, err;
      for (d = lo; d <= hi; d++) {
        for (i = 0; i < MULT_COLORS.length; i++) {
          v = d * COLORS[MULT_COLORS[i]].mult;
          err = Math.abs(v - target) / target;
          if (err < bestErr - 1e-15) {
            bestErr = err;
            best = { value: v, digits: String(d), mult: MULT_COLORS[i] };
          }
        }
      }
      if (!best) return null;
      var cols = best.digits.split('').map(function (ch) { return DIGIT_ALL[parseInt(ch, 10)]; });
      cols.push(best.mult);
      cols.push(count === 4 ? 'gold' : 'brown');
      if (count === 6) cols.push('brown');
      return { value: best.value, cols: cols, exact: bestErr <= 1e-9 };
    }

    function formatDiffPct(bestValue, target) {
      var diff = bestValue - target;
      if (Math.abs(diff) <= target * 1e-9) return 'tasan';
      var pct = (diff / target) * 100;
      var abs = Math.abs(pct);
      if (abs < 0.005) return 'alle 0,01 %';
      return (diff > 0 ? '+' : '−') + trimZero(abs.toFixed(2)) + ' %';
    }

    function resistorSVG(count, cols, interactive) {
      var isInteractive = interactive !== false;
      var layout = LAYOUTS[count];
      var roles = BAND_ROLES[count];
      var bandRects = '';
      var hitRects = '';

      cols.forEach(function (key, idx) {
        var c = COLORS[key];
        var x = layout.centers[idx] - layout.width / 2;
        bandRects += '<rect x="' + x + '" y="40" width="' + layout.width + '" height="140" fill="' + c.hex + '"/>';
        if (isInteractive) {
          var nextKey = roles[idx].colors[(roles[idx].colors.indexOf(key) + 1) % roles[idx].colors.length];
          var hx = layout.centers[idx] - layout.hit / 2;
          var label = roles[idx].label + ': ' + c.name.toLowerCase() + '. Vaihda väriin ' + COLORS[nextKey].name.toLowerCase() + '.';
          hitRects += '<g class="res-band" role="button" tabindex="0" data-band="' + idx + '" aria-label="' + esc(label) + '">' +
            '<rect class="res-band__hit" x="' + hx + '" y="22" width="' + layout.hit + '" height="176" rx="8"/>' +
            '</g>';
        }
      });

      var svgLabel = isInteractive
        ? 'Vastuksen kuva, ' + count + ' väriraitaa. Valitse värit alta tai napsauta raidetta.'
        : 'Vastus: ' + count + ' raitaa, värit ' + colorNames(cols).join(', ') + '.';

      return '<svg class="res-svg" viewBox="0 0 720 220" xmlns="http://www.w3.org/2000/svg" role="' + (isInteractive ? 'group' : 'img') + '" aria-label="' + esc(svgLabel) + '">' +
        '<defs>' +
          '<linearGradient id="resBodyGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#efe7d8"/><stop offset=".36" stop-color="#d9ccb7"/><stop offset=".7" stop-color="#b9aa92"/><stop offset="1" stop-color="#8c7d68"/>' +
          '</linearGradient>' +
          '<linearGradient id="resShade" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".16" stop-color="#fff" stop-opacity=".1"/><stop offset=".46" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".46"/>' +
          '</linearGradient>' +
          '<linearGradient id="resEdge" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0" stop-color="#000" stop-opacity=".36"/><stop offset=".09" stop-color="#000" stop-opacity="0"/><stop offset=".91" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".36"/>' +
          '</linearGradient>' +
          '<linearGradient id="resLeadGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#9a6038"/><stop offset=".32" stop-color="#e5aa7c"/><stop offset=".62" stop-color="#c98658"/><stop offset="1" stop-color="#7a4a2b"/>' +
          '</linearGradient>' +
          '<clipPath id="resClip"><rect x="118" y="40" width="484" height="140" rx="68"/></clipPath>' +
        '</defs>' +
        '<g class="res-svg__device">' +
          '<rect x="6" y="105.5" width="122" height="9" rx="4.5" fill="url(#resLeadGrad)"/>' +
          '<rect x="592" y="105.5" width="122" height="9" rx="4.5" fill="url(#resLeadGrad)"/>' +
          '<rect x="118" y="40" width="484" height="140" rx="68" fill="url(#resBodyGrad)"/>' +
          '<g clip-path="url(#resClip)">' +
            bandRects +
            '<rect x="118" y="40" width="484" height="140" fill="url(#resShade)"/>' +
            '<rect x="118" y="40" width="484" height="140" fill="url(#resEdge)"/>' +
          '</g>' +
          '<rect x="118" y="40" width="484" height="140" rx="68" fill="none" stroke="#1c1611" stroke-opacity=".4" stroke-width="1.2"/>' +
        '</g>' +
        (isInteractive ? '<g class="res-svg__hits">' + hitRects + '</g>' : '') +
      '</svg>';
    }

    var tabs = $$('.res-tab', tool);
    var modeBtns = $$('.res-mode__btn', tool);
    var panel = $('#resPanel', tool);
    var figure = $('#resFigure', tool);
    var controls = $('#resControls', tool);
    var hintEl = $('#resHint', tool);
    var valEl = $('#resValue', tool);
    var subEl = $('#resSub', tool);
    var rangeEl = $('#resRange', tool);
    var tempRow = $('#resTempRow', tool);
    var tempEl = $('#resTemp', tool);
    var formulaEl = $('#resFormula', tool);
    var decodeResult = $('#resResult', tool);
    var encodeResult = $('#resResultEncode', tool);
    var encodeForm = $('#resEncode', tool);
    var encodeInput = $('#resInput', tool);
    var encodeError = $('#resEncodeError', tool);
    var encLabel = $('#encLabel', tool);
    var encValue = $('#encValue', tool);
    var encSub = $('#encSub', tool);
    var encColors = $('#encColors', tool);
    var encInputEl = $('#encInput', tool);
    var encDiff = $('#encDiff', tool);
    var encTempRow = $('#encTempRow', tool);
    var encTemp = $('#encTemp', tool);
    var encFormula = $('#encFormula', tool);
    var statusEl = $('#resStatus', tool);
    var current = 4;
    var calcMode = 'decode';
    var popTimer = null;

    function popValue(el) {
      el = el || valEl;
      if (reduceMotion || !el) return;
      if (valEl) valEl.classList.remove('is-pop');
      if (encValue) encValue.classList.remove('is-pop');
      void el.offsetWidth;
      el.classList.add('is-pop');
      if (popTimer) window.clearTimeout(popTimer);
      popTimer = window.setTimeout(function () {
        if (valEl) valEl.classList.remove('is-pop');
        if (encValue) encValue.classList.remove('is-pop');
      }, 340);
    }

    function buildControls(count) {
      var roles = BAND_ROLES[count];
      controls.setAttribute('data-bands', String(count));
      controls.innerHTML = roles.map(function (role, idx) {
        var options = role.colors.map(function (key) {
          return '<option value="' + key + '">' + esc(COLORS[key].name) + '</option>';
        }).join('');
        var helpId = 'resBandHelp' + idx;
        var aria = ' aria-describedby="' + helpId + '"' + (role.aria ? ' aria-label="' + esc(role.aria) + '"' : '');
        return '<div class="res-field">' +
            '<div class="res-field__top">' +
              '<label class="res-field__label" for="resBand' + idx + '">' + esc(role.label) + '</label>' +
              '<span class="res-field__val" id="resBandVal' + idx + '"></span>' +
            '</div>' +
            '<div class="res-pick">' +
              '<span class="res-pick__dot" id="resBandDot' + idx + '" aria-hidden="true"></span>' +
              '<select id="resBand' + idx + '" data-band="' + idx + '"' + aria + '>' + options + '</select>' +
              '<svg class="res-pick__chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</div>' +
            '<p class="res-field__help" id="' + helpId + '"></p>' +
          '</div>';
      }).join('');

      roles.forEach(function (role, idx) {
        var sel = $('#resBand' + idx, controls);
        sel.value = picks[count][idx];
        sel.addEventListener('change', function () {
          picks[count][idx] = sel.value;
          updateDecode();
          popValue();
        });
      });
    }

    function updateDecode() {
      var count = current;
      var cols = picks[count];
      var roles = BAND_ROLES[count];
      var calc = calculate(count, cols);

      figure.innerHTML = resistorSVG(count, cols, true);

      roles.forEach(function (role, idx) {
        var sel = $('#resBand' + idx, controls);
        var dot = $('#resBandDot' + idx, controls);
        var val = $('#resBandVal' + idx, controls);
        var help = $('#resBandHelp' + idx, controls);
        if (sel) sel.value = cols[idx];
        if (dot) dot.style.background = COLORS[cols[idx]].hex;
        if (val) val.textContent = roleValue(role, cols[idx]);
        if (help) help.textContent = roleHelp(role, cols[idx]);
      });

      valEl.textContent = formatOhm(calc.value);
      subEl.textContent = calc.tolText + ' · ' + calc.tolName;
      rangeEl.textContent = formatRange(calc.low, calc.high);
      tempRow.hidden = count !== 6;
      if (count === 6) tempEl.textContent = calc.temp + ' ppm/K · ' + calc.tempName;
      formulaEl.textContent = calc.formula;
      if (statusEl) {
        statusEl.textContent = 'Tulos: ' + formatOhm(calc.value) + ' ' + calc.tolText +
          ', sallittu vaihteluväli ' + formatRange(calc.low, calc.high) +
          (count === 6 ? ', lämpötilakerroin ' + calc.temp + ' ppm/K' : '') + '.';
      }
    }

    function updateEncode() {
      var count = current;
      var raw = encodeInput ? encodeInput.value : '';
      var trimmed = raw.trim();
      var parsed = trimmed === '' ? null : parseResistance(raw);
      var errorMsg = '';
      if (trimmed !== '' && parsed === null) {
        errorMsg = 'En tunnistanut arvoa. Kokeile esimerkiksi 4,7k, 4700 tai 220R.';
      }
      var match = null;
      if (parsed !== null && !errorMsg) {
        match = findClosestResistor(parsed, count);
        if (!match) {
          var lim = bandLimits(count);
          errorMsg = 'Arvo on ' + count + ' raidan alueen ulkopuolella (' + formatOhm(lim.min) + ' – ' + formatOhm(lim.max) + ').';
        }
      }

      encodeInput.setAttribute('aria-invalid', errorMsg ? 'true' : 'false');
      encodeError.textContent = errorMsg;
      encodeError.hidden = !errorMsg;

      if (match) {
        var cols = match.cols;
        var calc = calculate(count, cols);
        var diffText = formatDiffPct(match.value, parsed);
        figure.innerHTML = resistorSVG(count, cols, false);
        encodeResult.classList.remove('is-empty');
        if (encLabel) encLabel.textContent = diffText === 'tasan' ? 'Vastus' : 'Lähin vastus';
        encValue.textContent = formatOhm(calc.value);
        encSub.textContent = calc.tolText + ' · ' + calc.tolName;
        encColors.textContent = colorNames(cols).join(' · ');
        encInputEl.textContent = formatOhm(parsed);
        encDiff.textContent = diffText;
        encTempRow.hidden = count !== 6;
        if (count === 6) encTemp.textContent = calc.temp + ' ppm/K · ' + calc.tempName;
        encFormula.textContent = calc.formula;
        if (statusEl) {
          statusEl.textContent = 'Tulos: ' + (diffText === 'tasan' ? '' : 'lähin vastus ') + formatOhm(calc.value) + ' ' + calc.tolText +
            ', värit ' + colorNames(cols).join(', ') +
            (diffText === 'tasan' ? '.' : '. Ero pyyntöön ' + diffText + '.');
        }
      } else {
        encodeResult.classList.add('is-empty');
        if (encLabel) encLabel.textContent = 'Vastus';
        figure.innerHTML = '<p class="res-placeholder">' + (errorMsg ? 'Tarkista syöte.' : 'Kirjoita resistanssi, niin piirrän vastuksen.') + '</p>';
        encValue.textContent = '–';
        encSub.textContent = '';
        encColors.textContent = '–';
        encInputEl.textContent = '–';
        encDiff.textContent = '–';
        encTempRow.hidden = true;
        encTemp.textContent = '';
        encFormula.textContent = '–';
        if (statusEl) statusEl.textContent = '';
      }
    }

    function cycleBand(idx) {
      var count = current;
      var role = BAND_ROLES[count][idx];
      if (!role) return;
      var cols = picks[count];
      var pos = role.colors.indexOf(cols[idx]);
      cols[idx] = role.colors[(pos + 1) % role.colors.length];
      updateDecode();
      popValue();
      var again = figure.querySelector('.res-band[data-band="' + idx + '"]');
      if (again && again.focus) {
        try { again.focus({ preventScroll: true }); } catch (err) { again.focus(); }
      }
    }

    function findBand(target) {
      var el = target;
      while (el && el !== figure) {
        if (el.getAttribute && el.getAttribute('data-band') !== null && el.classList && el.classList.contains('res-band')) return el;
        el = el.parentNode;
      }
      return null;
    }

    figure.addEventListener('click', function (e) {
      var band = findBand(e.target);
      if (!band) return;
      cycleBand(parseInt(band.getAttribute('data-band'), 10));
    });

    figure.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
      var band = findBand(e.target);
      if (!band) return;
      e.preventDefault();
      cycleBand(parseInt(band.getAttribute('data-band'), 10));
    });

    function setCalcMode(mode) {
      calcMode = mode === 'encode' ? 'encode' : 'decode';
      var isEncode = calcMode === 'encode';
      modeBtns.forEach(function (btn) {
        var on = btn.getAttribute('data-mode') === calcMode;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (controls) controls.hidden = isEncode;
      if (encodeForm) encodeForm.hidden = !isEncode;
      if (decodeResult) decodeResult.hidden = isEncode;
      if (encodeResult) encodeResult.hidden = !isEncode;
      if (hintEl) {
        hintEl.textContent = isEncode
          ? 'Kirjoita resistanssi, niin laskuri valitsee värit'
          : 'Klikkaa raidetta tai valitse väri alta';
      }
      if (isEncode) {
        updateEncode();
        popValue(encValue);
      } else {
        updateDecode();
        popValue(valEl);
      }
    }

    function setBandCount(count, silent) {
      var n = parseInt(count, 10);
      if (!BAND_ROLES[n]) n = 4;
      current = n;
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-bands') === String(n);
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        if (on && panel) panel.setAttribute('aria-labelledby', tab.id);
      });
      buildControls(n);
      if (calcMode === 'encode') {
        updateEncode();
        if (!silent) popValue(encValue);
      } else {
        updateDecode();
        if (!silent) popValue(valEl);
      }
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setCalcMode(btn.getAttribute('data-mode'));
      });
    });

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        setBandCount(tab.getAttribute('data-bands'));
      });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        tabs[next].focus();
        setBandCount(tabs[next].getAttribute('data-bands'));
      });
    });

    if (encodeForm) {
      encodeForm.addEventListener('submit', function (e) {
        e.preventDefault();
        updateEncode();
        popValue(encValue);
      });
    }
    if (encodeInput) {
      encodeInput.addEventListener('input', function () {
        if (calcMode === 'encode') updateEncode();
      });
    }

    setBandCount(4, true);
  })();

  /* ======================================================================
     7. Alatunnisteen vuosi
     ====================================================================== */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
