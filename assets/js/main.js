/* ==========================================================================
   Roope Harju — p0vdev.github.io
   Vanilla-JavaScript: navigaatio, scroll-palkki, paljastusanimaatiot,
   CornePSP-keymapin SVG-piirto, projektisuodatin, galleria/lightbox ja
   sähköpostin kopiointi. Ei riippuvuuksia.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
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
      desc: 'Pidä vasemman puolen Alt ja oikean puolen Nav pohjassa – kummassa järjestyksessä tahansa. Ylärivin numeropaikoilta löytyvät F1–F12: vasemmalta F1–F7 ja oikealta F8–F12.',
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
    var heroOrder = ['base', 'alt', 'altplus', 'nav', 'fn'];
    var heroWindow = $('#heroWindow');
    var heroLayer = 'base';
    var heroUser = false;
    var heroHover = false;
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
      if (heroUser || heroHover || doc.hidden) return;
      var idx = heroOrder.indexOf(heroLayer);
      setHeroLayer(heroOrder[(idx + 1) % heroOrder.length], true);
    };

    if (!reduceMotion && window.setInterval) {
      heroTimer = window.setInterval(advanceHero, 3800);
      if (heroWindow) {
        heroWindow.addEventListener('mouseenter', function () { heroHover = true; });
        heroWindow.addEventListener('mouseleave', function () { heroHover = false; });
        heroWindow.addEventListener('focusin', function () { heroHover = true; });
        heroWindow.addEventListener('focusout', function () { heroHover = false; });
      }
    }

    heroPills.forEach(function (p) {
      p.addEventListener('click', function () {
        heroUser = true;
        if (heroTimer) { window.clearInterval(heroTimer); heroTimer = null; }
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
     2. Header, scroll-edistymispalkki ja aktiivinen valikkokohta
     ====================================================================== */
  var header = $('#header');
  var scrollBar = $('#scrollBar');
  var navLinks = $$('.nav a[data-nav]');
  var navSections = navLinks.map(function (a) { return doc.getElementById(a.getAttribute('data-nav')); }).filter(Boolean);

  var updateScrollUI = function () {
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 14);
    if (scrollBar) {
      var max = Math.max(0, doc.documentElement.scrollHeight - window.innerHeight);
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      scrollBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }
    var probe = y + Math.max(180, window.innerHeight * 0.5);
    var active = '';
    navSections.forEach(function (sec) {
      if (sec.offsetTop <= probe) active = sec.id;
    });
    var contactSection = doc.getElementById('yhteystiedot');
    if (contactSection && contactSection.offsetTop <= probe) active = '';
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('data-nav') === active);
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

  var closeMenu = function () {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Avaa valikko');
    mobileMenu.hidden = true;
  };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      var open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      navToggle.setAttribute('aria-label', open ? 'Avaa valikko' : 'Sulje valikko');
      mobileMenu.hidden = open;
    });
    $$('a', mobileMenu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hidden) {
        closeMenu();
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ======================================================================
     4. Paljastusanimaatiot vieritettäessä
     ====================================================================== */
  var revealEls = $$('[data-reveal]');
  if (revealEls.length && !reduceMotion && 'IntersectionObserver' in window) {
    root.classList.add('reveal-ready');
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ======================================================================
     5. Projektien kategoriasuodatin
     ====================================================================== */
  var filterBtns = $$('.filter-btn');
  var projGroups = $$('.proj-group');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      projGroups.forEach(function (group) {
        var show = filter === 'all' || group.getAttribute('data-category') === filter;
        group.classList.toggle('is-hidden', !show);
        group.classList.remove('is-entering');
        if (show && !reduceMotion) {
          void group.offsetWidth;
          group.classList.add('is-entering');
        }
      });
      updateScrollUI();
    });
  });

  /* ======================================================================
     6. CornePSP-galleria & lightbox
     ====================================================================== */
  var GALLERY = [
    {
      src: 'assets/img/corne-eye.png',
      alt: 'Leikkauskuva CornePSP-näppäimistön molemmista puoliskoista: akut, nice!nano-ohjaimet, OLEDit ja PSP-tatti.',
      cap: 'Leikkauskuva paljastaa molempien puoliskojen elektroniikan: LiPo-akut, nice!nano v2:t, OLEDit ja PSP-tatin.'
    },
    {
      src: 'assets/img/corne-solid.png',
      alt: 'CornePSP v2 valmiina kokonaisuutena: kaksi puoliskoa, OLED-ikkunat ja PSP-tatti oikealla.',
      cap: 'Valmis kokonaisuus: 49 kytkintä 7×4-ortogridissä, OLED-ikkunat ja PSP-1000-tatti oikean puolen alakulmassa.'
    },
    {
      src: 'assets/img/corne-cutaway.png',
      alt: 'CornePSP-kotelo ylhäältä leikattuna: oranssit LiPo-akut ja keskituet näkyvissä.',
      cap: 'Kotelo ylhäältä leikattuna: 2000 mAh LiPo -taskut, keskituet ja ruuviton snap-fit-runko.'
    },
    {
      src: 'assets/img/corne-oled.png',
      alt: 'Lähikuva CornePSP:n 0,96 tuuman OLED-näytöstä ja kotelon muotoillusta ikkunasta.',
      cap: '0,96″ SSD1306 -OLED 22,5° kallistetussa pesässään – näkymä on suunniteltu parametrisesti.'
    },
    {
      src: 'assets/img/corne-joystick.png',
      alt: 'Oikean puolen leikkauskuva: PSP-1000-tatti (violetti), 2000 mAh LiPo -akku (oranssi), OLED ja nice!nano v2.',
      cap: 'Oikea puolisko leikattuna: PSP-1000-tatti (violetti), 2000 mAh LiPo -akku, OLED ja nice!nano v2 – sama puoli lukee tatin SAADC:llä ja lähettää liikkeen BLE:n yli.'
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

    var setCurrent = function (index) {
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
     7. Sähköpostin kopiointi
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
     8. Alatunnisteen vuosi
     ====================================================================== */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
