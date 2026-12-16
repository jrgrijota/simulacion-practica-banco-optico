'use strict';
// ============================================================
//  Banco óptico · banco de laboratorio (SVG)
//  Vista de tres cuartos con una sola proyección (js/kit-optica.js).
//  Lo que no se mueve (pared, encimera, perfil, lámpara) va en un
//  SVG aparte, debajo, para no volver a pintar sus texturas cada
//  vez que se arrastra una pieza. Encima va el SVG de las piezas,
//  la luz y las vistas ampliadas.
// ============================================================

const K = window.KIT, O = window.OPT;
const W = 946, H = 692;
const XO = 135, XLAMP = 58, EJE = O.EJE;          // mm: la R, el jinete de la lámpara y la altura del eje óptico
const PXMM = O.S * O.c;                           // px por mm a lo largo del banco
const DL = 48, AP = 24;                           // mm: diámetro útil de la lente y su mitad
const ARO = 40;                                   // mm: hasta dónde llega la montura que para la luz
const ALTO_R = 25, PUNTA = ALTO_R / 2;            // la R mide 25 mm y está centrada en el eje
const UMBRAL = 1.6;                               // mm: mancha de luz por debajo de la cual la imagen se ve nítida
const SEP = 64;                                   // mm: lo más que se acercan dos jinetes
const XL_MIN = XO + SEP, XS_MAX = 660;
const LUPA = { x: 476, y: 124, r: 86, z: 6 };
const FR = { x: 686, y: 10, w: 250, h: 196, px: 1.3 };
const VID = { x: 262, y: 150, r: 62 };
const CLARO = '#ffe7b0';

let svg = null, svg0 = null;
const capa = {};
const vaciar = K.vaciar;
const Q = (x, h) => O.P(x, EJE + h, 0);           // punto del plano vertical que contiene el eje óptico
const pts = a => 'M' + a.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L') + ' Z';

function interactivo(g, rotulo, rol) {
    g.setAttribute('class', 'coger');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', rol || 'slider');
    g.setAttribute('aria-label', rotulo);
}
// zona cómoda para el dedo y marco de foco alrededor de un jinete dibujado en x = 0
function asidero(g, xm) {
    xm = xm || 0;
    const a = O.P(xm - 34, 96, 0), b = O.P(xm + 34, 22, 40);
    K.el('rect', { x: a[0] - 22, y: a[1], width: b[0] - a[0] + 62, height: b[1] - a[1], fill: '#fff', opacity: 0 }, g);
    K.el('rect', { class: 'foco', x: a[0] - 24, y: a[1] - 4, width: b[0] - a[0] + 66, height: b[1] - a[1] + 8, rx: 8, fill: 'none', stroke: '#00a6d6', 'stroke-width': 3, 'stroke-dasharray': '7 4' }, g);
}

