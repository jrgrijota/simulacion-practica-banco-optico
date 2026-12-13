/*
 * Material del banco óptico en vista de tres cuartos.
 * Proyección única para toda la escena: cámara delante y a la derecha del banco,
 * un poco por encima. Se ven las caras de delante (+z), de la derecha (+x) y de arriba (+y).
 *   sx = X0 + S·(c·x − s·z)      sy = Y0 − S·(y − e·z)
 * x: a lo largo del banco (mm, 0 = cero de la regla); y: altura sobre la encimera (mm);
 * z: hacia el que mira (mm, 0 = eje del banco). Luz arriba a la izquierda.
 * Las piezas que se mueven se dibujan en x = 0 y se trasladan S·c·x píxeles.
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', FAM = 'system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif', TINTA = '#14202b', nclip = 0;
  var K = window.KIT = { W: 946, H: 692 };
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, a) { var t = el('text', Object.assign({ x: x, y: y, 'font-family': FAM, fill: TINTA }, a || {}), p); t.textContent = s; return t; }
  function g(p, a) { return el('g', a || {}, p); }
  K.el = el; K.txt = txt; K.g = g;
  K.vaciar = function (n) { while (n.firstChild) n.removeChild(n.firstChild); };

  K.lupa = function (p, o) {
    var R = o.r || 118, L = g(p, { transform: 'translate(' + o.x + ',' + o.y + ')' }), id = 'kcl' + (++nclip);
    el('clipPath', { id: id }, L).appendChild(el('circle', { cx: 0, cy: 0, r: R }));
    el('circle', { cx: 0, cy: 0, r: R + 9, fill: 'url(#kBisel)', stroke: '#55616b', 'stroke-width': .8, filter: 'url(#kLupa)' }, L);
    el('circle', { cx: 0, cy: 0, r: R + 5.5, fill: 'none', stroke: '#fff', 'stroke-width': 1, opacity: .7 }, L);
    var c = g(L, { 'clip-path': 'url(#' + id + ')' });
    el('rect', { x: -R, y: -R, width: 2 * R, height: 2 * R, fill: o.fondo || '#e9eef2' }, c);
    if (o.contenido) o.contenido(c, R);
    if (o.reticula === 'h') {
      el('line', { x1: -R, y1: 0, x2: R, y2: 0, stroke: TINTA, 'stroke-width': 1, opacity: .45, 'stroke-dasharray': '3 5' }, c);
      el('path', { d: 'M' + R + ' 0 l-30 0 M' + (R - 34) + ' 0 l10 -5.5 l0 11 z', stroke: TINTA, 'stroke-width': 2.2, fill: TINTA }, c);
    } else if (o.reticula === 'v') {
      el('line', { x1: 0, y1: -R, x2: 0, y2: R, stroke: TINTA, 'stroke-width': 1, opacity: .45, 'stroke-dasharray': '3 5' }, c);
      el('path', { d: 'M0 ' + (-R) + ' l0 30 M0 ' + (-R + 34) + ' l-5.5 -10 l11 0 z', stroke: TINTA, 'stroke-width': 2.2, fill: TINTA }, c);
    }
    el('circle', { cx: 0, cy: 0, r: R, fill: 'url(#kCristal)' }, L);
    el('circle', { cx: 0, cy: 0, r: R + .6, fill: 'none', stroke: '#3a4650', 'stroke-width': 1.8 }, L);
    el('path', { d: 'M' + (-R * .78) + ' ' + (-R * .5) + ' A' + (R - 9) + ' ' + (R - 9) + ' 0 0 1 ' + (-R * .2) + ' ' + (-R + 12), fill: 'none', stroke: '#fff', 'stroke-width': 3.5, opacity: .8, 'stroke-linecap': 'round' }, L);
    el('path', { d: 'M' + (R * .62) + ' ' + (R * .68) + ' A' + (R - 9) + ' ' + (R - 9) + ' 0 0 1 ' + (R * .36) + ' ' + (R * .85), fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: .5, 'stroke-linecap': 'round' }, L);
    txt(L, 0, -R - 18, o.titulo || i18n.t('VISTA AMPLIADA ×5'), { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, 'letter-spacing': 1.5 });
    return L;
  };

  var O = window.OPT = {};
  var S = O.S = 1.42, c = O.c = Math.cos(25 * Math.PI / 180), s = O.s = Math.sin(25 * Math.PI / 180), e = O.e = .2;
  var X0 = O.X0 = 45, Y0 = O.Y0 = 572;
  var EJE = O.EJE = 180;               // altura del eje óptico sobre la encimera (mm)
  var RT = O.RT = 56;                  // cara de arriba del perfil (mm)
  function P(x, y, z) { z = z || 0; return [X0 + S * (c * x - s * z), Y0 - S * (y - e * z)]; }
  O.P = P;
  function f(n) { return Math.round(n * 10) / 10; }
  function d(pts, cerrar) { return 'M' + pts.map(function (q) { return f(q[0]) + ' ' + f(q[1]); }).join(' L') + (cerrar === false ? '' : ' Z'); }
  function poly(p, pts, a) { return el('path', Object.assign({ d: d(pts) }, a || {}), p); }
  O.d = d; O.poly = poly;
  function hull(pts) {
    pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [], i;
    for (i = 0; i < pts.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
    for (i = pts.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
    up.pop(); lo.pop(); return lo.concat(up);
  }
  // círculo en un plano: 'x' (perpendicular al banco), 'y' (horizontal), 'z' (de frente)
  function circ(plano, cx, cy, cz, R, n) {
    n = n || 48; var out = [];
    for (var i = 0; i < n; i++) {
      var a = i / n * 2 * Math.PI, u = R * Math.cos(a), v = R * Math.sin(a);
      out.push(plano === 'x' ? P(cx, cy + v, cz + u) : plano === 'y' ? P(cx + u, cy, cz + v) : P(cx + u, cy + v, cz));
    }
    return out;
  }
  O.circ = circ;

  // ───────── degradados y texturas ─────────
  O.defs = function (svg) {
    var D = svg.querySelector('defs') || el('defs', {}, svg);
    function grad(id, horiz, stops) {
      var gr = el('linearGradient', horiz ? { id: id, x1: 0, y1: 0, x2: 1, y2: 0 } : { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, D);
      stops.forEach(function (q) { el('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, gr); });
    }
    function rad(id, a, stops) { var gr = el('radialGradient', Object.assign({ id: id }, a), D); stops.forEach(function (q) { el('stop', { offset: q[0], 'stop-color': q[1], 'stop-opacity': q[2] == null ? 1 : q[2] }, gr); }); }
    // aluminio anodizado plata
    grad('aFrente', false, [[0, '#e9edf0'], [.08, '#d3d9de'], [.5, '#bfc6cc'], [.92, '#a2abb3'], [1, '#7d8790']]);
    grad('aTapa', false, [[0, '#c3cad0'], [.5, '#e4e8eb'], [1, '#f6f8f9']]);
    grad('aLado', true, [[0, '#9aa3ab'], [1, '#7b858e']]);
    // anodizado negro satinado
    grad('nFrente', false, [[0, '#4c545b'], [.1, '#30363c'], [.6, '#22272c'], [1, '#14181b']]);
    grad('nTapa', false, [[0, '#3a4148'], [1, '#596169']]);
    grad('nLado', true, [[0, '#16191c'], [1, '#0d0f11']]);
    grad('nCil', true, [[0, '#0f1215'], [.22, '#3a4249'], [.36, '#5a636b'], [.5, '#2b3137'], [.85, '#15191c'], [1, '#0b0d0f']]);
    grad('nCilV', false, [[0, '#5a636b'], [.18, '#3a4249'], [.5, '#1d2226'], [.85, '#0f1215'], [1, '#2a3036']]);
    // pintura martelé gris de la lámpara
    grad('mFrente', false, [[0, '#7d868d'], [.06, '#69727a'], [.5, '#566068'], [1, '#3b434a']]);
    grad('mTapa', false, [[0, '#59636b'], [1, '#8b949b']]);
    grad('mLado', true, [[0, '#3f474e'], [1, '#30373d']]);
    // cromo de varillas
    grad('cVar', true, [[0, '#5c6872'], [.1, '#aab4bc'], [.24, '#f3f6f8'], [.32, '#ffffff'], [.44, '#bcc6ce'], [.6, '#79858f'], [.78, '#b5bec6'], [.9, '#e3e8ec'], [1, '#6f7b85']]);
    grad('cVarH', false, [[0, '#6f7b85'], [.15, '#e9eef1'], [.3, '#ffffff'], [.5, '#a7b1ba'], [.75, '#6c7882'], [1, '#c8d0d6']]);
    // cinta métrica de vinilo
    grad('cinta', false, [[0, '#fbf8ec'], [.15, '#f6f2e2'], [1, '#e6e0cb']]);
    // haya
    grad('haya', false, [[0, '#e2bd8f'], [1, '#c99a69']]);
    grad('hayaTapa', false, [[0, '#d7b085'], [1, '#ecc99f']]);
    grad('hayaLado', true, [[0, '#b98a5b'], [1, '#a87b4f']]);
    // vidrio óptico
    rad('vidrioCara', { cx: .38, cy: .3, r: .8 }, [[0, '#ffffff', .55], [.35, '#e6f3f1', .22], [.75, '#9fc5c0', .28], [1, '#3f6f6a', .6]]);
    grad('vidrioCanto', true, [[0, '#2b5652', .9], [.5, '#8fbab4', .6], [1, '#2b5652', .9]]);
    // pantalla traslúcida
    grad('pantCara', true, [[0, '#f4f5f2'], [1, '#e2e5e3']]);
    // encimera de resina
    grad('encTapa', false, [[0, '#b9c3cb'], [.25, '#cfd7dd'], [1, '#e3e8ec']]);
    // brillos de luz
    rad('oBrillo', { cx: .5, cy: .5, r: .5 }, [[0, '#fffbe9', 1], [.35, '#ffe9b0', .55], [1, '#ffd27a', 0]]);
    // filtros: cepillado, martelé, grano de madera, desenfoques
    D.insertAdjacentHTML('beforeend',
      '<linearGradient id="kBisel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#c3ccd3"/><stop offset=".5" stop-color="#eef1f3"/><stop offset=".75" stop-color="#8f9ba5"/><stop offset="1" stop-color="#5f6b75"/></linearGradient>' +
      '<radialGradient id="kCristal" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#14202b" stop-opacity="0"/><stop offset="1" stop-color="#14202b" stop-opacity=".2"/></radialGradient>' +
      '<filter id="kLupa" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="9" flood-color="#1b2f40" flood-opacity=".3"/></filter>' +
      '<filter id="tCepillado" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 -.18"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="tMartele" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="2" seed="8"/><feDiffuseLighting surfaceScale="1.6" lighting-color="#fff"><feDistantLight azimuth="225" elevation="48"/></feDiffuseLighting><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -.35 0 0 0 .38"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="tGrano" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.32" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .27  0 0 0 0 .12  0 0 0 .9 -.32"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="tGranoV" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.32 0.012" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .27  0 0 0 0 .12  0 0 0 .9 -.32"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="tSatin" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .25 -.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
      '<filter id="oBlur1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>' +
      '<filter id="oBlur3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<filter id="oBlur8" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="8"/></filter>' +
      '<filter id="oSombra" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="oAO" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="2"/></filter>' +
      '<pattern id="moleteado" width="2.4" height="10" patternUnits="userSpaceOnUse"><rect width="2.4" height="10" fill="#1b1f23"/><rect width="1" height="10" fill="#6e777f"/></pattern>' +
      '<pattern id="moleteadoAlu" width="2.4" height="10" patternUnits="userSpaceOnUse"><rect width="2.4" height="10" fill="#8f99a2"/><rect width="1" height="10" fill="#eef1f3"/></pattern>');
  };

  // capa de textura recortada a una forma
  function textura(p, pts, filtro, op) {
    var id = 'tx' + Math.random().toString(36).slice(2, 8), bb = bbox(pts);
    el('clipPath', { id: id }, p).appendChild(el('path', { d: d(pts) }));
    el('rect', { x: bb[0], y: bb[1], width: bb[2] - bb[0], height: bb[3] - bb[1], fill: '#fff', filter: 'url(#' + filtro + ')', 'clip-path': 'url(#' + id + ')', opacity: op == null ? 1 : op }, p);
  }
  function bbox(pts) { var a = [1e9, 1e9, -1e9, -1e9]; pts.forEach(function (q) { a[0] = Math.min(a[0], q[0]); a[1] = Math.min(a[1], q[1]); a[2] = Math.max(a[2], q[0]); a[3] = Math.max(a[3], q[1]); }); return a; }
  O.textura = textura;

  // caja: devuelve las caras proyectadas
  function caja(p, b, o) {
    var F = [P(b.x0, b.y0, b.z1), P(b.x1, b.y0, b.z1), P(b.x1, b.y1, b.z1), P(b.x0, b.y1, b.z1)];
    var R = [P(b.x1, b.y0, b.z1), P(b.x1, b.y0, b.z0), P(b.x1, b.y1, b.z0), P(b.x1, b.y1, b.z1)];
    var T = [P(b.x0, b.y1, b.z1), P(b.x1, b.y1, b.z1), P(b.x1, b.y1, b.z0), P(b.x0, b.y1, b.z0)];
    var st = { stroke: o.borde || 'none', 'stroke-width': .5, 'stroke-linejoin': 'round' };
    if (o.lado !== false) poly(p, R, Object.assign({ fill: o.lado }, st));
    if (o.tapa !== false) poly(p, T, Object.assign({ fill: o.tapa }, st));
    poly(p, F, Object.assign({ fill: o.frente }, st));
    if (o.tex) { textura(p, F, o.tex, o.texOp); if (o.tapa !== false) textura(p, T, o.tex, o.texOp); }
    // aristas con luz (bisel)
    if (o.bisel !== false) {
      el('path', { d: d([F[3], F[2]], false), stroke: o.luz || '#ffffff', 'stroke-width': 1, opacity: .7, fill: 'none' }, p);
      el('path', { d: d([F[2], R[2]], false), stroke: o.luz || '#ffffff', 'stroke-width': .8, opacity: .4, fill: 'none' }, p);
      el('path', { d: d([F[1], F[2]], false), stroke: '#000', 'stroke-width': .7, opacity: .25, fill: 'none' }, p);
    }
    return { F: F, R: R, T: T };
  }
  O.caja = caja;

  // cilindro vertical (eje y)
  function cilY(p, x, z, r, y0, y1, o) {
    o = o || {};
    var a = P(x, y0, z), b = P(x, y1, z), w = r * S;   // el ancho aparente de un cilindro vertical no cambia con el giro
    var tapa = circ('y', x, y1, z, r, 32), base = circ('y', x, y0, z, r, 32);
    var cuerpo = hull(tapa.concat(base));
    poly(p, cuerpo, { fill: o.fill || 'url(#cVar)' });
    if (o.tapaFill !== false) poly(p, tapa, { fill: o.tapaFill || '#dfe5e9', stroke: o.tapaBorde || 'none', 'stroke-width': .4 });
    return { cuerpo: cuerpo, tapa: tapa };
  }
  O.cilY = cilY;
  // cilindro a lo largo del banco (eje x): se ve la tapa de la derecha
  function cilX(p, x0, x1, y, z, r, o) {
    o = o || {};
    var A = circ('x', x0, y, z, r, 40), B = circ('x', x1, y, z, r, 40);
    poly(p, hull(A.concat(B)), { fill: o.fill || 'url(#nCilV)' });
    if (o.tapaFill !== false) poly(p, B, { fill: o.tapaFill || '#30363c', stroke: o.tapaBorde || 'none', 'stroke-width': .5 });
    return { A: A, B: B };
  }
  O.cilX = cilX;
  // cilindro de frente (eje z): pomos y tornillos que miran al que mira
  function cilZ(p, x, y, z0, z1, r, o) {
    o = o || {};
    var A = circ('z', x, y, z0, r, 32), B = circ('z', x, y, z1, r, 32);
    poly(p, hull(A.concat(B)), { fill: o.fill || 'url(#nCilV)' });
    poly(p, B, { fill: o.tapaFill || '#2a3036', stroke: o.tapaBorde || 'none', 'stroke-width': .5 });
    return { A: A, B: B };
  }
  O.cilZ = cilZ;

  function sombraSuelo(p, x0, x1, z0, z1, op) {
    var pts = [P(x0 + 4, 0, z1 + 4), P(x1 + 10, 0, z1 + 4), P(x1 + 16, 0, z0 - 10), P(x0 + 10, 0, z0 - 10)];
    poly(p, pts, { fill: '#18232d', opacity: op == null ? .28 : op, filter: 'url(#oSombra)' });
    poly(p, [P(x0, 0, z1), P(x1, 0, z1), P(x1, 0, z0), P(x0, 0, z0)], { fill: '#10171d', opacity: (op == null ? .28 : op) * 1.2, filter: 'url(#oAO)' });
  }
  O.sombraSuelo = sombraSuelo;

  // ───────── Encimera vista desde arriba (pinta sobre el fondo de la biblioteca) ─────────
  O.encimera = function (p) {
    var gg = g(p), zPared = -230, zCanto = 112;
    var a = P(-200, 0, zPared)[1], b = P(0, 0, zCanto)[1];
    el('rect', { x: 0, y: a, width: 946, height: b - a, fill: 'url(#encTapa)' }, gg);
    el('rect', { x: 0, y: a, width: 946, height: 5, fill: '#1d2a35', opacity: .14, filter: 'url(#oAO)' }, gg);
    el('line', { x1: 0, y1: a, x2: 946, y2: a, stroke: '#9aa6b0', 'stroke-width': 1 }, gg);
    // reflejo suave de la ventana en la resina
    el('rect', { x: 120, y: a + 8, width: 520, height: (b - a) * .55, fill: '#fff', opacity: .16, filter: 'url(#oBlur8)' }, gg);
    el('rect', { x: 0, y: b, width: 946, height: 3, fill: '#ffffff', opacity: .85 }, gg);
    el('rect', { x: 0, y: b + 3, width: 946, height: 15, fill: '#a9b4bd' }, gg);
    el('rect', { x: 0, y: b + 3, width: 946, height: 15, fill: '#fff', opacity: .25, filter: 'url(#tCepillado)' }, gg);
    el('rect', { x: 0, y: b + 18, width: 946, height: 6, fill: '#1d2a35', opacity: .16 }, gg);
    return { yPared: a, yCanto: b };
  };

  // ───────── Banco: perfil de aluminio con cinta métrica ─────────
  O.banco = function (p) {
    var gg = g(p), xa = -30, xb = 1100;
    // pie de fundición (izquierda) y travesaño
    sombraSuelo(gg, -55, 30, -62, 62, .35);
    sombraSuelo(gg, xa, xb, -30, 30, .22);
    var pie = { x0: -48, x1: 22, y0: 7, y1: 22, z0: -62, z1: 62 };
    caja(gg, pie, { frente: 'url(#mFrente)', tapa: 'url(#mTapa)', lado: 'url(#mLado)', tex: 'tMartele', texOp: .9 });
    [-50, 50].forEach(function (z) {   // patas regulables con tope de goma
      cilY(gg, -13, z, 7, 0, 3, { fill: '#111', tapaFill: '#222' });
      cilY(gg, -13, z, 3, 3, 7, { fill: 'url(#cVar)', tapaFill: false });
      cilY(gg, -13, z, 9, 8, 12, { fill: 'url(#moleteado)', tapaFill: false });
    });
    // perfil extruido
    var pf = { x0: xa, x1: xb, y0: 20, y1: RT, z0: -30, z1: 30 };
    var C = caja(gg, pf, { frente: 'url(#aFrente)', tapa: 'url(#aTapa)', lado: 'url(#aLado)', tex: 'tCepillado', texOp: .55, luz: '#ffffff' });
    // ranura en T de la tapa (guía de los jinetes) y ranura del frente
    [[-4, .9, '#4d5760'], [4, .9, '#eef1f3']].forEach(function (q) { el('path', { d: d([P(xa, RT, q[0]), P(xb, RT, q[0])], false), stroke: q[2], 'stroke-width': q[1], fill: 'none' }, gg); });
    poly(gg, [P(xa, RT, 3.5), P(xb, RT, 3.5), P(xb, RT, -3.5), P(xa, RT, -3.5)], { fill: '#59636c', opacity: .55 });
    el('path', { d: d([P(xa, 25, 30), P(xb, 25, 30)], false), stroke: '#59626a', 'stroke-width': 1.6, fill: 'none' }, gg);
    el('path', { d: d([P(xa, 24, 30), P(xb, 24, 30)], false), stroke: '#f0f3f5', 'stroke-width': .6, fill: 'none', opacity: .8 }, gg);
    // tapa de plástico del extremo izquierdo (de canto) con sus tornillos
    poly(gg, [P(xa - 4, 19, 31), P(xa, 19, 31), P(xa, RT + 1, 31), P(xa - 4, RT + 1, 31)], { fill: '#1a1e22' });
    poly(gg, [P(xa - 4, RT + 1, 31), P(xa, RT + 1, 31), P(xa, RT + 1, -31), P(xa - 4, RT + 1, -31)], { fill: '#3a4147' });
    // cinta métrica pegada al frente
    var y0 = 29, y1 = 50;
    var cinta = [P(-8, y0, 30.3), P(xb, y0, 30.3), P(xb, y1, 30.3), P(-8, y1, 30.3)];
    poly(gg, cinta, { fill: 'url(#cinta)' });
    el('path', { d: d([P(-8, y1, 30.3), P(xb, y1, 30.3)], false), stroke: '#fff', 'stroke-width': .8, fill: 'none', opacity: .9 }, gg);
    el('path', { d: d([P(-8, y0, 30.3), P(xb, y0, 30.3)], false), stroke: '#9c967f', 'stroke-width': .6, fill: 'none' }, gg);
    var tk = g(gg);
    for (var mm = 0; mm <= 1000; mm++) {
      var L = mm % 100 === 0 ? 12 : mm % 10 === 0 ? 8.5 : mm % 5 === 0 ? 5.5 : 3.4;
      var q1 = P(mm, y1 - .6, 30.3), q2 = P(mm, y1 - .6 - L, 30.3);
      if (q1[0] > 950) break;
      el('line', { x1: f(q1[0]), y1: f(q1[1]), x2: f(q2[0]), y2: f(q2[1]), stroke: mm % 100 === 0 ? '#b3141a' : '#161a1d', 'stroke-width': mm % 10 === 0 ? .7 : .42 }, tk);
      if (mm % 10 === 0) {
        var big = mm % 100 === 0, q = P(mm + (big ? 0 : 0), y0 + 1.6, 30.3);
        txt(tk, f(q[0]), f(q[1]), String(mm / 10), { 'font-size': big ? 13.5 : 8, 'font-weight': big ? 750 : 500, 'text-anchor': 'middle', fill: big ? '#b3141a' : '#161a1d', 'letter-spacing': -.3 });
      }
    }
    // brillo de la cinta
    el('path', { d: d([P(-8, y1 - 2, 30.3), P(xb, y1 - 2, 30.3)], false), stroke: '#fff', 'stroke-width': 1.4, opacity: .35, fill: 'none' }, gg);
    return gg;
  };

  // ───────── Jinete: carro de aluminio con cursor de lectura y palanca ─────────
  // xm: posición del índice; top: altura (mm) del extremo de la varilla (null sin varilla)
  O.jinete = function (p, xm, top, o) {
    o = o || {}; var gg = g(p);
    var b = { x0: xm - 32, x1: xm + 32, y0: 47, y1: 72, z0: -38, z1: 38 };
    poly(gg, [P(b.x0 + 4, RT, 34), P(b.x1 + 10, RT, 34), P(b.x1 + 16, RT, -40), P(b.x0 + 8, RT, -40)], { fill: '#16212b', opacity: .3, filter: 'url(#oAO)' });
    var C = caja(gg, b, { frente: 'url(#aFrente)', tapa: 'url(#aTapa)', lado: 'url(#aLado)', tex: 'tCepillado', texOp: .5 });
    // chaflán inferior oscuro y tornillos Allen del frente
    el('path', { d: d([P(b.x0, 49, 38), P(b.x1, 49, 38)], false), stroke: '#5f6a73', 'stroke-width': 1.2, fill: 'none' }, gg);
    [-22, 22].forEach(function (dx) {
      var q = P(xm + dx, 64, 38);
      el('circle', { cx: q[0], cy: q[1], r: 3.2, fill: '#c8cfd5', stroke: '#6b757e', 'stroke-width': .6 }, gg);
      el('circle', { cx: q[0], cy: q[1], r: 1.5, fill: '#3a4249' }, gg);
    });
    // grabado
    var qg = P(xm, 58, 38);
    // cursor de metacrilato sobre la cinta, con el índice rojo grabado
    var cu = { x0: xm - 11, x1: xm + 11, y0: 27, y1: 49 };
    var Cc = [P(cu.x0, cu.y0, 39.5), P(cu.x1, cu.y0, 39.5), P(cu.x1, cu.y1, 39.5), P(cu.x0, cu.y1, 39.5)];
    poly(gg, Cc, { fill: '#eaf6f8', opacity: .28, stroke: '#7e98a3', 'stroke-width': .7 });
    poly(gg, [P(cu.x1, cu.y0, 39.5), P(cu.x1, cu.y0, 36), P(cu.x1, cu.y1, 36), P(cu.x1, cu.y1, 39.5)], { fill: '#bcd6dd', opacity: .55 });
    el('path', { d: d([P(cu.x0 + 1, cu.y1 - 1, 39.6), P(cu.x0 + 1, cu.y0 + 2, 39.6)], false), stroke: '#fff', 'stroke-width': 1.2, opacity: .7, fill: 'none' }, gg);
    el('path', { d: d([P(xm, cu.y0, 39.6), P(xm, cu.y1, 39.6)], false), stroke: '#d0141a', 'stroke-width': 1, fill: 'none' }, gg);
    [-7, 7].forEach(function (dx) { var q = P(xm + dx, 46, 39.6); el('circle', { cx: q[0], cy: q[1], r: 1.6, fill: '#d5dbe0', stroke: '#5b656e', 'stroke-width': .5 }, gg); });
    // palanca de bloqueo (leva) en el costado derecho, negra con bola
    var lv = [P(xm + 32, 62, 16), P(xm + 40, 62, 18), P(xm + 62, 54, 20), P(xm + 62, 48, 20), P(xm + 40, 54, 18), P(xm + 32, 56, 16)];
    poly(gg, lv, { fill: '#1b1f23', stroke: '#0b0d0f', 'stroke-width': .5 });
    el('path', { d: d([lv[0], lv[1], lv[2]], false), stroke: '#6b747c', 'stroke-width': .8, fill: 'none' }, gg);
    var qb = P(xm + 64, 51, 20);
    el('circle', { cx: qb[0], cy: qb[1], r: 5.2, fill: 'url(#nCil)' }, gg);
    el('circle', { cx: qb[0] - 1.6, cy: qb[1] - 1.8, r: 1.6, fill: '#9aa3ab', opacity: .8 }, gg);
    // casquillo para la varilla con tornillo de mariposa de frente
    cilY(gg, xm, 0, 14, 72, 92, { fill: 'url(#nCil)', tapaFill: '#3d454c' });
    cilZ(gg, xm, 84, 13, 24, 3.2, { fill: 'url(#cVarH)', tapaFill: '#d8dee3' });
    var tq = cilZ(gg, xm, 84, 24, 31, 8, { fill: 'url(#moleteado)', tapaFill: '#2a3036' });
    var qt = P(xm, 84, 31); el('circle', { cx: qt[0] - 2, cy: qt[1] - 2.4, r: 2.2, fill: '#7c858d', opacity: .7 }, gg);
    // varilla cromada Ø 12 mm
    if (top != null) {
      var sv = [P(xm + 10, 92, -6), P(xm + 10, top - 10, -6)];
      cilY(gg, xm, 0, 6, 92, top, { fill: 'url(#cVar)', tapaFill: '#c5cdd3' });
    }
    return gg;
  };

  // ───────── Lámpara halógena con condensador ─────────
  // xm: jinete; la boca del condensador queda en xm + 74 (mm)
  O.lampara = function (p, xm, o) {
    o = o || {}; var gg = g(p), yc = EJE;
    O.jinete(gg, xm, yc - 64);
    // cable: sale por detrás, cae a la encimera y se va por la izquierda
    var cA = P(xm - 40, yc - 40, -40), cB = P(xm - 60, 30, -20), cC = P(xm - 70, 1, 10), cD = P(-200, 1, 30);
    var cab = 'M' + cA + ' C' + cB + ' ' + P(xm - 70, 6, 0) + ' ' + cC + ' S' + P(-120, 0, 30) + ' ' + cD;
    el('path', { d: cab, fill: 'none', stroke: '#18232d', 'stroke-width': 7, opacity: .18, transform: 'translate(4,4)', filter: 'url(#oAO)' }, gg);
    el('path', { d: cab, fill: 'none', stroke: '#1a1d20', 'stroke-width': 6, 'stroke-linecap': 'round' }, gg);
    el('path', { d: cab, fill: 'none', stroke: '#5d666e', 'stroke-width': 1.2, opacity: .7, transform: 'translate(-.8,-1.4)' }, gg);
    // carcasa
    var b = { x0: xm - 56, x1: xm + 52, y0: yc - 62, y1: yc + 58, z0: -50, z1: 50 };
    var C = caja(gg, b, { frente: 'url(#mFrente)', tapa: 'url(#mTapa)', lado: 'url(#mLado)', tex: 'tMartele', texOp: .95 });
    // aristas redondeadas: filo de luz
    el('path', { d: d([C.F[3], C.F[2], C.R[2]], false), stroke: '#c4cbd0', 'stroke-width': 1.6, fill: 'none', opacity: .75, 'stroke-linejoin': 'round' }, gg);
    // rejilla de ventilación en la tapa (lamas)
    for (var i = 0; i < 9; i++) {
      var zz = -38 + i * 9.5;
      el('path', { d: d([P(b.x0 + 14, b.y1, zz), P(b.x1 - 14, b.y1, zz)], false), stroke: o.encendida ? (o.oscuro ? '#ffb24a' : '#6a4a1c') : '#20262b', 'stroke-width': 2.4, 'stroke-linecap': 'round', fill: 'none' }, gg);
      el('path', { d: d([P(b.x0 + 14, b.y1, zz + 2.4), P(b.x1 - 14, b.y1, zz + 2.4)], false), stroke: '#a4adb4', 'stroke-width': .7, fill: 'none', opacity: .7 }, gg);
    }
    // lamas del frente
    for (i = 0; i < 6; i++) {
      var yy = b.y1 - 16 - i * 7;
      el('path', { d: d([P(b.x0 + 10, yy, 50.2), P(b.x0 + 54, yy, 50.2)], false), stroke: o.encendida && o.oscuro ? '#ff9d2e' : '#1a1e22', 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' }, gg);
      el('path', { d: d([P(b.x0 + 10, yy - 1.8, 50.2), P(b.x0 + 54, yy - 1.8, 50.2)], false), stroke: '#9aa3aa', 'stroke-width': .6, fill: 'none', opacity: .8 }, gg);
    }
    // placa de características atornillada
    var pl = [P(b.x0 + 62, yc - 4, 50.3), P(b.x1 - 8, yc - 4, 50.3), P(b.x1 - 8, yc + 22, 50.3), P(b.x0 + 62, yc + 22, 50.3)];
    poly(gg, pl, { fill: '#c9ced1', stroke: '#6c757c', 'stroke-width': .5 });
    textura(gg, pl, 'tCepillado', .6);
    var qp = P(b.x0 + 62 + 21, yc + 13, 50.3);
    txt(gg, qp[0], qp[1], '12 V ~ 50 W', { 'font-size': 7, 'font-weight': 800, 'text-anchor': 'middle', fill: '#262b2f' });
    qp = P(b.x0 + 62 + 21, yc + 2, 50.3);
    txt(gg, qp[0], qp[1], i18n.t('HALÓGENA'), { 'font-size': 6, 'font-weight': 700, 'text-anchor': 'middle', fill: '#4b5359', 'letter-spacing': .6 });
    // interruptor basculante con piloto
    var sw = { x0: b.x0 + 14, x1: b.x0 + 34, y0: yc - 48, y1: yc - 30, z0: 48, z1: 53 };
    caja(gg, sw, { frente: '#15181b', tapa: '#2b3035', lado: '#0e1012', bisel: false });
    poly(gg, [P(sw.x0 + 3, o.encendida ? yc - 41 : yc - 45, 54), P(sw.x1 - 3, o.encendida ? yc - 41 : yc - 45, 54), P(sw.x1 - 3, o.encendida ? yc - 33 : yc - 37, 56), P(sw.x0 + 3, o.encendida ? yc - 33 : yc - 37, 56)], { fill: o.encendida ? '#d9321f' : '#6b1a12' });
    if (o.encendida) { var qs = P(sw.x0 + 10, yc - 36, 56); el('circle', { cx: qs[0], cy: qs[1], r: 4, fill: '#ff6a4a', opacity: .5, filter: 'url(#oBlur1)' }, gg); }
    // tornillos de la tapa
    [[b.x0 + 5, b.y1 - 5], [b.x1 - 5, b.y1 - 5], [b.x0 + 5, b.y0 + 5], [b.x1 - 5, b.y0 + 5]].forEach(function (q) { var a = P(q[0], q[1], 50.3); el('circle', { cx: a[0], cy: a[1], r: 2, fill: '#c3cad0', stroke: '#3e464c', 'stroke-width': .5 }, gg); el('line', { x1: a[0] - 1.2, y1: a[1] + .8, x2: a[0] + 1.2, y2: a[1] - .8, stroke: '#3e464c', 'stroke-width': .6 }, gg); });
    // condensador: tubo negro, anillo moleteado de enfoque y aro cromado
    cilX(gg, b.x1, xm + 74, yc, 0, 29, { fill: 'url(#nCilV)', tapaFill: false });
    cilX(gg, xm + 58, xm + 66, yc, 0, 31, { fill: 'url(#moleteado)', tapaFill: false });
    var boca = cilX(gg, xm + 72, xm + 76, yc, 0, 30.5, { fill: 'url(#cVarH)', tapaFill: '#20252a' });
    var lente = circ('x', xm + 76.3, yc, 0, 25, 40);
    poly(gg, lente, { fill: o.encendida ? (o.oscuro ? '#ffe9b4' : '#f6e3b4') : 'url(#vidrioCara)' });
    if (o.encendida) poly(gg, lente, { fill: 'url(#oBrillo)', opacity: .9 });
    var hi = circ('x', xm + 76.4, yc + 6, -6, 9, 24);
    poly(gg, hi, { fill: '#fff', opacity: .35 });
    return gg;
  };

  // ───────── Portadiapositivas con la R ─────────
  O.R = [[[-8, 0], [-3, 0], [-3, 25], [-8, 25]],
         [[-3, 25], [4, 25], [8, 21.5], [8, 16], [4, 12], [-3, 12], [-3, 16.5], [3, 16.5], [3.6, 17.4], [3.6, 20.1], [3, 20.8], [-3, 20.8]],
         [[0, 12], [5.2, 12], [9.5, 0], [4.3, 0]]];
  // un punto (zR, yR) de la R, visto desde la pantalla (mirando hacia la lámpara): derecha = −z
  O.objeto = function (p, xm, o) {
    o = o || {}; var gg = g(p), yc = EJE;
    O.jinete(gg, xm, yc - 44);
    var b = { x0: xm - 4, x1: xm + 4, y0: yc - 44, y1: yc + 44, z0: -44, z1: 44 };
    // marco negro con ventana de 36 mm
    caja(gg, b, { frente: 'url(#nFrente)', tapa: 'url(#nTapa)', lado: '#22272c', tex: 'tSatin', texOp: .6 });
    // diapositiva de 50 × 50 en la cara que mira a la pantalla
    var X = b.x1 + .4, ds = function (zR, yR) { return P(X, yc + yR, -zR); };
    poly(gg, [ds(-25, -25), ds(25, -25), ds(25, 25), ds(-25, 25)], { fill: '#eceae3', stroke: '#9b988e', 'stroke-width': .5 });
    poly(gg, [ds(-18, -18), ds(18, -18), ds(18, 18), ds(-18, 18)], { fill: '#141618' });
    O.R.forEach(function (pol) {
      poly(gg, pol.map(function (q) { return ds(q[0], q[1] - 12.5); }), { fill: o.encendida ? '#fff4d0' : '#5d6266' });
    });
    if (o.encendida) { var cR = ds(0, 0); el('ellipse', { cx: cR[0], cy: cR[1], rx: 9, ry: 16, fill: 'url(#oBrillo)', opacity: o.oscuro ? .9 : .45 }, gg); }
    // pinzas de muelle cromadas arriba y abajo
    [27, -27].forEach(function (yy) {
      var a = ds(-10, yy), bq = ds(10, yy), a2 = ds(-10, yy + (yy > 0 ? 6 : -6)), b2 = ds(10, yy + (yy > 0 ? 6 : -6));
      poly(gg, [a, bq, b2, a2], { fill: 'url(#cVarH)', stroke: '#6b7782', 'stroke-width': .4 });
    });
    // etiqueta
    var t = ds(-30, 35);
    return gg;
  };

  // ───────── Lente convergente en montura de aro ─────────
  O.lente = function (p, xm, o) {
    o = o || {}; var gg = g(p), yc = EJE, Ro = 42, Ri = 26, t = 12;
    O.jinete(gg, xm, yc - Ro + 2);
    // vástago de unión al aro
    caja(gg, { x0: xm - 6, x1: xm + 6, y0: yc - Ro - 8, y1: yc - Ro + 4, z0: -8, z1: 8 }, { frente: 'url(#nFrente)', tapa: '#3b434a', lado: '#15191c' });
    // aro: canto y cara
    var A = circ('x', xm - t / 2, yc, 0, Ro, 64), B = circ('x', xm + t / 2, yc, 0, Ro, 64);
    poly(gg, hull(A.concat(B)), { fill: 'url(#nCil)' });
    poly(gg, B, { fill: 'url(#nFrente)' });
    textura(gg, B, 'tSatin', .7);
    // biselado del aro alrededor del vidrio
    poly(gg, circ('x', xm + t / 2 + .1, yc, 0, Ri + 3.5, 64), { fill: '#0e1114', stroke: '#5d666e', 'stroke-width': .6 });
    // vidrio: se ve la pared a través, un poco desplazada
    var vid = circ('x', xm + t / 2 + .3, yc, 0, Ri, 64);
    var id = 'vl' + Math.random().toString(36).slice(2, 7);
    el('clipPath', { id: id }, gg).appendChild(el('path', { d: d(vid) }));
    var v = g(gg, { 'clip-path': 'url(#' + id + ')' }), bb = bbox(vid);
    el('rect', { x: bb[0], y: bb[1], width: bb[2] - bb[0], height: bb[3] - bb[1], fill: o.oscuro ? '#1a1f24' : '#dfe6eb' }, v);
    if (!o.oscuro) {
      // junta de azulejo vista a través de la lente, curvada y desplazada
      el('path', { d: 'M' + (bb[0] - 4) + ' ' + (bb[1] + (bb[3] - bb[1]) * .7) + ' Q' + ((bb[0] + bb[2]) / 2) + ' ' + (bb[1] + (bb[3] - bb[1]) * .52) + ' ' + (bb[2] + 4) + ' ' + (bb[1] + (bb[3] - bb[1]) * .7), stroke: '#a9b5be', 'stroke-width': 2.2, fill: 'none' }, v);
    }
    el('rect', { x: bb[0], y: bb[1], width: bb[2] - bb[0], height: bb[3] - bb[1], fill: 'url(#vidrioCara)' }, v);
    // brillos de las dos caras convexas
    var h1 = circ('x', xm + t / 2 + .4, yc + 9, -3, 12, 28);
    poly(v, h1, { fill: '#fff', opacity: .5, filter: 'url(#oBlur1)' });
    el('path', { d: d(circ('x', xm + t / 2 + .4, yc, 0, Ri - 2, 64).slice(30, 50), false), stroke: '#fff', 'stroke-width': 1.4, fill: 'none', opacity: .6 }, v);
    poly(gg, vid, { fill: 'none', stroke: '#2f5b56', 'stroke-width': 1.1, opacity: .8 });
    // tornillo moleteado del aro arriba
    cilY(gg, xm, 0, 2.2, yc + Ro - 1, yc + Ro + 5, { fill: 'url(#cVar)', tapaFill: false });
    cilY(gg, xm, 0, 6, yc + Ro + 5, yc + Ro + 11, { fill: 'url(#moleteado)', tapaFill: '#2b3136' });
    // etiqueta colgada del vástago
    if (o.letra) {
      var q = P(xm, yc - Ro - 4, 9);
      el('rect', { x: q[0] + 2, y: q[1] - 8, width: 15, height: 14, rx: 2, fill: '#f6f3e8', stroke: '#8c8a80', 'stroke-width': .5 }, gg);
      txt(gg, q[0] + 9.5, q[1] + 3, o.letra, { 'font-size': 11, 'font-weight': 800, 'text-anchor': 'middle', fill: '#14202b' });
    }
    return { g: gg, vid: vid };
  };

  // Cartulina negra pinzada al aro por el lado de la lámpara: tapa la mitad de arriba
  O.cartulina = function (p, xm, luz) {
    var gg = g(p), yc = EJE, x = xm - 7.5;
    var cara = [P(x, yc, 46), P(x, yc, -46), P(x, yc + 48, -46), P(x, yc + 48, 46)];
    if (luz) {   // la cara iluminada no se ve desde aquí: solo el borde de abajo, encendido
      el('path', { d: d([P(x, yc, 46), P(x, yc, -46)], false), stroke: '#ffe7b0', 'stroke-width': 1.6, opacity: .8, fill: 'none' }, gg);
      return gg;
    }
    poly(gg, [P(x - 1, yc, 46), P(x, yc, 46), P(x, yc + 48, 46), P(x - 1, yc + 48, 46)], { fill: '#2c3135' });
    poly(gg, [P(x, yc + 48, 46), P(x, yc + 48, -46), P(x - 1, yc + 48, -46), P(x - 1, yc + 48, 46)], { fill: '#4a5156' });
    // pinza de oficina
    var q = P(xm - 2, yc + 47, 0);
    el('path', { d: 'M' + (q[0] - 8) + ' ' + (q[1] + 8) + ' l3 -12 l12 0 l3 12 z', fill: '#16191c' }, gg);
    el('path', { d: 'M' + (q[0] - 4) + ' ' + (q[1] - 4) + ' q6 -14 12 0', fill: 'none', stroke: '#c3cad0', 'stroke-width': 1.3 }, gg);
    return gg;
  };

  // ───────── Pantalla traslúcida (se ve la imagen por detrás) ─────────
  O.pantalla = function (p, xm, o) {
    o = o || {}; var gg = g(p), yc = EJE, H = 60;
    O.jinete(gg, xm, yc - H - 6);
    // perfil en U de aluminio abajo
    caja(gg, { x0: xm - 5, x1: xm + 5, y0: yc - H - 8, y1: yc - H + 2, z0: -64, z1: 64 }, { frente: 'url(#aFrente)', tapa: 'url(#aTapa)', lado: 'url(#aLado)', tex: 'tCepillado', texOp: .4 });
    // la placa de metacrilato esmerilado (4 mm)
    var b = { x0: xm - 2, x1: xm + 2, y0: yc - H + 2, y1: yc + H, z0: -60, z1: 60 };
    caja(gg, b, { frente: '#e8ebea', tapa: '#f7f8f6', lado: 'url(#pantCara)', bisel: false });
    var X = b.x1 + .1, ds = function (zR, yR) { return P(X, yc + yR, -zR); };
    var cara = [ds(-60, -H + 2), ds(60, -H + 2), ds(60, H), ds(-60, H)];
    if (o.oscuro) poly(gg, cara, { fill: '#2b2f31' });
    // cuadrícula de 1 cm impresa (se ve en negativo por detrás)
    var rj = g(gg, { opacity: o.oscuro ? .25 : .55 });
    for (var q = -50; q <= 50; q += 10) {
      el('path', { d: d([ds(q, -50), ds(q, 50)], false), stroke: q === 0 ? '#7d8a95' : '#c3cbd1', 'stroke-width': q === 0 ? .8 : .5, fill: 'none' }, rj);
      el('path', { d: d([ds(-50, q), ds(50, q)], false), stroke: q === 0 ? '#7d8a95' : '#c3cbd1', 'stroke-width': q === 0 ? .8 : .5, fill: 'none' }, rj);
    }
    // la imagen de la R vista a través de la pantalla
    if (o.imagen) {
      var im = o.imagen, sd = Math.max(.01, im.borroso * S * .45);
      var fid = 'pb' + Math.random().toString(36).slice(2, 7), fl = el('filter', { id: fid, x: '-60%', y: '-60%', width: '220%', height: '220%' }, gg);
      el('feGaussianBlur', { stdDeviation: sd }, fl);
      var ig = g(gg, { filter: 'url(#' + fid + ')', opacity: im.tenue ? .55 : 1, style: 'mix-blend-mode:' + (o.oscuro ? 'screen' : 'multiply') });
      O.R.forEach(function (pol) {
        poly(ig, pol.map(function (qq) { return ds(im.m * qq[0], im.m * qq[1]); }), { fill: o.oscuro ? '#fff1c8' : '#f2b647', opacity: o.oscuro ? 1 : .85 });
      });
    }
    poly(gg, cara, { fill: 'none', stroke: '#aeb7be', 'stroke-width': 1.6 });
    // brillo del canto
    el('path', { d: d([P(b.x1, b.y1, b.z1), P(b.x1, b.y1, b.z0)], false), stroke: '#fff', 'stroke-width': 1, opacity: .8, fill: 'none' }, gg);
    // tornillo de la U
    cilZ(gg, xm, yc - H - 3, 64, 70, 5, { fill: 'url(#moleteado)', tapaFill: '#2b3136' });
    return gg;
  };

  // ───────── Lente delgada ─────────
  O.optica = function (so, fz) { var si = 1 / (1 / fz - 1 / so); return { si: si, m: -si / so }; };
  O.miniR = function (p, x, y, osc) {
    var gg = g(p, { transform: 'translate(' + x + ',' + y + ')' }), sc = 1.5;
    el('rect', { x: -26, y: -30, width: 52, height: 60, rx: 4, fill: '#141618', stroke: '#8d979f', 'stroke-width': .8 }, gg);
    O.R.forEach(function (pol) { el('path', { d: 'M' + pol.map(function (q) { return (q[0] * sc) + ' ' + (18 - q[1] * sc); }).join(' L') + ' Z', fill: '#fff1c8' }, gg); });
    return gg;
  };

  // ───────── Lupa sobre el cursor de un jinete ─────────
  O.lupaIndice = function (p, o) {
    var z = o.z || 6, pxm = S * c * z, mm0 = o.mm;
    return K.lupa(p, { x: o.x, y: o.y, r: o.r, titulo: o.titulo || i18n.t('VISTA AMPLIADA ×{z}', { z: z }), fondo: '#cfd6db', contenido: function (cg, R) {
      var top = -R * .62, bot = R * .5;
      el('rect', { x: -R, y: top - 30, width: 2 * R, height: 30, fill: 'url(#aFrente)' }, cg);
      el('rect', { x: -R, y: top, width: 2 * R, height: bot - top, fill: 'url(#cinta)' }, cg);
      el('rect', { x: -R, y: bot, width: 2 * R, height: R, fill: 'url(#aFrente)' }, cg);
      for (var mm = Math.floor(mm0 - R / pxm) - 1; mm <= mm0 + R / pxm + 1; mm++) {
        var x = (mm - mm0) * pxm, L = mm % 100 === 0 ? 60 : mm % 10 === 0 ? 44 : mm % 5 === 0 ? 30 : 19;
        el('line', { x1: x, y1: bot - 2, x2: x, y2: bot - 2 - L, stroke: mm % 100 === 0 ? '#b3141a' : '#161a1d', 'stroke-width': mm % 10 === 0 ? 2.6 : 1.7 }, cg);
        if (mm % 10 === 0) txt(cg, x, top + 22, String(mm / 10), { 'font-size': 23, 'font-weight': 650, 'text-anchor': 'middle', fill: '#161a1d' });
      }
      // cursor de metacrilato con su línea roja
      el('rect', { x: -11 * pxm, y: top - 38, width: 22 * pxm, height: bot - top + 70, rx: 8, fill: '#eaf6f8', opacity: .25, stroke: '#7e98a3', 'stroke-width': 2 }, cg);
      el('rect', { x: -10 * pxm, y: top - 34, width: 3, height: bot - top + 60, fill: '#fff', opacity: .6 }, cg);
      el('line', { x1: 0, y1: top - 38, x2: 0, y2: bot + 32, stroke: '#d0141a', 'stroke-width': 2.2 }, cg);
    } });
  };
})();
