/* El circuito de la UNIAJC: recorrido interactivo (JavaScript puro, sin dependencias). */
(() => {
  'use strict';

  const D = window.UNIAJC;
  const H = D.hitos, E = D.eras, N = H.length;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;

  const topbar = $('topbar'), stage = $('stage'), progress = $('progress');
  const layerZones = $('layerZones'), layerBg = $('layerBg'), layerWorld = $('layerWorld');
  const svg = $('circuit'), nodesOl = $('nodes'), mini = $('minimap');
  const panel = $('panel'), scrim = $('scrim'), flyer = $('flyer'), pTimer = $('pTimer'), pBody = panel.querySelector('.p-body');
  const sweepEl = $('sweep'), intro = $('intro'), finalEl = $('final'), live = $('live'), hint = $('hint');

  /* ---------- Utilidades ---------- */
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mqReduce.matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const yearOf = (f) => { const m = f.match(/\d{4}(?:[–-]\d{4})?/); return m ? m[0] : f; };
  const eraOf = (i) => E[H[i].era - 1];
  const sv = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const announce = (msg) => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 40); };
  const done = (anim) => (anim && anim.finished ? anim.finished.catch(() => {}) : Promise.resolve());

  /* ---------- Visitados (se recuerdan en este navegador) ---------- */
  const KEY = 'uniajc-visitados';
  const visited = new Set();
  try { (JSON.parse(localStorage.getItem(KEY)) || []).forEach((i) => { if (i >= 0 && i < N) visited.add(i); }); } catch (e) { /* sin almacenamiento */ }
  const saveVisited = () => { try { localStorage.setItem(KEY, JSON.stringify([...visited])); } catch (e) { /* nada */ } };

  /* ---------- Estado ---------- */
  const F_BG = 0.6;    // velocidad de la capa de fondo (títulos de época)
  const F_CARD = 0.06; // parallax local de las fotos respecto al camino
  const STEM = 20;     // largo del "cable" entre el nodo y la foto
  const S = {
    vertical: false, SW: 0, SH: 0, SA: 0, across: 0, cw: 180, ch: 200, world: 0,
    cam: 0, target: 0, vel: 0, dragging: false, anim: false, applied: NaN,
    open: -1, last: -1, busy: false, lock: false, suppressUntil: 0, swiped: 0, eraAct: -1
  };
  const geo = { nodes: [], zones: [], L: [], segLen: [], total: 0, path: null, segEls: [], mDots: [], mView: null };

  /* ---------- Íconos y marcadores para hitos sin foto ---------- */
  const ICONS = {
    libro: '<path d="M24 12c-5-4-12-5-18-4v28c6-1 13 0 18 4 5-4 12-5 18-4V8c-6-1-13 0-18 4z"/><path d="M24 12v28"/>',
    chip: '<rect x="12" y="12" width="24" height="24" rx="3"/><rect x="19" y="19" width="10" height="10" rx="1"/><path d="M18 12V5M24 12V5M30 12V5M18 43v-7M24 43v-7M30 43v-7M12 18H5M12 24H5M12 30H5M43 18h-7M43 24h-7M43 30h-7"/>',
    edificio: '<path d="M5 42h38M9 42V19l15-11 15 11v23M18 42V31h12v11M15 23h4M29 23h4M22 23h4"/>',
    medalla: '<path d="M16 4l8 13 8-13M13 4h7M28 4h7"/><circle cx="24" cy="30" r="11"/><path d="M24 24l1.8 3.7 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z"/>'
  };
  function markerSVG(i) {
    const h = H[i], e = eraOf(i), ink = e.tinta;
    return '<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc('Marcador gráfico (sin foto): ' + h.titulo) + '">' +
      '<rect width="160" height="120" fill="' + e.color + '"/>' +
      '<g fill="none" stroke="' + ink + '" stroke-opacity=".22" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M0 22h28l10 10h20M160 30h-30l-8 8h-12M0 92h20l12-12h16M160 90h-26l-10 10h-14"/>' +
      '<circle cx="58" cy="32" r="3.5"/><circle cx="110" cy="38" r="3.5"/><circle cx="48" cy="80" r="3.5"/><circle cx="110" cy="100" r="3.5"/></g>' +
      '<g transform="translate(56 24)" fill="none" stroke="' + ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[h.icono] || ICONS.chip) + '</g>' +
      '<text x="80" y="102" text-anchor="middle" fill="' + ink + '" font-family="Bricolage Grotesque, Segoe UI, sans-serif" font-weight="800" font-size="13">' + esc(yearOf(h.fecha)) + '</text></svg>';
  }

  /* ---------- Construcción de las paradas (una sola vez) ---------- */
  const label = (i) => {
    const h = H[i], e = eraOf(i);
    return h.fecha + (h.dudosa ? ' (fecha con diferencias entre fuentes)' : '') + ': ' + h.titulo +
      '. Época ' + e.id + ', ' + e.nombre + '.' + (visited.has(i) ? ' Visitado.' : '') + ' Abrir detalle.';
  };
  const nodeEls = H.map((h, i) => {
    const e = eraOf(i);
    const li = document.createElement('li');
    li.className = 'node';
    const rot = [-3.2, 2.4, -1.6, 3, -2.6, 1.4, -3.6, 2.8][i % 8];
    li.style.setProperty('--c', e.color);
    li.style.setProperty('--on', e.tinta);
    li.style.setProperty('--rot', rot + 'deg');
    li.style.setProperty('--dl', (-(i * 1.37) % 7).toFixed(2) + 's');
    const media = h.img
      ? '<img src="' + h.img + '" alt="' + esc(h.alt) + '" width="' + h.w + '" height="' + h.h + '" loading="lazy" decoding="async" draggable="false" style="object-position:' + (h.pos || '50% 50%') + '">'
      : markerSVG(i);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'card';
    btn.innerHTML = '<span class="date" aria-hidden="true">' + esc(h.fecha) + (h.dudosa ? '*' : '') + '</span>' +
      '<span class="float"><span class="pol"><span class="ph">' + media + '</span>' +
      '<span class="cap" aria-hidden="true">' + esc(h.titulo) + '</span><span class="led" aria-hidden="true"></span></span></span>';
    btn.addEventListener('click', () => onCardClick(i));
    btn.addEventListener('focus', () => ensureVisible(i));
    li.appendChild(btn);
    nodesOl.appendChild(li);
    return { li, btn, ph: btn.querySelector('.ph'), rot };
  });

  /* ---------- Barra de épocas ---------- */
  const eraIdx = E.map((e) => H.map((h, i) => (h.era === e.id ? i : -1)).filter((i) => i >= 0));
  const segBtns = E.map((e, z) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'seg-btn';
    b.style.setProperty('--c', e.color);
    b.innerHTML = '<span class="seg-nm"><b>' + esc(e.corto) + '</b><span>' + e.rango + '</span></span><span class="seg-bar"><i></i></span>';
    b.addEventListener('click', () => jumpEra(z));
    li.appendChild(b);
    $('eraBar').appendChild(li);
    return b;
  });

  /* ---------- Geometría del circuito ---------- */
  const toXY = (a, c) => (S.vertical ? [c, a] : [a, c]);
  function roundedPath(poly, r) {
    const P = poly.map((p) => toXY(p[0], p[1]));
    const f = (n) => n.toFixed(1);
    let d = 'M' + f(P[0][0]) + ' ' + f(P[0][1]);
    for (let k = 1; k < P.length - 1; k++) {
      const [x0, y0] = P[k - 1], [x1, y1] = P[k], [x2, y2] = P[k + 1];
      const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1);
      if (l1 < 0.01 || l2 < 0.01) continue;
      const rr = Math.min(r, l1 / 2, l2 / 2);
      const ax = x1 - ((x1 - x0) / l1) * rr, ay = y1 - ((y1 - y0) / l1) * rr;
      const bx = x1 + ((x2 - x1) / l2) * rr, by = y1 + ((y2 - y1) / l2) * rr;
      d += ' L' + f(ax) + ' ' + f(ay) + ' Q' + f(x1) + ' ' + f(y1) + ' ' + f(bx) + ' ' + f(by);
    }
    const Z = P[P.length - 1];
    return d + ' L' + f(Z[0]) + ' ' + f(Z[1]);
  }
  const stemEnd = (n, off) => (S.vertical
    ? [n.side === 0 ? n.c + STEM : n.c - STEM, n.a + off]
    : [n.a + off, n.side === 0 ? n.c - STEM : n.c + STEM]);

  function layout() {
    S.vertical = innerWidth < 760 || innerWidth / innerHeight < 0.85;
    document.body.classList.toggle('is-vertical', S.vertical);
    const r = stage.getBoundingClientRect();
    S.SW = r.width; S.SH = r.height;
    S.SA = S.vertical ? S.SH : S.SW;
    S.across = S.vertical ? S.SW : S.SH;

    // Tamaño de las fotos según la pantalla
    let margin = 0;
    // Pantallas horizontales muy bajas (celular acostado): fotos sin pie para que quepan
    const compact = !S.vertical && S.SH < 430;
    document.body.classList.toggle('compact', compact);
    const edge = compact ? 10 : 40; // espacio para la etiqueta de fecha
    if (S.vertical) {
      margin = clamp(S.SW * 0.07, 16, 36);
      S.cw = Math.min(250, S.SW - 2 * margin - 2 * STEM - 6);
    } else {
      S.cw = clamp(S.SH * 0.29, compact ? 84 : 112, 220);
    }
    root.style.setProperty('--cw', S.cw + 'px');
    S.ch = nodeEls[0].li.offsetHeight || S.cw;
    if (!S.vertical) {
      // Si no caben las dos filas de fotos, se reducen
      const fit = (S.SH / 2 - STEM - edge - 14) / S.ch;
      if (fit < 1) {
        S.cw = Math.max(72, S.cw * fit);
        root.style.setProperty('--cw', S.cw + 'px');
        S.ch = nodeEls[0].li.offsetHeight || S.cw;
      }
    }

    const mid = S.across / 2;
    const amp = S.vertical ? mid - margin : Math.max(14, mid - S.ch - STEM - edge);
    const spacing = S.vertical ? S.ch + 46 : Math.max(S.cw * 0.98, 150);
    const gapEra = spacing * (S.vertical ? 1.9 : 2.3);

    // Paradas (a = a lo largo del recorrido, c = a lo ancho)
    const nodes = [];
    let a = S.vertical ? Math.max(S.SA * 0.5, S.ch * 1.4) : Math.max(S.SA * 0.42, S.cw * 1.7);
    for (let i = 0; i < N; i++) {
      if (i > 0) a += H[i].era !== H[i - 1].era ? gapEra : spacing;
      const side = i % 2;
      nodes.push({ a, c: side === 0 ? mid - amp : mid + amp, side });
    }
    const startA = 64;
    const endA = nodes[N - 1].a + spacing * 1.3;
    S.world = endA + S.SA * 0.45;

    // Zonas (una por época)
    geo.zones = eraIdx.map((idx, z) => {
      const first = idx[0], last = idx[idx.length - 1];
      return {
        first, last,
        start: z === 0 ? 0 : (nodes[first - 1].a + nodes[first].a) / 2,
        end: z === E.length - 1 ? S.world : (nodes[last].a + nodes[last + 1].a) / 2
      };
    });

    // Tramos del circuito: inicio -> nodo 0 -> ... -> nodo 34 -> fin
    const chain = [{ a: startA, c: mid }].concat(nodes, [{ a: endA, c: mid }]);
    const polys = [];
    for (let k = 0; k < chain.length - 1; k++) {
      const p = chain[k], q = chain[k + 1], d = q.a - p.a;
      const poly = [[p.a, p.c]];
      if (Math.abs(q.c - p.c) > 0.5) {
        const sl = S.vertical ? d / 2 : d * 0.22; // vertical: trazo en "escalera"; horizontal: diagonal
        poly.push([p.a + sl, p.c], [q.a - sl, q.c]);
      }
      poly.push([q.a, q.c]);
      polys.push(poly);
    }
    const segD = polys.map((p) => roundedPath(p, 16));

    /* --- SVG --- */
    const W = S.vertical ? S.SW : S.world, Ht = S.vertical ? S.world : S.SH;
    svg.innerHTML = '';
    svg.setAttribute('width', W); svg.setAttribute('height', Ht);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + Ht);
    const full = segD.join(' ');
    const tmp = sv('path', { d: '' }, svg);
    geo.segLen = segD.map((d) => { tmp.setAttribute('d', d); return tmp.getTotalLength(); });
    tmp.remove();
    geo.L = [];
    let acc = 0;
    for (let k = 0; k < N; k++) { acc += geo.segLen[k]; geo.L[k] = acc; }
    geo.total = acc + geo.segLen[N];

    const gBase = sv('g', {}, svg);
    geo.path = sv('path', { d: full, class: 'base' }, gBase);
    sv('path', { d: full, class: 'base-hi' }, gBase);

    const gSeg = sv('g', {}, svg);
    geo.segEls = segD.map((d, k) => {
      const col = eraOf(Math.min(k, N - 1)).color;
      return [sv('path', { d, class: 'seg glow', stroke: col }, gSeg), sv('path', { d, class: 'seg core', stroke: col }, gSeg)];
    });

    // Resistencias en los cambios de época
    const gRes = sv('g', {}, svg);
    for (let z = 1; z < E.length; z++) {
      const k = geo.zones[z].first;
      const lm = geo.L[k] - geo.segLen[k] / 2;
      const p = geo.path.getPointAtLength(lm), p2 = geo.path.getPointAtLength(lm + 2);
      const ang = (Math.atan2(p2.y - p.y, p2.x - p.x) * 180) / Math.PI;
      const g = sv('g', { transform: 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')' }, gRes);
      sv('rect', { x: -24, y: -9, width: 48, height: 18, rx: 6, fill: '#E9DCC0', class: 'res-body' }, g);
      sv('rect', { x: -14, y: -9, width: 5, height: 18, fill: E[z - 1].color }, g);
      sv('rect', { x: -3, y: -9, width: 5, height: 18, fill: E[z].color }, g);
      sv('rect', { x: 9, y: -9, width: 4, height: 18, fill: '#B8860B' }, g);
    }

    // Terminales de inicio y fin
    const term = (a, sym, year, before) => {
      const [x, y] = toXY(a, mid);
      sv('circle', { cx: x, cy: y, r: 17, class: 'term' }, svg);
      sv('text', { x, y: y + 0.5, class: 'term-txt' }, svg).textContent = sym;
      const lx = S.vertical ? x : x, ly = S.vertical ? y + (before ? -28 : 40) : y - 28;
      sv('text', { x: lx, y: ly, class: 'term-lbl' }, svg).textContent = year;
    };
    term(startA, '+', '1895', true);
    term(endA, '−', '2026', false);

    // Cables, vías y halos de cada parada
    const gN = sv('g', {}, svg);
    nodes.forEach((n, i) => {
      const style = '--c:' + eraOf(i).color;
      const [x, y] = toXY(n.a, n.c);
      const e0 = stemEnd(n, 0);
      n.stem = sv('line', { x1: x, y1: y, x2: e0[0], y2: e0[1], class: 'stem', style }, gN);
      n.halo = sv('circle', { cx: x, cy: y, r: 16, class: 'halo', style }, gN);
      n.via = sv('circle', { cx: x, cy: y, r: 8, class: 'via', style }, gN);
      n.off = 0;
      // Posición de la foto
      if (S.vertical) { n.left = n.side === 0 ? n.c + STEM : n.c - STEM - S.cw; n.top = n.a - S.ch / 2; }
      else { n.left = n.a - S.cw / 2; n.top = n.side === 0 ? n.c - STEM - S.ch : n.c + STEM; }
      const li = nodeEls[i].li;
      li.style.left = n.left.toFixed(1) + 'px';
      li.style.top = n.top.toFixed(1) + 'px';
    });

    // Marcador viajero + cometa
    geo.comet = sv('path', { d: full, class: 'comet' }, svg);
    geo.mHalo = sv('circle', { r: 17, class: 'marker-halo', fill: E[0].color }, svg);
    geo.marker = sv('circle', { r: 8, class: 'marker', stroke: E[0].color }, svg);
    geo.nodes = nodes;

    /* --- Capas --- */
    const sizeLayer = (el) => {
      el.style.width = (S.vertical ? S.SW : S.world) + 'px';
      el.style.height = (S.vertical ? S.world : S.SH) + 'px';
    };
    [layerZones, layerWorld, nodesOl].forEach(sizeLayer);

    layerZones.innerHTML = '';
    geo.zones.forEach((z, k) => {
      const d = document.createElement('div');
      d.className = 'zone';
      d.style.setProperty('--c', E[k].color);
      if (S.vertical) Object.assign(d.style, { top: z.start + 'px', height: z.end - z.start + 'px', width: S.SW + 'px' });
      else Object.assign(d.style, { left: z.start + 'px', width: z.end - z.start + 'px', height: S.SH + 'px' });
      layerZones.appendChild(d);
    });

    // Títulos gigantes de época en la capa lenta
    layerBg.innerHTML = '';
    const f = reduced ? 1 : F_BG;
    geo.zones.forEach((z, k) => {
      const e = E[k];
      const t = document.createElement('p');
      t.className = 'era-title';
      t.style.setProperty('--c', e.color);
      t.innerHTML = esc(e.gigante) + '<small>' + e.rango + '</small>';
      const chars = Math.max.apply(null, e.gigante.split('\n').map((l) => l.length));
      const len = z.end - z.start;
      let fs = S.vertical
        ? Math.min((S.SW * 0.9) / (0.56 * chars), S.SH * 0.16)
        : Math.min(S.SH * 0.3, (len * f * 0.8) / (0.56 * chars));
      fs = Math.max(fs, 32);
      t.style.setProperty('--fs', fs.toFixed(0) + 'px');
      const pos = f * ((z.start + z.end) / 2 - S.SA / 2) + S.SA / 2;
      if (S.vertical) Object.assign(t.style, { top: pos + 'px', left: S.SW / 2 + 'px', transform: 'translate(-50%,-50%)' });
      else Object.assign(t.style, { left: pos + 'px', top: S.SH / 2 + 'px', transform: 'translate(-50%,-50%)' });
      layerBg.appendChild(t);
    });

    /* --- Minimapa (siempre horizontal: a lo largo × a lo ancho) --- */
    mini.innerHTML = '';
    const ms = sv('svg', { viewBox: '0 0 ' + S.world + ' ' + S.across, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, mini);
    geo.zones.forEach((z, k) => sv('rect', { x: z.start, y: 0, width: z.end - z.start, height: S.across, fill: E[k].color, opacity: 0.22 }, ms));
    const md = polys.map((p) => 'M' + p.map((q) => q[0].toFixed(0) + ' ' + q[1].toFixed(0)).join(' L')).join(' ');
    sv('path', { d: md, class: 'm-path', 'vector-effect': 'non-scaling-stroke' }, ms);
    geo.mDots = nodes.map((n, i) => sv('path', {
      d: 'M' + n.a.toFixed(0) + ' ' + n.c.toFixed(0) + ' h0.01', class: 'm-dot', style: '--c:' + eraOf(i).color,
      'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round'
    }, ms));
    geo.mView = sv('rect', { x: 0, y: 0, width: S.SA, height: S.across, class: 'm-view', 'vector-effect': 'non-scaling-stroke' }, ms);

    S.eraAct = -1;
    renderVisited();
  }

  /* ---------- Cámara ---------- */
  const maxCam = () => Math.max(0, S.world - S.SA);
  const clampCam = (v) => clamp(v, 0, maxCam());
  const zoneAt = (a) => { for (let z = geo.zones.length - 1; z >= 0; z--) if (a >= geo.zones[z].start) return z; return 0; };
  const alongOf = (p) => (S.vertical ? p.y : p.x);
  const tr = (v) => (S.vertical ? 'translate3d(0,' + (-v).toFixed(2) + 'px,0)' : 'translate3d(' + (-v).toFixed(2) + 'px,0,0)');

  function apply(force) {
    const cam = S.cam;
    if (!force && cam === S.applied) return;
    S.applied = cam;
    layerZones.style.transform = tr(cam);
    layerWorld.style.transform = tr(cam);
    layerBg.style.transform = tr(cam * (reduced ? 1 : F_BG));

    // Parallax local de las fotos (capa intermedia)
    const k = reduced ? 0 : F_CARD;
    for (let i = 0; i < N; i++) {
      const n = geo.nodes[i];
      const sc = n.a - cam;
      if (sc < -S.cw * 2 || sc > S.SA + S.cw * 2) continue;
      const off = (sc - S.SA / 2) * k;
      if (Math.abs(off - n.off) < 0.05 && !force) continue;
      n.off = off;
      nodeEls[i].li.style.transform = S.vertical ? 'translate3d(0,' + off.toFixed(1) + 'px,0)' : 'translate3d(' + off.toFixed(1) + 'px,0,0)';
      const e = stemEnd(n, off);
      n.stem.setAttribute('x2', e[0].toFixed(1));
      n.stem.setAttribute('y2', e[1].toFixed(1));
    }
    if (geo.mView) geo.mView.setAttribute('x', cam.toFixed(0));

    const z = zoneAt(cam + S.SA / 2);
    if (z !== S.eraAct) {
      S.eraAct = z;
      segBtns.forEach((b, j) => {
        b.classList.toggle('act', j === z);
        if (j === z) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      });
    }
  }

  function frame() {
    if (!S.dragging && !S.anim) {
      if (Math.abs(S.vel) > 0.1) {
        S.target = clampCam(S.target + S.vel);
        S.vel *= 0.93;
        if (S.target === 0 || S.target === maxCam()) S.vel = 0;
      } else S.vel = 0;
      const d = S.target - S.cam;
      S.cam = Math.abs(d) < 0.3 || reduced ? S.target : S.cam + d * 0.14;
    }
    apply(false);
    requestAnimationFrame(frame);
  }

  function animateCam(to, dur) {
    const from = S.cam;
    if (reduced || Math.abs(to - from) < 2) { S.cam = S.target = to; S.vel = 0; return Promise.resolve(); }
    return new Promise((res) => {
      S.anim = true; S.vel = 0;
      const t0 = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        S.cam = S.target = from + (to - from) * ease(k);
        if (k < 1) requestAnimationFrame(tick); else { S.anim = false; res(); }
      };
      requestAnimationFrame(tick);
    });
  }
  const cameraTo = (i) => {
    const to = clampCam(geo.nodes[i].a - S.SA / 2);
    return animateCam(to, clamp(Math.abs(to - S.cam) / 2.5, 300, 1100));
  };
  function ensureVisible(i) {
    if (S.open >= 0 || S.anim) return;
    const sc = geo.nodes[i].a - S.target;
    if (sc < S.cw * 0.7 || sc > S.SA - S.cw * 0.7) { S.vel = 0; S.target = clampCam(geo.nodes[i].a - S.SA / 2); }
  }

  /* ---------- Viaje del marcador por el circuito ---------- */
  function placeMarker(l) {
    const p = geo.path.getPointAtLength(clamp(l, 0, geo.total));
    geo.marker.setAttribute('cx', p.x.toFixed(1)); geo.marker.setAttribute('cy', p.y.toFixed(1));
    geo.mHalo.setAttribute('cx', p.x.toFixed(1)); geo.mHalo.setAttribute('cy', p.y.toFixed(1));
    return p;
  }
  function colorMarker(z) { geo.marker.setAttribute('stroke', E[z].color); geo.mHalo.setAttribute('fill', E[z].color); }

  function travel(l0, l1) {
    const z0 = zoneAt(alongOf(geo.path.getPointAtLength(l0)));
    if (reduced) {
      const p = placeMarker(l1);
      S.cam = S.target = clampCam(alongOf(p) - S.SA / 2);
      const z1 = zoneAt(alongOf(p));
      return z1 !== z0 ? sweep(z1) : Promise.resolve();
    }
    return new Promise((res) => {
      const dist = Math.abs(l1 - l0);
      const dur = clamp(dist / 1.5, 700, 2600);
      const fwd = l1 >= l0;
      const camFrom = S.cam;
      let zPrev = z0;
      const sweeps = [];
      S.anim = true; S.vel = 0;
      colorMarker(z0);
      geo.marker.classList.add('on'); geo.mHalo.classList.add('on'); geo.comet.classList.add('on');
      const t0 = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        const l = l0 + (l1 - l0) * ease(k);
        const p = placeMarker(l);
        const a = alongOf(p);
        const follow = clampCam(a - S.SA / 2);
        const blend = ease(Math.min(1, k / 0.3));
        S.cam = S.target = camFrom + (follow - camFrom) * blend;
        const tail = Math.min(170, Math.abs(l - l0));
        geo.comet.setAttribute('stroke-dasharray', tail.toFixed(1) + ' ' + (geo.total + 400).toFixed(0));
        geo.comet.setAttribute('stroke-dashoffset', (fwd ? -(l - tail) : -l).toFixed(1));
        const z = zoneAt(a);
        if (z !== zPrev) { zPrev = z; colorMarker(z); sweeps.push(sweep(z)); }
        if (k < 1) { requestAnimationFrame(tick); return; }
        S.anim = false;
        geo.comet.classList.remove('on');
        setTimeout(() => { geo.marker.classList.remove('on'); geo.mHalo.classList.remove('on'); }, 250);
        Promise.all(sweeps).then(res);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- Barrido de color al cambiar de época ---------- */
  function sweep(z, onCover) {
    const e = E[z];
    sweepEl.style.setProperty('--c', e.color);
    sweepEl.style.setProperty('--on', e.tinta);
    $('sweepN').textContent = 'Época ' + e.id;
    $('sweepT').textContent = e.gigante;
    $('sweepR').textContent = e.rango;
    announce('Época ' + e.id + ': ' + e.nombre + ', ' + e.rango);
    sweepEl.classList.add('run');
    const full = 'inset(0 0 0 0)';
    const dur = reduced ? 900 : 1300;
    const kf = reduced
      ? [{ opacity: 0, clipPath: full }, { opacity: 1, clipPath: full, offset: 0.25 }, { opacity: 1, clipPath: full, offset: 0.7 }, { opacity: 0, clipPath: full }]
      : [
        { clipPath: S.vertical ? 'inset(100% 0 0 0)' : 'inset(0 100% 0 0)' },
        { clipPath: full, offset: 0.3 },
        { clipPath: full, offset: 0.64 },
        { clipPath: S.vertical ? 'inset(0 0 100% 0)' : 'inset(0 0 0 100%)' }
      ];
    const anim = sweepEl.animate(kf, { duration: dur, easing: 'cubic-bezier(.65,0,.35,1)' });
    if (onCover) setTimeout(onCover, dur * 0.42);
    return done(anim).then(() => {
      if (!sweepEl.getAnimations || !sweepEl.getAnimations().length) sweepEl.classList.remove('run');
    });
  }

  /* ---------- Visitados: nodos, circuito, minimapa y progreso ---------- */
  function renderVisited() {
    for (let i = 0; i < N; i++) {
      const on = visited.has(i);
      nodeEls[i].li.classList.toggle('on', on);
      nodeEls[i].btn.setAttribute('aria-label', label(i));
      const n = geo.nodes[i];
      if (n) { n.via.classList.toggle('on', on); n.halo.classList.toggle('on', on); n.stem.classList.toggle('on', on); }
      if (geo.mDots[i]) geo.mDots[i].classList.toggle('on', on);
    }
    geo.segEls.forEach((pair, k) => {
      const on = k === 0 ? visited.has(0) : k === N ? visited.has(N - 1) : visited.has(k - 1) && visited.has(k);
      pair[0].classList.toggle('on', on); pair[1].classList.toggle('on', on);
    });
    E.forEach((e, z) => {
      const idx = eraIdx[z], v = idx.filter((i) => visited.has(i)).length;
      segBtns[z].style.setProperty('--p', ((v / idx.length) * 100).toFixed(1) + '%');
      segBtns[z].setAttribute('aria-label', 'Ir a la época ' + e.id + ': ' + e.nombre + ', ' + e.rango + '. Visitadas ' + v + ' de ' + idx.length + ' paradas.');
    });
  }
  function markVisited(i) { if (!visited.has(i)) { visited.add(i); saveVisited(); } renderVisited(); }

  /* ---------- Modales: inert y captura de foco ---------- */
  const introOn = () => !intro.hidden && !intro.classList.contains('out');
  function updateInert() {
    const blockMain = introOn() || !finalEl.hidden || S.open >= 0;
    [topbar, stage, progress].forEach((el) => { el.inert = blockMain; el.toggleAttribute('aria-hidden', blockMain); });
    intro.inert = !introOn();
  }
  function trapTab(e, box) {
    const f = [...box.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')].filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }

  /* ---------- Abrir / cerrar una parada (animación FLIP) ---------- */
  function cardRect(i) {
    const ne = nodeEls[i];
    const r = ne.ph.getBoundingClientRect();
    const hov = !reduced && (ne.btn.matches(':hover') || ne.btn.matches(':focus-visible'));
    const sc = hov ? 1.07 : 1;
    const w = ne.ph.offsetWidth * sc, h = ne.ph.offsetHeight * sc;
    return { left: r.left + r.width / 2 - w / 2, top: r.top + r.height / 2 - h / 2, width: w, height: h, rot: hov ? ne.rot * 0.3 : ne.rot };
  }
  function targetRect(ar, maxW) {
    const pad = 10, top = topbar.offsetHeight;
    const box = S.vertical
      ? { l: 14, t: top + 12, r: innerWidth - 14, b: innerHeight - panel.offsetHeight - 14 }
      : { l: 28, t: top + 22, r: panel.offsetLeft - 30, b: innerHeight - 24 };
    const bw = Math.max(90, box.r - box.l), bh = Math.max(90, box.b - box.t);
    let iw = Math.min(bw - 2 * pad, maxW || 980), ih = bh - 2 * pad;
    if (iw / ih > ar) iw = ih * ar; else ih = iw / ar;
    const W = iw + 2 * pad, Hh = ih + 2 * pad;
    return { left: box.l + (bw - W) / 2, top: box.t + (bh - Hh) / 2, width: W, height: Hh };
  }
  const geomKF = (r, pad, rot) => ({
    left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
    padding: pad + 'px', transform: 'rotate(' + rot + 'deg)'
  });

  function fillPanel(i) {
    const h = H[i], e = eraOf(i);
    panel.style.setProperty('--c', e.color);
    panel.style.setProperty('--on', e.tinta);
    $('pEra').textContent = 'Época ' + e.id + ' · ' + e.nombre + ' · ' + e.rango;
    $('pDate').innerHTML = esc(h.fecha) + (h.dudosa ? '<span class="ast" aria-hidden="true">*</span><span class="sr-only"> (fecha con diferencias entre fuentes)</span>' : '');
    $('pTitle').textContent = h.titulo;
    $('pText').textContent = h.texto;
    const note = $('pNote');
    note.hidden = !h.dudosa;
    if (h.dudosa) note.textContent = '* Fecha con diferencias entre fuentes. ' + (h.nota || '');
    $('pSrc').textContent = h.era === 5 ? D.fuenteTexto.reciente : D.fuenteTexto.libro;
    $('pPhoto').innerHTML = h.img
      ? esc(D.libro + ', ' + (typeof h.pagina === 'number' ? 'p. ' + h.pagina : h.pagina) + '.') + '<span class="pie">Pie de foto original: «' + esc(h.pie) + '»</span>'
      : 'Sin fotografía disponible: se muestra un marcador gráfico.';
    $('pCount').textContent = (i + 1) + ' / ' + N;
    $('pPrev').disabled = i === 0;
    $('pNext').innerHTML = (i === N - 1 ? 'Final' : 'Siguiente') + ' <span aria-hidden="true">→</span>';
    pBody.scrollTop = 0;
  }

  async function openNode(i) {
    S.busy = true;
    const h = H[i], ne = nodeEls[i];
    S.open = i; S.last = i;
    fillPanel(i);
    flyer.innerHTML = h.img ? '<img src="' + h.img + '" alt="" draggable="false" style="object-position:' + (h.pos || '50% 50%') + '">' : markerSVG(i);
    const ar = h.img ? h.w / h.h : 4 / 3;
    const first = cardRect(i);
    panel.hidden = false; scrim.hidden = false; flyer.hidden = false;
    const last = targetRect(ar, h.img ? 980 : 520);
    Object.assign(flyer.style, { left: last.left + 'px', top: last.top + 'px', width: last.width + 'px', height: last.height + 'px' });
    ne.li.classList.add('lifted');
    document.body.classList.add('is-open');
    updateInert();
    void panel.offsetWidth;
    panel.classList.add('show'); scrim.classList.add('show');
    markVisited(i);
    const anim = reduced
      ? flyer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' })
      : flyer.animate([geomKF(first, 0, first.rot), geomKF(last, 10, 0)], { duration: 580, easing: 'cubic-bezier(.2,.8,.2,1)' });
    await done(anim);
    $('pTitle').focus({ preventScroll: true });
    S.busy = false;
    tour.onOpened();
  }

  async function closeNode() {
    if (S.open < 0) return -1;
    S.busy = true;
    const i = S.open, ne = nodeEls[i];
    tour.clearTimer();
    panel.classList.remove('show'); scrim.classList.remove('show');
    const to = cardRect(i);
    const cur = flyer.getBoundingClientRect();
    const anim = reduced
      ? flyer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' })
      : flyer.animate([geomKF(cur, 10, 0), geomKF(to, 0, to.rot)], { duration: 460, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    await done(anim);
    ne.li.classList.remove('lifted');
    flyer.hidden = true;
    anim.cancel();
    flyer.innerHTML = '';
    panel.hidden = true; scrim.hidden = true;
    document.body.classList.remove('is-open');
    S.open = -1;
    updateInert();
    S.busy = false;
    return i;
  }

  /* ---------- Navegación ---------- */
  function nearest(dir) {
    const c = S.target + S.SA / 2;
    if (S.last >= 0 && Math.abs(geo.nodes[S.last].a - c) < S.SA * 0.3) {
      const j = S.last + dir;
      return j >= 0 && j < N ? j : null;
    }
    if (dir > 0) { for (let i = 0; i < N; i++) if (geo.nodes[i].a > S.target + S.cw * 0.4) return i; return null; }
    for (let i = N - 1; i >= 0; i--) if (geo.nodes[i].a < S.target + S.SA - S.cw * 0.4) return i;
    return null;
  }

  async function step(dir) {
    if (S.lock || S.busy || S.anim) return;
    S.lock = true;
    try {
      if (S.open < 0) {
        const i = nearest(dir);
        if (i === null) { if (dir > 0) showFinal(false); return; }
        await cameraTo(i);
        await openNode(i);
        return;
      }
      const i = S.open, j = i + dir;
      if (j < 0) return;
      if (j >= N) { await closeNode(); showFinal(false); return; }
      await closeNode();
      await travel(geo.L[i], geo.L[j]);
      await openNode(j);
    } finally { S.lock = false; }
  }

  async function onCardClick(i) {
    if (performance.now() < S.suppressUntil || S.lock || S.busy || S.anim) return;
    dismissHint();
    S.lock = true;
    try { await openNode(i); } finally { S.lock = false; }
  }

  async function userClose() {
    if (S.lock || S.busy || S.open < 0) return;
    tour.pause();
    S.lock = true;
    let i = -1;
    try { i = await closeNode(); } finally { S.lock = false; }
    if (i >= 0) nodeEls[i].btn.focus({ preventScroll: true });
  }

  async function jumpEra(z) {
    if (S.lock || S.busy) return;
    S.lock = true;
    try {
      if (S.open >= 0) await closeNode();
      const to = clampCam(geo.nodes[geo.zones[z].first].a - S.SA * 0.32);
      await sweep(z, () => { S.cam = S.target = to; S.vel = 0; });
      nodeEls[geo.zones[z].first].btn.focus({ preventScroll: true });
    } finally { S.lock = false; }
  }

  /* ---------- Recorrido guiado ---------- */
  const tour = {
    on: false, paused: false, timer: 0, dur: 0, remain: 0, t0: 0,
    btn: $('btnTour'), pBtn: $('pTour'),
    async start() {
      this.on = true; this.paused = false; this.sync();
      hideIntro();
      if (S.open >= 0) { this.schedule(); return; }
      if (S.lock || S.busy) return;
      // Continúa desde la última parada abierta o desde la que está en pantalla
      let i = 0;
      if (S.last >= 0 && S.last < N - 1) i = S.last;
      else if (S.cam > 5) { const n = nearest(1); i = n === null ? 0 : n; }
      S.lock = true;
      try {
        if (i === 0 && S.cam < 5) await travel(0, geo.L[0]); else await cameraTo(i);
        await openNode(i);
      } finally { S.lock = false; }
    },
    schedule() {
      clearTimeout(this.timer);
      if (!this.on || this.paused || S.open < 0) return;
      const h = H[S.open];
      this.dur = clamp(4200 + (h.titulo.length + h.texto.length) * 40, 6500, 11000);
      this.remain = this.dur; this.t0 = performance.now();
      pTimer.classList.remove('run', 'paused');
      void pTimer.offsetWidth;
      pTimer.style.setProperty('--dur', this.dur + 'ms');
      pTimer.classList.add('run');
      this.timer = setTimeout(() => this.advance(), this.dur);
    },
    advance() { if (this.on && !this.paused) step(1); },
    onOpened() { if (this.on && !this.paused) this.schedule(); },
    pause() {
      if (!this.on || this.paused) return;
      this.paused = true;
      clearTimeout(this.timer);
      this.remain = Math.max(0, this.remain - (performance.now() - this.t0));
      pTimer.classList.add('paused');
      this.sync();
    },
    resume() {
      this.paused = false; this.sync();
      if (S.open < 0) { this.start(); return; }
      if (!pTimer.classList.contains('run')) { this.schedule(); return; }
      this.t0 = performance.now();
      pTimer.classList.remove('paused');
      this.timer = setTimeout(() => this.advance(), this.remain);
    },
    stop() {
      this.on = false; this.paused = false;
      clearTimeout(this.timer);
      pTimer.classList.remove('run', 'paused');
      this.sync();
    },
    clearTimer() { clearTimeout(this.timer); pTimer.classList.remove('run', 'paused'); },
    toggle() { if (!this.on) this.start(); else if (this.paused) this.resume(); else this.pause(); },
    sync() {
      const txt = !this.on ? 'Recorrido guiado' : this.paused ? 'Reanudar recorrido' : 'Pausar recorrido';
      this.btn.setAttribute('aria-pressed', String(this.on));
      this.btn.classList.toggle('paused', this.paused);
      this.btn.setAttribute('aria-label', txt);
      $('tourLbl').textContent = !this.on ? 'Recorrido guiado' : this.paused ? 'Reanudar' : 'Pausar';
      this.pBtn.hidden = !this.on;
      this.pBtn.textContent = this.paused ? '▶ Reanudar' : '❚❚ Pausar';
      this.pBtn.setAttribute('aria-label', txt);
      document.body.classList.toggle('touring', this.on);
    }
  };

  /* ---------- Pista, inicio y final ---------- */
  let hintT = 0;
  function showHint() { hint.hidden = false; hint.classList.remove('out'); clearTimeout(hintT); hintT = setTimeout(dismissHint, 7000); }
  function dismissHint() {
    if (hint.hidden || hint.classList.contains('out')) return;
    hint.classList.add('out');
    setTimeout(() => { hint.hidden = true; }, 500);
  }
  function hideIntro() {
    if (!introOn()) return;
    intro.classList.add('out');
    setTimeout(() => { if (intro.classList.contains('out')) intro.hidden = true; }, 650);
    updateInert();
  }
  async function showIntro() {
    tour.stop();
    if (S.open >= 0) { S.lock = true; try { await closeNode(); } finally { S.lock = false; } }
    finalEl.hidden = true;
    intro.hidden = false;
    void intro.offsetWidth;
    intro.classList.remove('out');
    S.cam = S.target = 0; S.vel = 0; S.last = -1;
    updateInert();
    $('btnStart').focus({ preventScroll: true });
  }
  function showFinal(fromCredits) {
    tour.stop();
    $('fKicker').textContent = fromCredits ? 'Resumen y créditos' : 'Fin del recorrido';
    $('fLead').textContent = 'De 1895 a 2026: ' + N + ' paradas en cinco épocas. Visitaste ' + visited.size + ' de ' + N + '.';
    finalEl.hidden = false;
    finalEl.scrollTop = 0;
    updateInert();
    $('fTitle').focus({ preventScroll: true });
  }
  function hideFinal() {
    finalEl.hidden = true;
    updateInert();
    const i = S.last >= 0 ? S.last : 0;
    nodeEls[i].btn.focus({ preventScroll: true });
  }

  function buildStatic() {
    // Épocas en la portada
    $('introEras').innerHTML = E.map((e) => '<li style="--c:' + e.color + '"><i></i>' + esc(e.nombre) + ' <span>' + e.rango + '</span></li>').join('');
    // Arte de circuito en la portada
    const art = $('introArt');
    const traces = [
      'M-20 70 H300 L350 120 H700 L760 60 H1220',
      'M-20 180 H150 L210 240 V520 L160 570 H-20',
      'M1220 190 H1060 L1000 250 V540 L1050 590 H1220',
      'M-20 700 H260 L320 650 H640 L690 700 H1220',
      'M-20 760 H420 L470 730 H900 L940 760 H1220'
    ];
    const vias = [[[350, 120], [760, 60]], [[210, 240], [160, 570]], [[1000, 250], [1050, 590]], [[320, 650], [690, 700]], [[470, 730], [940, 760]]];
    traces.forEach((d, k) => {
      const p = sv('path', { d, class: 'ia', stroke: E[k].color }, art);
      p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + '');
      p.style.setProperty('--d', k * 0.18 + 's');
      vias[k].forEach((v) => {
        const c = sv('circle', { cx: v[0], cy: v[1], r: 9, class: 'ib', stroke: E[k].color }, art);
        c.style.setProperty('--d', k * 0.18 + 's');
      });
    });
    // Pantalla final
    $('fEras').innerHTML = E.map((e) => '<li style="--c:' + e.color + '"><div><h3>' + esc(e.nombre) + '<span>' + e.rango + '</span></h3><p>' + esc(e.resumen) + '</p></div></li>').join('');
    $('fNote').textContent = D.nota;
    $('fSources').innerHTML = D.fuentes.map((f) => '<li>' + esc(f) + '</li>').join('');
  }

  /* ---------- Tema claro / oscuro ---------- */
  const mqDark = matchMedia('(prefers-color-scheme: dark)');
  const theme = () => root.getAttribute('data-theme') || (mqDark.matches ? 'dark' : 'light');
  function syncTheme() {
    $('btnTheme').setAttribute('aria-label', theme() === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
  }

  /* ---------- Eventos ---------- */
  // Rueda del mouse
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (S.open >= 0 || S.anim) return;
    let d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (e.deltaMode === 1) d *= 32; else if (e.deltaMode === 2) d *= S.SA;
    S.vel = 0;
    S.target = clampCam(S.target + d * 1.1);
    dismissHint();
  }, { passive: false });

  // Arrastre con inercia (mouse, lápiz y dedo)
  let drag = null;
  stage.addEventListener('pointerdown', (e) => {
    if (S.anim || S.open >= 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = S.vertical ? e.clientY : e.clientX;
    drag = { id: e.pointerId, start: p, last: p, t: performance.now(), v: 0, moved: false };
    S.vel = 0;
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const p = S.vertical ? e.clientY : e.clientX;
    if (!drag.moved) {
      if (Math.abs(p - drag.start) < 7) return;
      drag.moved = true; S.dragging = true;
      stage.classList.add('grabbing');
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* nada */ }
      dismissHint();
      drag.last = p; drag.t = performance.now();
      return;
    }
    const now = performance.now(), d = p - drag.last, dt = Math.max(1, now - drag.t);
    S.target = clampCam(S.target - d); S.cam = S.target;
    drag.v = 0.7 * ((-d / dt) * 16) + 0.3 * drag.v;
    drag.last = p; drag.t = now;
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved) {
      S.vel = performance.now() - drag.t < 90 ? clamp(drag.v, -70, 70) : 0;
      S.suppressUntil = performance.now() + 150;
    }
    S.dragging = false;
    stage.classList.remove('grabbing');
    drag = null;
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  // El foco con Tab puede desplazar el contenedor: lo anulamos (la cámara se encarga)
  stage.addEventListener('scroll', () => { stage.scrollLeft = 0; stage.scrollTop = 0; });

  // Minimapa: clic o arrastre para mover la cámara
  let miniDown = false;
  const miniGo = (e) => {
    const r = mini.getBoundingClientRect();
    S.vel = 0;
    S.target = clampCam(((e.clientX - r.left) / r.width) * S.world - S.SA / 2);
    dismissHint();
  };
  mini.addEventListener('pointerdown', (e) => { if (S.anim || S.open >= 0) return; miniDown = true; try { mini.setPointerCapture(e.pointerId); } catch (err) { /* nada */ } miniGo(e); });
  mini.addEventListener('pointermove', (e) => { if (miniDown) miniGo(e); });
  mini.addEventListener('pointerup', () => { miniDown = false; });
  mini.addEventListener('pointercancel', () => { miniDown = false; });

  // Deslizar (swipe) con el panel abierto
  let sw = null;
  document.addEventListener('pointerdown', (e) => {
    if (S.open < 0 || e.target.closest('button')) { sw = null; return; }
    sw = { x: e.clientX, y: e.clientY, t: performance.now(), inSheet: !!e.target.closest('.panel'), top: pBody.scrollTop };
  }, true);
  document.addEventListener('pointerup', (e) => {
    if (!sw) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, s0 = sw;
    sw = null;
    if (performance.now() - s0.t > 800) return;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { S.swiped = performance.now(); userStep(dx < 0 ? 1 : -1); }
    else if (S.vertical && dy > 80 && Math.abs(dy) > Math.abs(dx) * 1.4 && (!s0.inSheet || s0.top <= 0)) { S.swiped = performance.now(); userClose(); }
  }, true);

  function userStep(dir) { dismissHint(); step(dir); }

  scrim.addEventListener('click', () => { if (performance.now() - S.swiped > 400) userClose(); });
  $('pClose').addEventListener('click', userClose);
  $('pPrev').addEventListener('click', () => userStep(-1));
  $('pNext').addEventListener('click', () => userStep(1));
  $('pTour').addEventListener('click', () => tour.toggle());

  // Teclado
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!finalEl.hidden) { e.preventDefault(); hideFinal(); }
      else if (S.open >= 0) { e.preventDefault(); userClose(); }
      return;
    }
    if (e.key === 'Tab') {
      if (S.open >= 0) trapTab(e, panel);
      else if (!finalEl.hidden) trapTab(e, finalEl);
      else if (introOn()) trapTab(e, intro);
      return;
    }
    if (introOn() || !finalEl.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    const fwd = k === 'ArrowRight' || (S.open < 0 && S.vertical && k === 'ArrowDown');
    const back = k === 'ArrowLeft' || (S.open < 0 && S.vertical && k === 'ArrowUp');
    if (fwd || back) { e.preventDefault(); userStep(fwd ? 1 : -1); }
  });

  // Botones de inicio, barra y final
  $('btnStart').addEventListener('click', async () => {
    hideIntro();
    S.cam = S.target = 0; S.vel = 0;
    if (S.lock) return;
    S.lock = true;
    try {
      await new Promise((r) => setTimeout(r, reduced ? 0 : 420));
      await travel(0, geo.L[0]);
      await openNode(0);
    } finally { S.lock = false; }
  });
  $('btnFree').addEventListener('click', () => {
    hideIntro();
    showHint();
    nodeEls[0].btn.focus({ preventScroll: true });
  });
  $('btnHome').addEventListener('click', showIntro);
  $('btnTour').addEventListener('click', () => tour.toggle());
  $('btnCredits').addEventListener('click', () => showFinal(true));
  $('btnTheme').addEventListener('click', () => {
    const t = theme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('uniajc-tema', t); } catch (err) { /* nada */ }
    syncTheme();
  });
  $('btnRestart').addEventListener('click', () => {
    visited.clear(); saveVisited(); renderVisited();
    showIntro();
  });
  $('btnKeep').addEventListener('click', hideFinal);
  if (mqDark.addEventListener) mqDark.addEventListener('change', syncTheme);

  // Cambio de tamaño u orientación
  let rz = 0;
  function relayout() {
    const center = S.cam + S.SA / 2;
    let keep = S.open >= 0 ? S.open : 0, best = Infinity;
    if (S.open < 0) geo.nodes.forEach((n, i) => { const d = Math.abs(n.a - center); if (d < best) { best = d; keep = i; } });
    const atStart = S.cam < 2;
    layout();
    S.vel = 0;
    S.cam = S.target = atStart ? 0 : clampCam(geo.nodes[keep].a - S.SA / 2);
    apply(true);
    if (S.open >= 0) {
      const h = H[S.open], r = targetRect(h.img ? h.w / h.h : 4 / 3, h.img ? 980 : 520);
      Object.assign(flyer.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    }
  }
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(relayout, 140); });
  const onReduce = (e) => { reduced = e.matches; relayout(); };
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduce); else if (mqReduce.addListener) mqReduce.addListener(onReduce);

  /* ---------- Arranque ---------- */
  buildStatic();
  syncTheme();
  tour.sync();
  layout();
  apply(true);
  updateInert();
  requestAnimationFrame(frame);
  // Las fuentes web cambian la altura de las tarjetas: recalcular al cargarlas
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();