function crearLienzo() {
    const cont = document.getElementById('lienzo');
    cont.innerHTML = '';
    svg0 = K.el('svg', { id: 'svg-fijo', viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' }, cont);
    svg = K.el('svg', { id: 'svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': i18n.t('Banco de laboratorio') }, cont);
    O.defs(svg0);
    K.el('defs', {}, svg);
    ['sombras', 'objeto', 'lente', 'pantalla', 'osc', 'brillos', 'haz', 'img', 'rayos', 'rotulos', 'pulso', 'mini', 'frente', 'vidrio', 'guia', 'lupa'].forEach(n => { capa[n] = K.g(svg); });
    capa.pulso.setAttribute('class', 'pulso');
}

// ── Lo que no cambia ───────────────────────────────────────
function dibujarBanco() {
    crearLienzo();
    const T = s => i18n.t(s);
    window.LAB.fondoDisolucion(svg0, {});
    // la barra de escala del fondo es de la biblioteca (2 px/mm): aquí 1 px ≈ 0,78 mm a lo largo del banco
    [].forEach.call(svg0.querySelectorAll('text'), t => { if (t.textContent === '4 cm') { t.textContent = '10 cm'; t.setAttribute('x', 98); t.previousSibling.setAttribute('d', 'M34 652 L34 658 L163 658 L163 652'); } });
    O.encimera(svg0);
    svg0.querySelector('defs').insertAdjacentHTML('beforeend',
        '<filter id="oPared" filterUnits="userSpaceOnUse" x="0" y="0" width="946" height="692"><feDropShadow dx="30" dy="16" stdDeviation="13" flood-color="#1c2b38" flood-opacity=".17"/></filter>' +
        '<filter id="oBlur13" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="13"/></filter>' +
        '<filter id="oImg" filterUnits="userSpaceOnUse" x="-200" y="100" width="500" height="420"><feGaussianBlur id="oImgB" stdDeviation="0.01"/></filter>' +
        '<filter id="oFr" filterUnits="userSpaceOnUse" x="-80" y="-80" width="420" height="380"><feGaussianBlur id="oFrB" stdDeviation="0.01"/></filter>');
    const fijo = K.g(svg0, { filter: 'url(#oPared)' });
    O.banco(fijo);
    O.lampara(fijo, XLAMP, { encendida: true });

    // sombras de las piezas sobre la pared (van con cada pieza)
    const som = (nombre, d) => { capa['s_' + nombre] = K.el('path', { d, fill: '#1c2b38', opacity: .17, filter: 'url(#oBlur13)', transform: 'translate(30 16)' }, capa.sombras); };
    const cara = (x, r) => pts([O.P(x, EJE - r, 60), O.P(x, EJE - r, -60), O.P(x, EJE + r, -60), O.P(x, EJE + r, 60)]);
    som('objeto', cara(XO, 44));
    som('lente', pts(O.circ('x', 6, EJE, 0, 42, 24)));
    som('pantalla', cara(2, 60));

    // portadiapositivas con la R (no se mueve, pero se puede elegir para leer su índice)
    O.objeto(capa.objeto, XO, { encendida: true });
    interactivo(capa.objeto, T('Diapositiva con la R: está fija. Intro para leer su índice en la vista ampliada.'), 'button');
    asidero(capa.objeto, XO);

    // lente (con su cartulina) y pantalla, dibujadas en x = 0
    capa.cart = K.g(capa.lente);
    O.lente(capa.lente, 0, { letra: String(E.lente.id).length < 3 ? String(E.lente.id) : '' });
    capa.cart2 = K.g(capa.lente);
    asidero(capa.lente);
    interactivo(capa.lente, T('Lente: flechas izquierda y derecha para deslizarla por el banco'));
    O.pantalla(capa.pantalla, 0, {});
    asidero(capa.pantalla);
    interactivo(capa.pantalla, T('Pantalla: flechas izquierda y derecha para deslizarla por el banco'));

    // penumbra de la sala y lo que sigue brillando con la luz apagada
    K.el('rect', { x: 0, y: 0, width: W, height: H, fill: '#05080c', opacity: .72, 'pointer-events': 'none' }, capa.osc);
    const L = capa.brillos, P = O.P; L.setAttribute('pointer-events', 'none');
    for (let i = 0; i < 9; i++) { const zz = -38 + i * 9.5; K.el('path', { d: O.d([P(XLAMP - 42, EJE + 58, zz), P(XLAMP + 38, EJE + 58, zz)], false), stroke: '#ffb24a', 'stroke-width': 2.2, 'stroke-linecap': 'round', fill: 'none', opacity: .75 }, L); }
    for (let i = 0; i < 6; i++) { const yy = EJE + 58 - 16 - i * 7; K.el('path', { d: O.d([P(XLAMP - 46, yy, 50.2), P(XLAMP - 2, yy, 50.2)], false), stroke: '#ff9d2e', 'stroke-width': 2.2, 'stroke-linecap': 'round', fill: 'none', opacity: .7 }, L); }
    const qv = P(XLAMP, EJE + 70, 0); K.el('ellipse', { cx: qv[0], cy: qv[1] - 14, rx: 60, ry: 26, fill: '#ffb24a', opacity: .1, filter: 'url(#oBlur8)' }, L);
    O.poly(L, O.circ('x', XLAMP + 76.3, EJE, 0, 25, 40), { fill: '#ffe9b4', opacity: .9 });
    const cR = P(XO + 4.4, EJE, 0); K.el('ellipse', { cx: cR[0], cy: cR[1], rx: 12, ry: 20, fill: 'url(#oBrillo)', opacity: .3 }, L);
    O.R.forEach(pol => O.poly(L, pol.map(q => P(XO + 4.4, EJE + q[1] - PUNTA, -q[0])), { fill: '#fff4d0' }));

    // polvo de la niebla: se crea una vez y se recorta con los conos de luz
    capa.haz.setAttribute('pointer-events', 'none');
    capa.conos = K.g(capa.haz);
    capa.clip = K.el('clipPath', { id: 'oNiebla' }, capa.haz);
    const polvo = K.g(capa.haz, { 'clip-path': 'url(#oNiebla)' }), a = Q(XO, 62), b = Q(720, -62);
    let sd = 7; const azar = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
    for (let i = 0; i < 620; i++) K.el('circle', { cx: (a[0] + azar() * (b[0] - a[0])).toFixed(1), cy: (a[1] + azar() * (b[1] - a[1])).toFixed(1), r: (.5 + azar() * .9).toFixed(2), fill: '#fff8e2', opacity: (.3 + azar() * .45).toFixed(2) }, polvo);
    capa.vidrioLuz = K.g(capa.haz);

    // la imagen sobre la pantalla (va con ella)
    capa.img.setAttribute('pointer-events', 'none');
    const cp = K.el('clipPath', { id: 'oPlaca' }, capa.img), ds = (zR, yR) => P(2.2, EJE + yR, -zR);
    K.el('path', { d: pts([ds(-60, -58), ds(60, -58), ds(60, 60), ds(-60, 60)]) }, cp);
    capa.imgIn = K.g(K.g(capa.img, { 'clip-path': 'url(#oPlaca)' }), { filter: 'url(#oImg)' });

    ['rayos', 'rotulos', 'mini', 'frente', 'vidrio', 'guia', 'lupa'].forEach(n => capa[n].setAttribute('pointer-events', 'none'));
}

// ── Piezas ─────────────────────────────────────────────────
function renderPiezas() {
    const tl = `translate(${(PXMM * E.xl).toFixed(2)} 0)`, ts = `translate(${(PXMM * E.xs).toFixed(2)} 0)`;
    capa.lente.setAttribute('transform', tl); capa.s_lente.setAttribute('transform', `translate(${(PXMM * E.xl + 30).toFixed(2)} 16)`);
    capa.pantalla.setAttribute('transform', ts); capa.s_pantalla.setAttribute('transform', `translate(${(PXMM * E.xs + 30).toFixed(2)} 16)`);
    capa.img.setAttribute('transform', ts);
    capa.lente.setAttribute('aria-valuetext', i18n.t('Lente en {x} cm', { x: i18n.num(E.xl / 10, 1) }));
    capa.pantalla.setAttribute('aria-valuetext', i18n.t('Pantalla en {x} cm', { x: i18n.num(E.xs / 10, 1) }));
}
function renderCartulina() {
    vaciar(capa.cart); vaciar(capa.cart2);
    if (!E.tapa) return;
    // cartulina negra pinzada al aro por el lado de la lámpara: desde aquí se ve su cara de atrás
    const P = O.P, x = -7.5, g = capa.cart;
    const cara = [P(x, EJE, 46), P(x, EJE, -46), P(x, EJE + 48, -46), P(x, EJE + 48, 46)];
    O.poly(g, cara, { fill: '#24282c', stroke: '#101316', 'stroke-width': .6, 'stroke-linejoin': 'round' });
    O.textura(g, cara, 'tSatin', .45);
    O.poly(g, [P(x - 1, EJE + 48, 46), P(x, EJE + 48, 46), P(x, EJE + 48, -46), P(x - 1, EJE + 48, -46)], { fill: '#596167' });
    K.el('path', { d: O.d([cara[0], cara[1]], false), stroke: '#6b747c', 'stroke-width': .7, fill: 'none' }, g);
    // a través del vidrio se ve la cartulina: media lente a oscuras
    O.poly(capa.cart2, O.circ('x', 6.3, EJE, 0, 26, 64).slice(0, 33), { fill: '#14171a', opacity: .82 });
    // pinzas de oficina en las dos esquinas de arriba
    [-34, 34].forEach(z => {
        const q = P(x, EJE + 48, z);
        K.el('path', { d: `M${q[0] - 7} ${q[1] + 9} l2 -11 l10 0 l2 11 z`, fill: '#0f1214', stroke: '#3a4147', 'stroke-width': .5 }, capa.cart2);
        K.el('path', { d: `M${q[0] - 3} ${q[1] - 2} q5 -12 10 0`, fill: 'none', stroke: '#c3cad0', 'stroke-width': 1.2 }, capa.cart2);
    });
}

// ── La luz ─────────────────────────────────────────────────
// Rayo que sale del punto de la R de altura h y entra en la lente a la altura ha: altura a la que va en x (después de la lente)
function trasLente(o, h, ha, x) { return ha + (-h / o.so - ha * o.inv) * (x - E.xl); }
function renderLuz() {
    const o = optica(), osc = !E.sala, P = O.P, xl = E.xl, xs = E.xs;
    capa.osc.setAttribute('display', osc ? '' : 'none');
    capa.brillos.setAttribute('display', osc ? '' : 'none');

    // la imagen en la pantalla: tamaño por el rayo que pasa por el centro, mancha por la abertura
    const esc = -(xs - xl) / o.so, b = borroso(), brillo = Math.max(.45, Math.min(1, 1.1 * Math.pow(Math.abs(esc), -.6))) * (E.tapa ? .68 : 1);   // mayor = menos luminosa
    vaciar(capa.imgIn);
    document.getElementById('oImgB').setAttribute('stdDeviation', Math.max(.01, b * O.S * .42).toFixed(2));
    capa.imgIn.parentNode.setAttribute('style', 'mix-blend-mode:' + (osc ? 'normal' : 'multiply'));
    capa.imgIn.setAttribute('opacity', (osc ? brillo : .85 * brillo).toFixed(2));
    O.R.forEach(pol => O.poly(capa.imgIn, pol.map(q => P(2.2, EJE + esc * (q[1] - PUNTA), -esc * q[0])), { fill: osc ? '#fff1c8' : '#f2b647' }));

    // la luz en el aire, solo con niebla y a oscuras
    const hay = osc && E.niebla;
    capa.haz.setAttribute('display', hay ? '' : 'none');
    vaciar(capa.rotulos);
    if (hay) {
        vaciar(capa.conos); vaciar(capa.clip); vaciar(capa.vidrioLuz);
        const top = E.tapa ? 0 : AP, bot = -AP, n = 9, xa = xl - 3, xb = xl + 3, cruza = o.real && o.xi < xs - 1;
        const halo = K.g(capa.conos, { filter: 'url(#oBlur3)', opacity: .5 });
        for (let i = 0; i < n; i++) {
            const h = -PUNTA + ALTO_R * i / (n - 1), punta = i === n - 1;
            const antes = y => h + (y - h) * (xa - XO) / (xl - XO), tras = (y, x) => trasLente(o, h, y, x);
            // la luz que sale de este punto de la R se abre hacia todas partes: la que no entra en el vidrio muere en la montura
            K.el('path', { d: pts([Q(XO, h), Q(xl - 7, E.tapa ? 0 : ARO), Q(xl - 7, -ARO)]), fill: CLARO, opacity: .022 }, capa.conos);
            // la que entra se desvía en las dos caras del vidrio
            let d = pts([Q(XO, h), Q(xa, antes(top)), Q(xb, tras(top, xb)), Q(xb, tras(bot, xb)), Q(xa, antes(bot))]);
            if (cruza) d += ' ' + pts([Q(xb, tras(top, xb)), Q(o.xi, o.m * h), Q(xb, tras(bot, xb))]) + ' ' + pts([Q(o.xi, o.m * h), Q(xs, tras(top, xs)), Q(xs, tras(bot, xs))]);
            else d += ' ' + pts([Q(xb, tras(top, xb)), Q(xs, tras(top, xs)), Q(xs, tras(bot, xs)), Q(xb, tras(bot, xb))]);
            K.el('path', { d, fill: CLARO, opacity: .05 }, capa.conos);
            K.el('path', { d, fill: '#ffd98a', opacity: .05 }, halo);
            K.el('path', { d }, capa.clip);
            if (punta) K.el('path', { d, fill: CLARO, 'fill-opacity': .1, stroke: '#fff1c8', 'stroke-width': .7, 'stroke-opacity': .7 }, capa.conos);
        }
        // el vidrio de la lente, encendido por el haz
        const vl = O.circ('x', xl + 6.3, EJE, 0, 26, 64);
        O.poly(capa.vidrioLuz, vl, { fill: CLARO, opacity: E.tapa ? .1 : .16 });
        K.el('path', { d: O.d(vl.slice(28, 52), false), stroke: '#fff1c8', 'stroke-width': 1.4, fill: 'none', opacity: .8 }, capa.vidrioLuz);
        if (E.tapa) O.cartulina(capa.vidrioLuz, xl, true);
        // rótulos: de dónde sale la luz de la punta y dónde vuelve a juntarse
        const a1 = Q(XO, PUNTA), R = capa.rotulos, T = s => i18n.t(s);
        K.txt(R, a1[0] - 18, a1[1] - 58, T('punta de la R'), { 'font-size': 15, 'font-weight': 650, fill: CLARO });
        K.el('line', { x1: a1[0] + 2, y1: a1[1] - 52, x2: a1[0], y2: a1[1] - 3, stroke: CLARO, 'stroke-width': 1.2 }, R);
        if (o.real && o.xi <= xs + 1) {
            const a2 = Q(o.xi, o.m * PUNTA);
            K.txt(R, a2[0] - 8, a2[1] + 34, T(cruza ? 'aquí se junta: su imagen' : 'su imagen'), { 'font-size': 15, 'font-weight': 650, fill: CLARO, 'text-anchor': 'end' });
            K.el('line', { x1: a2[0] - 18, y1: a2[1] + 22, x2: a2[0] - 3, y2: a2[1] + 4, stroke: CLARO, 'stroke-width': 1.2 }, R);
        }
    }
    renderRayos(o);
    renderFrente(o, esc, b, brillo);
    renderVidrio(o);
}

// Los tres rayos de los libros desde la punta de la R (Bachillerato)
function renderRayos(o) {
    vaciar(capa.rayos);
    E.pasan = null;
    if (!E.rayos) return;
    const R = capa.rayos, T = s => i18n.t(s), xl = E.xl, f = o.f, col = E.sala ? '#005a80' : '#9fe3ff', rojo = E.sala ? '#b3261e' : '#ff8f7a';
    const est = { fill: 'none', stroke: col, 'stroke-width': 1.7, 'stroke-linecap': 'round' };
    const fin = o.real ? Math.max(E.xs, Math.min(o.xi, 700)) : E.xs;
    K.el('path', { d: O.d([Q(XO - 40, 0), Q(Math.max(fin, xl + f) + 30, 0)], false), stroke: col, 'stroke-width': .8, opacity: .6, 'stroke-dasharray': '2 4', fill: 'none' }, R);
    const cruz = q => K.el('path', { d: `M${q[0] - 6} ${q[1] - 6} l12 12 M${q[0] - 6} ${q[1] + 6} l12 -12`, stroke: rojo, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, R);
    // altura a la que cada rayo llega al plano de la lente
    const y3 = Math.abs(o.so - f) < .5 ? 1e6 : -PUNTA * f / (o.so - f);
    let pasan = 0;
    [PUNTA, 0, y3].forEach(y => {
        const fuera = Math.abs(y) > AP + 1.5, tapado = !fuera && E.tapa && y > .5;
        if (Math.abs(y) > 400) return;
        const x0 = tapado ? xl - 8 : xl;
        K.el('path', Object.assign({ d: O.d([Q(XO, PUNTA), Q(x0, PUNTA + (y - PUNTA) * (x0 - XO) / o.so)], false) }, est, fuera || tapado ? { 'stroke-dasharray': '7 4' } : {}), R);
        if (fuera || tapado) { cruz(Q(x0, PUNTA + (y - PUNTA) * (x0 - XO) / o.so)); return; }
        pasan++;
        K.el('path', Object.assign({ d: O.d([Q(xl, y), Q(fin, trasLente(o, PUNTA, y, fin))], false) }, est), R);
        // imagen virtual: las prolongaciones hacia atrás se cortan detrás de la lente
        if (!o.real && isFinite(o.si) && o.xi > XO - 420) K.el('path', Object.assign({ d: O.d([Q(xl, y), Q(Math.max(o.xi, -20), trasLente(o, PUNTA, y, Math.max(o.xi, -20)))], false) }, est, { 'stroke-dasharray': '3 5', opacity: .7 }), R);
    });
    E.pasan = pasan;
    [[xl - f, 'F'], [xl + f, "F'"]].forEach(q => {
        if (q[0] < 0 || q[0] > 720) return;
        const a = Q(q[0], 0); K.el('circle', { cx: a[0], cy: a[1], r: 3.4, fill: col }, R);
        K.txt(R, a[0], a[1] + 21, q[1], { 'font-size': 16, 'font-weight': 700, 'font-style': 'italic', 'font-family': 'Georgia,serif', fill: col, 'text-anchor': 'middle' });
    });
}

// Recuadro: la pantalla vista de frente (o lo que se ve mirando por la lente)
function renderFrente(o, esc, b, brillo) {
    vaciar(capa.frente); vaciar(capa.mini);
    const el = K.el, T = s => i18n.t(s), osc = !E.sala, Wf = FR.w, Hf = FR.h, pxm = FR.px, f1 = n => n.toFixed(1);
    const gg = K.g(capa.frente, { transform: `translate(${FR.x},${FR.y})` });
    el('clipPath', { id: 'oFrC' }, gg).appendChild(el('rect', { x: 0, y: 0, width: Wf, height: Hf, rx: 10 }));
    el('rect', { x: 0, y: 0, width: Wf, height: Hf, rx: 10, fill: '#fff', filter: 'url(#kLupa)' }, gg);
    const cc = K.g(gg, { 'clip-path': 'url(#oFrC)' }), cx = Wf / 2, cy = Hf / 2 + 12;
    el('rect', { x: 0, y: 0, width: Wf, height: Hf, fill: osc ? '#14181c' : '#e3e8eb' }, cc);
    const forma = (p, k, color) => O.R.forEach(pol => el('path', { d: 'M' + pol.map(q => f1(cx + k * q[0] * pxm) + ' ' + f1(cy - k * (q[1] - PUNTA) * pxm)).join(' L') + ' Z', fill: color }, p));
    const fb = document.getElementById('oFrB');
    let titulo;
    if (E.mirar) {
        // mirando por la lente hacia la lámpara, con el ojo a 25 cm del vidrio
        titulo = 'Mirando por la lente, hacia la lámpara';
        const OJO = 250, rv = 26 * 2.9;
        el('rect', { x: 0, y: 0, width: Wf, height: Hf, fill: 'url(#nFrente)' }, cc);
        el('circle', { cx, cy, r: rv + 6, fill: '#0e1114', stroke: '#5d666e', 'stroke-width': 1 }, cc);
        el('clipPath', { id: 'oFrV' }, cc).appendChild(el('circle', { cx, cy, r: rv }));
        const v = K.g(cc, { 'clip-path': 'url(#oFrV)' });
        el('rect', { x: 0, y: 0, width: Wf, height: Hf, fill: '#101316' }, v);
        let k, sd;
        if (!o.real) { const d = isFinite(o.si) ? -o.si : 1e6; k = isFinite(o.si) ? o.m * OJO / (d + OJO) : OJO / o.so; sd = .01; }   // virtual: derecha y mayor
        else if (o.si < OJO - 40) { k = Math.max(-9, o.m * OJO / (OJO - o.si)); sd = Math.min(9, 260 / (OJO - o.si)); }                // real delante del ojo: invertida
        else { k = -9; sd = 14; }
        fb.setAttribute('stdDeviation', sd.toFixed(2));
        forma(K.g(v, { filter: 'url(#oFr)' }), k * 2.9 / pxm, '#fff1c8');
        // con la cartulina, la mitad de arriba del vidrio no deja ver nada
        if (E.tapa) { el('rect', { x: cx - rv, y: cy - rv, width: 2 * rv, height: rv, fill: '#0b0d0f' }, v); el('line', { x1: cx - rv, y1: cy, x2: cx + rv, y2: cy, stroke: '#3a4047', 'stroke-width': 1.5 }, v); }
        el('circle', { cx, cy, r: rv, fill: 'url(#vidrioCara)', opacity: .5 }, cc);
        el('circle', { cx: cx - rv * .35, cy: cy - rv * .4, r: rv * .28, fill: '#fff', opacity: .12, filter: 'url(#oBlur3)' }, cc);
    } else {
        titulo = 'La pantalla, mirando hacia la lámpara';
        const sq = 60 * pxm;
        el('rect', { x: cx - sq + 5, y: cy - sq + 7, width: 2 * sq, height: 2 * sq, fill: '#1c2b38', opacity: osc ? 0 : .2, filter: 'url(#oBlur3)' }, cc);
        el('rect', { x: cx - sq, y: cy - sq, width: 2 * sq, height: 2 * sq, fill: osc ? '#2b2f32' : '#f3f4f1', stroke: osc ? '#1f2326' : '#aab4bb', 'stroke-width': 1 }, cc);
        const rej = K.g(cc, { opacity: osc ? .3 : .9 });
        for (let q = -50; q <= 50; q += 10) {
            el('line', { x1: cx + q * pxm, y1: cy - 50 * pxm, x2: cx + q * pxm, y2: cy + 50 * pxm, stroke: q === 0 ? '#7d8a95' : '#cfd6dc', 'stroke-width': q === 0 ? .9 : .7 }, rej);
            el('line', { x1: cx - 50 * pxm, y1: cy + q * pxm, x2: cx + 50 * pxm, y2: cy + q * pxm, stroke: q === 0 ? '#7d8a95' : '#cfd6dc', 'stroke-width': q === 0 ? .9 : .7 }, rej);
        }
        el('clipPath', { id: 'oFrP' }, cc).appendChild(el('rect', { x: cx - sq, y: cy - sq, width: 2 * sq, height: 2 * sq }));
        const im = K.g(cc, { 'clip-path': 'url(#oFrP)', style: 'mix-blend-mode:' + (osc ? 'screen' : 'multiply') });
        // dentro de la zona nítida se ve igual de bien; al salir de ella el emborronado se nota desde el primer milímetro
        fb.setAttribute('stdDeviation', (b < UMBRAL ? .01 : .6 + b * pxm / 2.6).toFixed(2));
        forma(K.g(im, { filter: 'url(#oFr)', opacity: (osc ? brillo : .92 * brillo).toFixed(2) }), esc, osc ? '#fff4d2' : '#f0b443');
        if (osc && b < 12) forma(K.g(im, { filter: 'url(#oBlur8)', opacity: (.5 * brillo).toFixed(2) }), esc, '#fff4d2');
    }
    el('rect', { x: .5, y: .5, width: Wf - 1, height: Hf - 1, rx: 10, fill: 'none', stroke: '#55616b', 'stroke-width': 1.2 }, gg);
    el('rect', { x: 0, y: 0, width: Wf, height: 27, fill: osc || E.mirar ? 'rgba(20,24,28,.9)' : 'rgba(255,255,255,.92)', 'clip-path': 'url(#oFrC)' }, gg);
    K.txt(gg, Wf / 2, 18.5, T(titulo), { 'font-size': 13.5, 'font-weight': 700, 'text-anchor': 'middle', fill: osc || E.mirar ? '#f1f5f8' : '#14202b' });
    // línea que une el recuadro con la pieza que enseña
    const ps = O.P(E.mirar ? E.xl : E.xs, EJE + (E.mirar ? 54 : 60), 0);
    el('path', { d: `M${FR.x + Wf / 2} ${FR.y + Hf} L${(ps[0] + 6).toFixed(1)} ${(ps[1] - 14).toFixed(1)}`, fill: 'none', stroke: osc ? '#9fb1bf' : '#14202b', 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, capa.frente);
    // la R de la diapositiva, mirada desde el mismo lado, para comparar
    const mx = FR.x - 46, my = FR.y + 64, mg = K.g(capa.mini, { transform: `translate(${mx},${my})` });
    el('rect', { x: -27, y: -31, width: 54, height: 62, rx: 5, fill: '#141618', stroke: '#8d979f', 'stroke-width': 1 }, mg);
    O.R.forEach(pol => el('path', { d: 'M' + pol.map(q => f1(q[0] * 1.5) + ' ' + f1(18.75 - q[1] * 1.5)).join(' L') + ' Z', fill: '#fff1c8' }, mg));
    [T('la R de la'), T('diapositiva')].forEach((s, i) => K.txt(capa.mini, mx, my + 48 + 16 * i, s, { 'font-size': 13, 'font-weight': 650, fill: osc ? '#dfe7ec' : '#14202b', 'text-anchor': 'middle' }));
}

// El vidrio visto de canto: la luz se desvía dos veces, al entrar y al salir
function renderVidrio(o) {
    vaciar(capa.vidrio);
    if (E.sala || !E.niebla) return;
    const Rc = 100, tc = 9.4, k = 2.05, el = K.el;
    const L = K.lupa(capa.vidrio, { x: VID.x, y: VID.y, r: VID.r, titulo: i18n.t('EL VIDRIO, DE CANTO'), fondo: '#0c1116', contenido: (c, R) => {
        const caraI = y => -tc / 2 + (Rc - Math.sqrt(Rc * Rc - y * y)), caraD = y => tc / 2 - (Rc - Math.sqrt(Rc * Rc - y * y));
        const X = x => x * k * 2.2, Y = y => -y * k, top = E.tapa ? 0 : AP, n = 5;
        for (let i = 0; i < n; i++) {
            const ya = -AP + (top + AP) * i / (n - 1);
            const ent = x => PUNTA + (ya - PUNTA) * (o.so + x) / o.so, sal = x => ya + (-PUNTA / o.so - ya * o.inv) * x;
            const y1 = ent(caraI(ya)), y2 = sal(caraD(ya));
            el('path', { d: `M${X(-40)} ${Y(ent(-40))} L${X(caraI(y1))} ${Y(y1)} L${X(caraD(y2))} ${Y(y2)} L${X(40)} ${Y(sal(40))}`, fill: 'none', stroke: '#ffe7b0', 'stroke-width': 1.7, opacity: .95 }, c);
        }
        let d = '';
        for (let y = -26; y <= 26; y += 2) d += (d ? ' L' : 'M') + X(caraI(y)) + ' ' + Y(y);
        for (let y = 26; y >= -26; y -= 2) d += ' L' + X(caraD(y)) + ' ' + Y(y);
        el('path', { d: d + ' Z', fill: '#9fd2cb', 'fill-opacity': .32, stroke: '#cdeee9', 'stroke-width': 1.3 }, c);
        if (E.tapa) el('rect', { x: X(caraI(0)) - 9, y: Y(30), width: 3.5, height: Y(0) - Y(30), fill: '#3a4147', stroke: '#8d979f', 'stroke-width': .6 }, c);
    } });
    L.lastChild.setAttribute('fill', '#e6edf2'); L.lastChild.setAttribute('font-size', 13.5); L.lastChild.setAttribute('letter-spacing', 1);
}

// ── Vista ampliada del índice del jinete elegido ───────────
function xDe(que) { return que === 'lente' ? E.xl : que === 'pantalla' ? E.xs : XO; }
function renderLupa() {
    vaciar(capa.lupa); vaciar(capa.guia);
    const mm = xDe(E.sel), osc = !E.sala;
    const titulo = i18n.t({ lente: 'ÍNDICE DE LA LENTE ×6', pantalla: 'ÍNDICE DE LA PANTALLA ×6', objeto: 'ÍNDICE DE LA R ×6' }[E.sel]);
    const L = O.lupaIndice(capa.lupa, { x: LUPA.x, y: LUPA.y, r: LUPA.r, mm, z: LUPA.z, titulo });
    L.lastChild.setAttribute('fill', osc ? '#e6edf2' : '#14202b'); L.lastChild.setAttribute('letter-spacing', 1.1);
    const q = O.P(mm, 38, 39.5), col = osc ? '#cfd8df' : '#14202b';
    K.el('rect', { x: q[0] - 15, y: q[1] - 16, width: 30, height: 32, rx: 3, fill: 'none', stroke: col, 'stroke-width': 1.3 }, capa.guia);
    const a = Math.atan2(q[1] - LUPA.y, q[0] - LUPA.x);
    [-.38, .38].forEach((s, i) => K.el('line', { x1: LUPA.x + (LUPA.r + 9) * Math.cos(a + s), y1: LUPA.y + (LUPA.r + 9) * Math.sin(a + s), x2: q[0] + (i ? -15 : 15), y2: q[1] - 16, stroke: col, 'stroke-width': 1, opacity: .4 }, capa.guia));
}

function renderPulso(q) {
    vaciar(capa.pulso);
    if (!q) return;
    K.el('circle', { cx: q.x, cy: q.y, r: q.r || 30, fill: 'none', stroke: '#00a6d6', 'stroke-width': 3.5 }, capa.pulso);
}
