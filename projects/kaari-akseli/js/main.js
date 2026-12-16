/* ==========================================================================
   Kaari & Akseli — main.js
   Sisältää: navigaatio, scroll-animaatiot, hiukkastausta, projektit + modaali,
   siltasimulaattori, vaihteistosimulaattori (canvas), prosessipalkki, lomake.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const fmt = (n, min, max) => n.toLocaleString('fi-FI', { minimumFractionDigits: min, maximumFractionDigits: max });

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;
  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', (e) => { reduceMotion = e.matches; });
  }
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ======================================================================
     1. Header, scroll progress, back-to-top, timeline
     ====================================================================== */
  const header = $('#header');
  const scrollBar = $('#scrollBar');
  const toTop = $('#toTop');
  const timeline = $('#timeline');
  const steps = $$('.step');
  const navLinks = $$('.nav a[data-nav]');
  let scrollTicking = false;

  function updateTimeline() {
    if (!timeline || !steps.length) return;
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const denom = Math.max(rect.height * 0.8, vh * 0.25);
    const p = clamp((vh * 0.72 - rect.top) / denom, 0, 1);
    timeline.style.setProperty('--p', p.toFixed(3));
    const thresholds = [0.02, 0.27, 0.52, 0.77];
    steps.forEach((step, i) => step.classList.toggle('is-active', p >= thresholds[i]));
  }

  function updateScrollUI() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset || 0;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (scrollBar) scrollBar.style.transform = `scaleX(${clamp(y / max, 0, 1).toFixed(4)})`;
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    if (y < window.innerHeight * 0.45) navLinks.forEach((a) => a.classList.remove('is-active'));
    updateTimeline();
  }

  function requestScrollUI() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }
  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ======================================================================
     2. Mobile menu
     ====================================================================== */
  function initMenu() {
    const toggle = $('#navToggle');
    const menu = $('#mobileMenu');
    if (!toggle || !menu) return;

    function setOpen(open) {
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Sulje valikko' : 'Avaa valikko');
      document.body.classList.toggle('menu-open', open);
      menu.hidden = !open;
    }

    toggle.addEventListener('click', () => setOpen(menu.hidden));
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1080 && !menu.hidden) setOpen(false);
    });
  }

  /* ======================================================================
     3. Active nav link
     ====================================================================== */
  function initActiveNav() {
    if (!('IntersectionObserver' in window) || !navLinks.length) return;
    const sections = navLinks.map((a) => document.getElementById(a.dataset.nav)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === entry.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach((s) => io.observe(s));
  }

  /* ======================================================================
     4. Scroll reveal
     ====================================================================== */
  function initReveal() {
    const els = $$('[data-reveal]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || reduceMotion) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    els.forEach((el) => io.observe(el));
  }

  /* ======================================================================
     5. Animated counters
     ====================================================================== */
  function initCounters() {
    const counters = $$('.stat__num');
    if (!counters.length) return;

    function run(el) {
      const target = parseFloat(el.dataset.target || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      if (reduceMotion) {
        el.textContent = fmt(target, decimals, decimals);
        return;
      }
      const dur = 1700;
      const start = performance.now();
      function tick(now) {
        const t = clamp((now - start) / dur, 0, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = fmt(target * eased, decimals, decimals);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    counters.forEach((c) => io.observe(c));
  }

  /* ======================================================================
     6. Spotlight + tilt
     ====================================================================== */
  function initSpotlight() {
    $$('.spot').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
        el.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
      });
    });
  }

  function initTilt() {
    if (!finePointer || reduceMotion) return;
    $$('[data-tilt]').forEach((card) => {
      let rect = null;
      card.addEventListener('pointerenter', () => { rect = card.getBoundingClientRect(); });
      card.addEventListener('pointermove', (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        rect = null;
      });
    });
  }

  /* ======================================================================
     7. Hero embers (canvas)
     ====================================================================== */
  function initEmbers() {
    const canvas = $('#embers');
    const hero = $('.hero');
    if (!canvas || !hero || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    let embers = [];
    let rafId = null;
    let lastTs = 0;
    let active = false;
    let heroVisible = true;

    function makeEmber(anywhere) {
      const rightBias = Math.random() < 0.68;
      const colors = ['255,170,90', '255,138,42', '255,196,107', '111,214,243'];
      const c = colors[Math.random() < 0.72 ? Math.floor(Math.random() * 3) : 3];
      return {
        x: rightBias ? w * (0.45 + Math.random() * 0.55) : Math.random() * w,
        y: anywhere ? Math.random() * h : h + 12,
        r: 0.7 + Math.random() * 1.9,
        vx: 0.08 + Math.random() * 0.35,
        vy: -(0.12 + Math.random() * 0.42),
        a: 0.18 + Math.random() * 0.5,
        tw: 0.5 + Math.random() * 1.8,
        ph: Math.random() * Math.PI * 2,
        c
      };
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(clamp((w * h) / 30000, 16, 64));
      embers = Array.from({ length: count }, () => makeEmber(true));
    }

    function draw(ts) {
      if (!active) return;
      const dt = Math.min(48, ts - (lastTs || ts));
      lastTs = ts;
      const t = ts / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.x += e.vx * dt * 0.06;
        e.y += e.vy * dt * 0.06;
        if (e.y < -14) Object.assign(e, makeEmber(false));
        if (e.x > w + 14) e.x = -12;
        const flicker = 0.62 + 0.38 * Math.sin(t * e.tw + e.ph);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${e.c},${(e.a * flicker).toFixed(3)})`;
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (active || reduceMotion) return;
      active = true;
      lastTs = 0;
      rafId = requestAnimationFrame(draw);
    }
    function stop() {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    resize();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible && !document.hidden) start(); else stop();
      }, { threshold: 0.02 });
      io.observe(hero);
    } else {
      start();
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (heroVisible) start();
    });
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });
  }

  /* ======================================================================
     8. Hero scene parallax
     ====================================================================== */
  function initParallax() {
    const hero = $('.hero');
    const svg = $('.scene');
    if (!hero || !svg || !finePointer || reduceMotion) return;
    const layers = $$('[data-depth]', svg);
    if (!layers.length) return;

    let tx = 0, ty = 0, cx = 0, cy = 0, raf = null;

    function tick() {
      cx = lerp(cx, tx, 0.09);
      cy = lerp(cy, ty, 0.09);
      layers.forEach((layer) => {
        const d = parseFloat(layer.dataset.depth) || 0.3;
        layer.setAttribute('transform', `translate(${(-cx * 9 * d).toFixed(2)} ${(-cy * 6 * d).toFixed(2)})`);
      });
      if (Math.abs(cx - tx) > 0.002 || Math.abs(cy - ty) > 0.002) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }
    function kick() {
      if (!raf) raf = requestAnimationFrame(tick);
    }
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      kick();
    });
    hero.addEventListener('pointerleave', () => {
      tx = 0; ty = 0; kick();
    });
  }

  /* ======================================================================
     9. Projects: filter + modal
     ====================================================================== */
  const PROJECTS = {
    kansansilta: {
      index: '01',
      categoryLabel: 'Sillat',
      title: 'Kansansilta',
      location: 'Tampere',
      year: '2025',
      lead: 'Vinoköysisilta, joka kiristettiin valmiiksi 14 kuukaudessa – ja josta tuli kaupungin uusi maamerkki.',
      facts: [['Jänneväli', '240 m'], ['Kokonaispituus', '412 m'], ['Teräs', '1 850 t'], ['Valmistui', '2025']],
      body: [
        'Kansansilta on 12 kaapelin varaan ripustettu vinoköysisilta, jonka 240 metrin pääjänne ylittää kosken. Hankimme sillan kokonaisurakkana: lujuuslaskenta, työmaajohto, teräsrakenteiden valmistus ja kansirakenteet.',
        'Vaativin vaihe oli pääpylonin pystytys keskelle virtaavaa vettä. Käytimme apuna tilapäistä ponttonisiltaa ja nostimme 86 tonnin kansielementit yksi kerrallaan paikoilleen öisin, jotta veneliikenne ei keskeytynyt.'
      ],
      tags: ['Vinoköysisilta', 'Jännitysbetoni', 'Kokonaisurakka']
    },
    nosturirata: {
      index: '02',
      categoryLabel: 'Konetekniikka',
      title: 'Nosturirata 400 t',
      location: 'Hamina',
      year: '2024',
      lead: 'Raskas nosturirata, joka kestää merelliset olosuhteet ja jatkuvan käytön.',
      facts: [['Nostoluokka', '400 t'], ['Kiskoston pituus', '380 m'], ['Toleranssi', '±2 mm'], ['Valmistui', '2024']],
      body: [
        'Uudistimme satamanosturin kiskoston, vaunuston ja perustukset. Teräsrakenteet valmistettiin omalla konepajalla ja asennettiin vaiheittain sataman toiminnan estämättä.',
        'Kokonaisuus sisälsi myös ohjausjärjestelmän, kulumisen mittauksen sekä käyttöönoton ja käyttäjien koulutuksen. Meri-ilman korroosiosuojaus toteutettiin kuumasinkityksellä ja monikerrospinnoitteella.'
      ],
      tags: ['Raskas teräsrakenne', 'Koneensuunnittelu', 'Asennus']
    },
    hallinsalmi: {
      index: '03',
      categoryLabel: 'Sillat',
      title: 'Hallinsalmen kaarisilta',
      location: 'Kuopio',
      year: '2023',
      lead: 'Yhden aukon teräskaarisilta, jossa kaari ja kansi toimivat yhtenä rakenteena.',
      facts: [['Kaarijänne', '96 m'], ['Teräs', '620 t'], ['Hyötyleveys', '9,5 m'], ['Valmistui', '2023']],
      body: [
        'Hallinsalmen silta korvasi ikääntyneen lossiyhteyden. Suunnittelu tehtiin tiiviissä yhteistyössä kaupungin kanssa, ja asennus tehtiin uittamalla valmiiksi hitsatut kaarielementit paikoilleen.',
        'Kaaren muoto hiottiin tuulitunnelimallinnuksen avulla, jotta silta kestää avoimen vesialueen puuskat. Lopputulos on sekä luja että hämmästyttävän kevyt.'
      ],
      tags: ['Teräskaari', 'Uittuasennus', 'Kevyen liikenteen väylä']
    },
    levytyokeskus: {
      index: '04',
      categoryLabel: 'Konetekniikka',
      title: 'Automatisoitu levytyökeskus',
      location: 'Vantaa',
      year: '2025',
      lead: 'Automatisoitu robottisolu osaksi olemassa olevaa tuotantolinjaa – ilman pitkiä seisokkeja.',
      facts: [['Kapasiteetti', '+38 %'], ['Tahtiaika', '42 s'], ['Käyttöaste', '91 %'], ['Valmistui', '2025']],
      body: [
        'Suunnittelimme ja toteutimme robottisolun, joka syöttää levytyökeskusta ja pinottu valmiit kappaleet. Integraatio tehtiin tuotantoa pysäyttämättä viikonlopputöinä.',
        'Työntekijät koulutettiin uuteen työtapaan jo suunnitteluvaiheen aikana, ja solu otettiin tuotantoon ilman erillistä käyttöönottoviivettä. Turvallisuusarviointi tehtiin yhdessä henkilöstön kanssa.'
      ],
      tags: ['Robotiikka', 'Automaatio', 'Käyttöönotto']
    },
    sulkuportti: {
      index: '05',
      categoryLabel: 'Konetekniikka',
      title: 'Sulkuportti, Kemi',
      location: 'Kemi',
      year: '2022',
      lead: 'Raskas sulkuportti, joka seisoo vedenpaineen ja pakkasen armoilla.',
      facts: [['Portin koko', '12 × 8 m'], ['Paino', '46 t'], ['Jääkuorma', '1,2 MN'], ['Valmistui', '2022']],
      body: [
        'Uusimme voimalaitoksen kanavan sulkuportin ja sen nostokoneiston. Portin rakenne mitoitettiin jääkuormille, ja koneisto varustettiin taajuusmuuttajilla pehmeää käyttöä varten.',
        'Asennus tehtiin talvella jään päällä, ja tarkastus sukeltajien kanssa kevään sulamisvesien aikaan. Portti on toiminut siitä lähtien ilman käyttökatkoja.'
      ],
      tags: ['Vesirakenne', 'Nostokoneisto', 'Kunnossapito']
    },
    rantatie: {
      index: '06',
      categoryLabel: 'Sillat',
      title: 'Rantatien silta',
      location: 'Savonlinna',
      year: '2024',
      lead: 'Kevyt ja ajaton ylitys järven yli – puun ja teräksen liitto.',
      facts: [['Jänneväli', '68 m'], ['Leveys', '4,2 m'], ['Liimapuu', '180 m³'], ['Valmistui', '2024']],
      body: [
        'Rantatien silta suunniteltiin osaksi järvirantojen virkistysreittiä. Liimapuinen kansi ja teräksiset kaiteet muodostavat rakenteen, joka kestää 100 vuotta ja näyttää hyvältä jo ensimmäisenä päivänä.',
        'Rakenteen hiilijalanjälki pidettiin pienenä korvaamalla betoni puulla ja optimoimalla teräsosat. Silta voitti alueellisen vuoden ympäristöteko -palkinnon vuonna 2024.'
      ],
      tags: ['Liimapuu', 'Teräs', 'Kevyen liikenteen silta']
    }
  };

  function initProjects() {
    const filters = $$('.filter');
    const cards = $$('#projectGrid .project');

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        filters.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        let idx = 0;
        cards.forEach((card) => {
          const show = f === 'all' || card.dataset.category === f;
          if (show) {
            card.hidden = false;
            card.classList.remove('card-in');
            void card.offsetWidth;
            card.style.setProperty('--delay', `${idx * 70}ms`);
            card.classList.add('card-in');
            idx++;
          } else {
            card.hidden = true;
            card.classList.remove('card-in');
            card.style.transform = '';
          }
        });
      });
    });

    const modal = $('#projectModal');
    if (!modal || typeof modal.showModal !== 'function') return;
    const el = {
      cat: $('#modalCat'), index: $('#modalIndex'), meta: $('#modalMeta'), title: $('#modalTitle'),
      lead: $('#modalLead'), facts: $('#modalFacts'), body: $('#modalBody'), tags: $('#modalTags')
    };
    let lastFocus = null;

    function openProject(key) {
      const p = PROJECTS[key];
      if (!p) return;
      lastFocus = document.activeElement;
      el.cat.textContent = p.categoryLabel;
      el.index.textContent = p.index;
      el.meta.textContent = `${p.categoryLabel} · ${p.location} · ${p.year}`;
      el.title.textContent = p.title;
      el.lead.textContent = p.lead;

      el.facts.textContent = '';
      p.facts.forEach(([label, value]) => {
        const div = document.createElement('div');
        const dt = document.createElement('dt');
        dt.textContent = label;
        const dd = document.createElement('dd');
        dd.textContent = value;
        div.append(dt, dd);
        el.facts.append(div);
      });

      el.body.textContent = '';
      p.body.forEach((text) => {
        const para = document.createElement('p');
        para.textContent = text;
        el.body.append(para);
      });

      el.tags.textContent = '';
      p.tags.forEach((t) => {
        const li = document.createElement('li');
        li.textContent = t;
        el.tags.append(li);
      });

      const inner = $('.modal__inner', modal);
      if (inner) inner.scrollTop = 0;
      modal.showModal();
      document.documentElement.classList.add('modal-open');
    }

    function closeModal() {
      if (modal.open) modal.close();
    }

    // Siivous sulkemisen yhteydessä: 'toggle' toimii sekä close()-kutsulle,
    // Escape-näppäimelle että taustaa klikattaessa.
    modal.addEventListener('toggle', () => {
      if (modal.open) return;
      document.documentElement.classList.remove('modal-open');
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus({ preventScroll: true });
      }
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    const closeBtn = $('#modalClose');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-project]');
      if (btn) openProject(btn.dataset.project);
    });
  }

  /* ======================================================================
     10. Siltasimulaattori
     ====================================================================== */
  function initBridgeSim() {
    const panel = $('#panelBridge');
    const range = $('#loadRange');
    if (!panel || !range) return;

    const deck = $('#simDeck');
    const deckHi = $('#simDeckHi');
    const deckShadow = $('#simDeckShadow');
    const load = $('#simLoad');
    const loadLabel = $('#simLoadLabel');
    const loadOut = $('#loadOut');
    const stressOut = $('#stressOut');
    const meterFill = $('#meterFill');
    const simDefl = $('#simDefl');
    const simStress = $('#simStress');
    const simStatus = $('#simStatus');
    const reset = $('#bridgeReset');

    const X1 = 70, X2 = 730, Y = 238, TH = 16, CAP = 100;
    const COL_LOW = [111, 214, 242];
    const COL_MID = [255, 179, 71];
    const COL_HIGH = [255, 90, 69];
    const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], clamp(t, 0, 1))));

    function render() {
      const v = parseFloat(range.value) || 0;
      const min = parseFloat(range.min), max = parseFloat(range.max);
      range.style.setProperty('--val', `${(((v - min) / (max - min)) * 100).toFixed(1)}%`);

      const sag = v * 0.42;
      const cy = Y + 2 * sag;
      const top = `M${X1} ${Y} Q400 ${cy.toFixed(2)} ${X2} ${Y}`;
      const bottom = `L${X2} ${Y + TH} Q400 ${(cy + TH).toFixed(2)} ${X1} ${Y + TH}`;
      const d = `${top} ${bottom} Z`;
      deck.setAttribute('d', d);
      if (deckShadow) deckShadow.setAttribute('d', d);
      deckHi.setAttribute('d', `M${X1} ${Y + 1.2} Q400 ${(cy + 1.2).toFixed(2)} ${X2} ${Y + 1.2}`);

      const stress = v / CAP;
      let col = COL_LOW;
      if (stress > 0.5 && stress <= 0.85) col = mix(COL_LOW, COL_MID, (stress - 0.5) / 0.35);
      else if (stress > 0.85 && stress < 1) col = mix(COL_MID, COL_HIGH, (stress - 0.85) / 0.15);
      else if (stress >= 1) col = COL_HIGH;
      deck.style.fill = `rgb(${col[0]}, ${col[1]}, ${col[2]})`;
      deck.style.stroke = v >= CAP ? 'rgba(255,205,195,.55)' : 'rgba(230,247,255,.35)';

      load.setAttribute('transform', `translate(0 ${sag.toFixed(2)})`);
      load.style.opacity = v <= 0 ? '0' : '1';
      loadLabel.textContent = `${v} t`;

      let state, status;
      if (v <= 0) { state = 'idle'; status = 'Lepotila'; }
      else if (v < 70) { state = 'ok'; status = 'Turvallinen'; }
      else if (v < CAP) { state = 'warn'; status = 'Rasitettu'; }
      else { state = 'danger'; status = 'Ylikuorma'; }
      panel.dataset.state = state;

      const pct = Math.round((v / CAP) * 100);
      const stressText = `${pct} %`;
      loadOut.textContent = `${v} t`;
      stressOut.textContent = stressText;
      meterFill.style.width = `${Math.min(100, pct)}%`;
      simDefl.textContent = `${Math.round(sag * 3.6)} mm`;
      simStress.textContent = stressText;
      simStatus.textContent = status;
    }

    range.addEventListener('input', render);
    if (reset) {
      reset.addEventListener('click', () => {
        range.value = 40;
        render();
      });
    }
    render();
  }

  /* ======================================================================
     11. Vaihteistosimulaattori (canvas)
     ====================================================================== */
  function initGearSim() {
    const canvas = $('#gearCanvas');
    const wrap = $('#gearWrap');
    const panel = $('#panelGear');
    if (!canvas || !wrap || !panel) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const n1El = $('#gearN1');
    const n2El = $('#gearN2');
    const rpmEl = $('#gearRpm');
    const out = {
      n1: $('#gearN1Out'), n2: $('#gearN2Out'), rpm: $('#gearRpmOut'),
      ratio: $('#gearRatio'), rpmB: $('#gearOutRpm'), torque: $('#gearTorque'),
      legendA: $('#legendA'), legendB: $('#legendB')
    };

    const state = { n1: +n1El.value, n2: +n2El.value, rpm: +rpmEl.value };
    let W = 0, H = 0, dpr = 1;
    let phase = 0, rafId = null, lastTs = 0;
    let tabActive = false, inView = false, running = false;

    const THEME_A = {
      light: '#ffd08a', main: '#ff8a2a', dark: '#c2500f',
      edge: 'rgba(255,226,186,.75)', ring: 'rgba(255,236,208,.45)', mark: '#fff3df'
    };
    const THEME_B = {
      light: '#b8f0ff', main: '#4cc3e6', dark: '#1b6f92',
      edge: 'rgba(214,246,255,.7)', ring: 'rgba(224,248,255,.4)', mark: '#f0fcff'
    };

    function setSliderFill(input) {
      const min = parseFloat(input.min), max = parseFloat(input.max), val = parseFloat(input.value);
      input.style.setProperty('--val', `${(((val - min) / (max - min)) * 100).toFixed(1)}%`);
    }

    function gearShape(n, r, m) {
      const Rr = r - 1.15 * m;
      const Rt = r + 1.0 * m;
      const p = (Math.PI * 2) / n;
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const c = k * p;
        const prevEnd = c - 0.7 * p;
        const a0 = c - 0.3 * p;
        const a1 = c - 0.215 * p;
        const a2 = c + 0.215 * p;
        const a3 = c + 0.3 * p;
        if (k === 0) ctx.moveTo(Math.cos(prevEnd) * Rr, Math.sin(prevEnd) * Rr);
        ctx.arc(0, 0, Rr, prevEnd, a0);
        ctx.lineTo(Math.cos(a1) * Rt, Math.sin(a1) * Rt);
        ctx.arc(0, 0, Rt, a1, a2);
        ctx.lineTo(Math.cos(a3) * Rr, Math.sin(a3) * Rr);
      }
      ctx.closePath();

      // kevennysreiät + akselireikä (evenodd)
      const holeR = r * 0.14;
      const orbit = r * 0.56;
      const holes = n >= 22 ? 6 : 5;
      for (let i = 0; i < holes; i++) {
        const a = (i * Math.PI * 2) / holes + Math.PI / holes;
        const hx = Math.cos(a) * orbit;
        const hy = Math.sin(a) * orbit;
        ctx.moveTo(hx + holeR, hy);
        ctx.arc(hx, hy, holeR, 0, Math.PI * 2);
      }
      const axleR = Math.max(m * 1.15, r * 0.15);
      ctx.moveTo(axleR, 0);
      ctx.arc(0, 0, axleR, 0, Math.PI * 2);
      return { axleR };
    }

    function drawGear(cx, cy, n, r, m, angle, theme) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const { axleR } = gearShape(n, r, m);
      const g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, theme.light);
      g.addColorStop(0.5, theme.main);
      g.addColorStop(1, theme.dark);
      ctx.fillStyle = g;
      ctx.fill('evenodd');
      ctx.lineWidth = Math.max(1, m * 0.2);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = theme.edge;
      ctx.stroke();

      // napa
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.31, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1.6, m * 0.5);
      ctx.strokeStyle = theme.ring;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.46, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1, m * 0.2);
      ctx.strokeStyle = 'rgba(6,14,24,.35)';
      ctx.stroke();

      // ajoitusmerkki
      ctx.beginPath();
      ctx.arc(r * 0.78, 0, Math.max(1.8, m * 0.42), 0, Math.PI * 2);
      ctx.fillStyle = theme.mark;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, axleR * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = theme.mark;
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      const n1 = state.n1, n2 = state.n2;
      const padX = 22;
      const m = Math.min(6.4, (W - padX * 2) / (n1 + n2 + 2.6), (H - 20) / (n2 + 2.6));
      const rA = (m * n1) / 2;
      const rB = (m * n2) / 2;
      const totalW = m * (n1 + n2 + 2);
      const ax = (W - totalW) / 2 + rA + m;
      const ay = H / 2;
      const bx = ax + rA + rB;

      // jakoympyrät ja keskiviiva
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(170,212,244,.2)';
      ctx.beginPath();
      ctx.arc(ax, ay, rA, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx, ay, rB, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(Math.max(8, ax - rA - m * 2.4), ay);
      ctx.lineTo(Math.min(W - 8, bx + rB + m * 2.4), ay);
      ctx.stroke();
      ctx.restore();

      // keskimerkit
      ctx.strokeStyle = 'rgba(190,225,250,.35)';
      ctx.lineWidth = 1.2;
      [[ax, ay], [bx, ay]].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y);
        ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6);
        ctx.stroke();
      });

      const offsetB = Math.PI + Math.PI / n2;
      const angleA = phase;
      const angleB = offsetB - phase * (n1 / n2);

      // kontaktipisteen hehku
      const gx = ax + rA;
      ctx.save();
      const glow = ctx.createRadialGradient(gx, ay, 0, gx, ay, Math.max(16, m * 4));
      glow.addColorStop(0, 'rgba(255,240,210,.26)');
      glow.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, ay, Math.max(16, m * 4), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawGear(bx, ay, n2, rB, m, angleB, THEME_B);
      drawGear(ax, ay, n1, rA, m, angleA, THEME_A);
    }

    function resize() {
      const r = wrap.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      W = Math.round(r.width);
      H = Math.round(r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function frame(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
      lastTs = ts;
      const revPerSec = (state.rpm / 60) * 0.35; // hidastettu havainnollistamiseksi
      phase += revPerSec * Math.PI * 2 * dt;
      // Kierron taitto turvallisesti: 2π * n2 vastaa molempien rattaiden kokonaisia kierroksia
      const limit = Math.PI * 2 * state.n2;
      if (phase > limit) phase %= limit;
      draw();
      rafId = requestAnimationFrame(frame);
    }

    function shouldRun() {
      return tabActive && inView && !document.hidden && !reduceMotion;
    }

    function sync() {
      if (shouldRun()) {
        if (!running) {
          running = true;
          lastTs = performance.now();
          rafId = requestAnimationFrame(frame);
        }
      } else {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        draw();
      }
    }

    function updateUI() {
      const ratio = state.n2 / state.n1;
      const rpmB = state.rpm / ratio;
      out.n1.textContent = String(state.n1);
      out.n2.textContent = String(state.n2);
      out.rpm.textContent = `${state.rpm} rpm`;
      out.ratio.textContent = `1 : ${fmt(ratio, 2, 2)}`;
      out.rpmB.textContent = `${fmt(rpmB, 1, 1)} rpm`;
      out.torque.textContent = `× ${fmt(ratio, 2, 2)}`;
      if (out.legendA) out.legendA.textContent = String(state.n1);
      if (out.legendB) out.legendB.textContent = String(state.n2);
      [n1El, n2El, rpmEl].forEach(setSliderFill);
    }

    function onInput() {
      state.n1 = +n1El.value;
      state.n2 = +n2El.value;
      state.rpm = +rpmEl.value;
      updateUI();
      if (!running) draw();
    }
    [n1El, n2El, rpmEl].forEach((input) => input.addEventListener('input', onInput));

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => { resize(); });
      ro.observe(wrap);
    } else {
      window.addEventListener('resize', resize);
    }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        sync();
      }, { threshold: 0.05 });
      io.observe(panel);
    } else {
      inView = true;
    }
    document.addEventListener('visibilitychange', sync);

    updateUI();
    resize();

    return {
      setActive(v) {
        tabActive = v;
        if (v) resize();
        sync();
      }
    };
  }

  /* ======================================================================
     12. Lab: välilehdet
     ====================================================================== */
  function initLab() {
    const tabs = $$('.lab__tab');
    if (!tabs.length) return;
    const gear = initGearSim();
    initBridgeSim();

    function selectTab(index, moveFocus) {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) {
          panel.hidden = !selected;
          panel.classList.toggle('is-active', selected);
        }
      });
      if (moveFocus) tabs[index].focus();
      if (gear) gear.setActive(index === 1);
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => selectTab(i, false));
      tab.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          selectTab(next, true);
        }
      });
    });

    if (gear) gear.setActive(false);
  }

  /* ======================================================================
     13. Contact form (demo: ei lähetä dataa palvelimelle)
     ====================================================================== */
  function initForm() {
    const form = $('#contactForm');
    if (!form) return;
    const wrap = $('#contactFormWrap');
    const success = $('#contactSuccess');
    const successName = $('#successName');
    const again = $('#contactAgain');
    const submitBtn = $('#formSubmit');
    const submitText = $('.form__submit-text', submitBtn);

    const fields = {
      name: {
        el: $('#fName'), err: $('#fNameErr'),
        validate: (v) => (v.trim().length >= 2 ? '' : 'Kerro nimesi (vähintään 2 merkkiä).')
      },
      email: {
        el: $('#fEmail'), err: $('#fEmailErr'),
        validate: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Tarkista sähköpostiosoite.')
      },
      message: {
        el: $('#fMessage'), err: $('#fMessageErr'),
        validate: (v) => (v.trim().length >= 10 ? '' : 'Kirjoita viestiin vähintään 10 merkkiä.')
      }
    };

    function setError(field, msg) {
      const wrapEl = field.el.closest('.field');
      if (wrapEl) wrapEl.classList.toggle('is-invalid', Boolean(msg));
      field.el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      field.err.textContent = msg;
    }

    Object.values(fields).forEach((field) => {
      field.el.addEventListener('input', () => {
        const wrapEl = field.el.closest('.field');
        if (wrapEl && wrapEl.classList.contains('is-invalid')) {
          setError(field, field.validate(field.el.value));
        }
      });
      field.el.addEventListener('blur', () => {
        if (field.el.value.trim() !== '') setError(field, field.validate(field.el.value));
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      Object.values(fields).forEach((field) => {
        const msg = field.validate(field.el.value);
        setError(field, msg);
        if (msg && !firstInvalid) firstInvalid = field.el;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      // Demo: simuloidaan lähetys (ei palvelinpyyntöä)
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      const oldText = submitText.textContent;
      submitText.textContent = 'Lähetetään…';
      window.setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
        submitText.textContent = oldText;
        successName.textContent = fields.name.el.value.trim().split(/\s+/)[0] || 'ystävä';
        if (wrap) wrap.hidden = true;
        if (success) {
          success.hidden = false;
          success.setAttribute('tabindex', '-1');
          success.focus({ preventScroll: true });
        }
      }, 900);
    });

    if (again) {
      again.addEventListener('click', () => {
        form.reset();
        Object.values(fields).forEach((field) => setError(field, ''));
        if (success) success.hidden = true;
        if (wrap) wrap.hidden = false;
        fields.name.el.focus();
      });
    }
  }

  /* ======================================================================
     14. Init
     ====================================================================== */
  function init() {
    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initMenu();
    initActiveNav();
    initReveal();
    initCounters();
    initSpotlight();
    initTilt();
    initEmbers();
    initParallax();
    initProjects();
    initLab();
    initForm();
    updateScrollUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
