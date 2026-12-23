'use strict';
// ============================================================
//  Banco óptico: la lente convergente · práctica de laboratorio
//  Estado, óptica y manejo del banco. El dibujo está en banco.js
//  y el guion y el cuaderno, en cuaderno.js.
//
//  Criterio: nada de ruido oculto. La lente es delgada y cumple
//  1/d_o + 1/d_i = 1/f′. Lo que hace que cada medida baile es lo
//  mismo que en el laboratorio: la imagen no salta de borrosa a
//  nítida, hay unos milímetros en los que se ve igual de bien
//  (más cuanto más lejos se forma), y la regla se lee al milímetro.
//
//  La luz se dibuja sin atajos que alimenten ideas erróneas: de
//  cada punto de la R sale luz hacia todas partes (la que no entra
//  en el vidrio muere en la montura), es continua y no tres rayos,
//  se desvía en las dos caras del vidrio, y una imagen mayor es
//  menos luminosa.
// ============================================================

const CLAVE_TEMA = 'sim-practica-banco-optico-tema';
const CLAVE_CUADERNO = 'sim-practica-banco-optico-cuaderno';

// ── Estado ─────────────────────────────────────────────────
const E = {
    nivel: 'guiada', curso: 'eso', tema: 'claro', fijo: false, lente: null,
    xl: 265, xs: 600,                        // mm: índices de la lente y de la pantalla sobre la regla
    sala: true, niebla: false, tapa: false, rayos: false, mirar: false,
    sel: 'pantalla', pasan: null, aviso: null, panX: 0, bloqueado: false,
};
let ahora = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const guiada = () => E.nivel === 'guiada';

// ── Óptica ─────────────────────────────────────────────────
// Lente delgada. inv = 1/d_i: si es positiva, la luz de cada punto vuelve a juntarse (imagen real)
function optica() {
    const so = E.xl - XO, f = E.lente.f, inv = 1 / f - 1 / so, real = inv > 1e-6;
    const si = Math.abs(inv) < 1e-6 ? Infinity : 1 / inv;
    return { so, f, inv, real, si, xi: E.xl + si, m: -si / so };
}
// Diámetro (mm) de la mancha que deja en la pantalla la luz de un punto de la R
function borroso(xs) {
    const o = optica();
    return (E.tapa ? DL / 2 : DL) * Math.abs(1 - ((xs == null ? E.xs : xs) - E.xl) * o.inv);
}
function nitida() { return optica().real && borroso() < UMBRAL; }
// Tramo de la regla en el que la pantalla recoge la imagen nítida
function zonaNitida() {
    const o = optica();
    if (!o.real) return null;
    const d = UMBRAL * o.si / (E.tapa ? DL / 2 : DL);
    return { a: o.xi - d, b: o.xi + d, xi: o.xi, d };
}

// ── Parámetros del enlace ──────────────────────────────────
function buscarLente(id) { return LENTES_GUIADA.concat(LENTES_LIBRE).find(c => String(c.id) === String(id).toUpperCase()); }
function listaLentes() { return guiada() ? LENTES_GUIADA : LENTES_LIBRE; }
function nombreLente(l) { return i18n.t(l.guiada ? 'Lente {n}' : 'Lente n.º {n}', { n: l.id }); }
function leerParametros() {
    const p = new URLSearchParams(location.search);
    const pedida = p.get('lente') ? buscarLente(p.get('lente')) : null;
    if (p.get('nivel') === 'libre' || (pedida && !pedida.guiada && p.get('nivel') !== 'guiada')) E.nivel = 'libre';
    if (/^bach/i.test(p.get('curso') || '')) E.curso = 'bach';
    const lista = listaLentes();
    E.lente = pedida && lista.includes(pedida) ? pedida : guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
    E.fijo = p.get('fijo') === '1' && E.lente === pedida;
    let tema = p.get('tema');
    const valido = t => ['claro', 'oscuro', 'contraste'].includes(t);
    if (!valido(tema)) { try { tema = localStorage.getItem(CLAVE_TEMA); } catch (e) { tema = null; } }
    if (valido(tema)) E.tema = tema;
}
function rellenarLentes() {
    const sel = document.getElementById('select-lente');
    sel.innerHTML = '';
    listaLentes().forEach(c => { const o = document.createElement('option'); o.value = c.id; o.textContent = nombreLente(c); sel.appendChild(o); });
    sel.value = String(E.lente.id);
}
function enlaceClase() {
    const u = new URL(location.href), p = new URLSearchParams();
    if (i18n.lang !== 'es') p.set('lang', i18n.lang);
    p.set('nivel', E.nivel); p.set('curso', E.curso); p.set('lente', E.lente.id); p.set('fijo', 1);
    u.search = p.toString(); u.hash = '';
    return u.toString();
}

// ── El cuaderno se guarda solo ─────────────────────────────
// Una recarga sin querer o cerrar la pestaña no pueden costar media hora de medidas:
// el cuaderno guiado se guarda en el navegador y se recupera al volver a abrir la práctica.
function hayTrabajo() { return guiada() && (Object.values(CU.ok || {}).some(Boolean) || Object.values(CU.respOk || {}).some(Boolean)); }
let guardado = '';
function guardar() {
    if (!hayTrabajo()) return;
    const s = JSON.stringify({ v: 1, curso: E.curso, lente: E.lente.id, lang: i18n.lang, cu: CU,
        e: { xl: E.xl, xs: E.xs, sala: E.sala, niebla: E.niebla, tapa: E.tapa, rayos: E.rayos, mirar: E.mirar, sel: E.sel } });
    if (s === guardado) return;
    guardado = s;
    try { localStorage.setItem(claveCuaderno(E.curso, E.lente.id), s); localStorage.setItem(CLAVE_CUADERNO + '-ultimo', E.curso + '|' + E.lente.id); } catch (e) { /* sin almacenamiento */ }
}
// un cuaderno por curso y lente: abrir el enlace de otra lente no pisa el que estaba a medias
function claveCuaderno(curso, lente) { return CLAVE_CUADERNO + '-' + curso + '-' + lente; }
function olvidar() { guardado = ''; try { localStorage.removeItem(claveCuaderno(E.curso, E.lente.id)); } catch (e) { /* sin almacenamiento */ } }
// Lo guardado solo vale si es del mismo curso y la misma lente que pide el enlace (o si el enlace no pide nada)
function leerGuardado() {
    if (E.nivel !== 'guiada') return null;
    const p = new URLSearchParams(location.search);
    let curso = E.curso, lente = E.lente, d = null;
    try {
        if (!p.get('curso') && !p.get('lente')) {   // el enlace no pide nada: se sigue con lo último que se hizo
            const u = (localStorage.getItem(CLAVE_CUADERNO + '-ultimo') || '').split('|'), l = LENTES_GUIADA.find(q => String(q.id) === u[1]);
            if (['eso', 'bach'].includes(u[0]) && l) { curso = u[0]; lente = l; }
        }
        d = JSON.parse(localStorage.getItem(claveCuaderno(curso, lente.id)) || 'null');
    } catch (e) { d = null; }
    if (!d || d.v !== 1 || !d.cu || !d.e || d.curso !== curso || String(d.lente) !== String(lente.id)) return null;
    if (![d.e.xl, d.e.xs].every(Number.isFinite)) return null;
    d.lenteObj = lente;
    return d;
}
function recuperar(d) {
    CU = Object.assign(CU, d.cu, { guionAbierto: false });
    if (d.lang !== i18n.lang) { CU.tec = null; CU.tecGraf = null; }   // los mensajes guardados están en otro idioma
    ['sala', 'niebla', 'tapa', 'rayos', 'mirar'].forEach(k => { E[k] = !!d.e[k]; });
    if (E.curso === 'eso') E.rayos = false;
    E.xl = clamp(d.e.xl, XL_MIN, XS_MAX - SEP); E.xs = clamp(d.e.xs, E.xl + SEP, XS_MAX);
    if (['lente', 'pantalla', 'objeto'].includes(d.e.sel)) E.sel = d.e.sel;
    actualizarMandos(); actualizarInterfaz();
    aviso(i18n.t('Cuaderno recuperado: sigues donde lo dejaste. Para empezar de cero, pulsa ↺.'));
}
// Antes de borrar un cuaderno con trabajo se pregunta (con un cuadro propio: dentro de un marco, confirm() puede estar vetado)
function confirmarBorrado(hacer, cancelar) {
    if (!hayTrabajo() || document.querySelector('.velo-conf')) { if (!document.querySelector('.velo-conf')) hacer(); return; }
    const T = s => i18n.t(s), v = document.createElement('div'), antes = document.activeElement;
    v.className = 'velo-conf';
    v.innerHTML = `<div class="conf" role="alertdialog" aria-modal="true" aria-labelledby="conf-t" aria-describedby="conf-d"><p id="conf-t"><b>${T('¿Empezar de cero?')}</b></p><p id="conf-d">${T('Se borrará todo lo que llevas apuntado en el cuaderno.')}</p><div class="conf-bot"><button type="button" class="bot" data-c="no">${T('Seguir con mi cuaderno')}</button><button type="button" class="bot bot-lleno" data-c="si">${T('Borrar y empezar')}</button></div></div>`;
    const cerrar = si => { v.remove(); if (si) { olvidar(); hacer(); } else { if (cancelar) cancelar(); if (antes && antes.focus) antes.focus(); } };
    v.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) cerrar(b.dataset.c === 'si'); else if (e.target === v) cerrar(false); });
    v.addEventListener('keydown', e => {
        if (e.key === 'Escape') { e.stopPropagation(); cerrar(false); }
        if (e.key === 'Tab') { const bs = v.querySelectorAll('button'); e.preventDefault(); bs[document.activeElement === bs[0] ? 1 : 0].focus(); }
    });
    document.body.appendChild(v);
    v.querySelector('[data-c="no"]').focus();
}

// ── Empezar ────────────────────────────────────────────────
function reiniciar() {
    guardado = '';
    Object.assign(E, { xl: 265, xs: 600, sala: true, niebla: false, tapa: false, rayos: false, mirar: false, sel: 'pantalla', pasan: null, aviso: null });
    arrastre = null;
    cuadernoNuevo();
    dibujarBanco();
    prepararTeclasBanco();
    Object.keys(visto).forEach(k => delete visto[k]);
    pasoAnterior = -1;
    actualizarMandos();
    actualizarInterfaz();
}
function elegirLente(id) {
    E.lente = listaLentes().find(c => String(c.id) === String(id)) || E.lente;
    document.getElementById('select-lente').value = String(E.lente.id);
    reiniciar();
}

// ── Avisos y estado del banco ──────────────────────────────
function aviso(texto) { E.aviso = { txt: texto, t: ahora }; anunciar(texto); }
let ultimoAnuncio = '';
function anunciar(texto) {
    const a = document.getElementById('anuncio');
    a.textContent = texto === ultimoAnuncio ? texto + ' ' : texto;
    ultimoAnuncio = a.textContent;
}
function estadoBanco() {
    const T = (s, v) => i18n.t(s, v), o = optica();
    if (E.aviso) return [E.aviso.txt, 'aviso'];
    if (E.rayos && !o.real) return [T('Los rayos salen de la lente separándose. Sus prolongaciones hacia atrás, a trazos, se cortan en la imagen virtual.'), 'info'];
    if (E.rayos && E.pasan != null) return [T(E.pasan === 3 ? 'Pasan los tres rayos de los libros. Son solo tres de toda la luz que cruza el vidrio.' : E.pasan === 1 ? 'De los tres rayos de los libros solo pasa uno, y la imagen se forma igual: la hace toda la luz que cruza el vidrio.' : 'De los tres rayos de los libros pasan {n}, y la imagen se forma igual: la hace toda la luz que cruza el vidrio.', { n: E.pasan }), 'info'];
    if (E.mirar) return [(E.tapa ? T('La cartulina tapa la mitad de arriba del vidrio.') + ' ' : '') + T(o.real ? 'Por la lente se ve la R del revés y borrosa: el ojo está más allá de donde se forma la imagen.' : 'Por la lente se ve la R derecha y más grande. No está en ninguna pantalla: es una imagen virtual.'), 'info'];
    if (!o.real) return [T('La luz sale de la lente abriéndose: en la pantalla solo hay una mancha, esté donde esté.'), 'aviso'];
    if (zonaNitida().a > XS_MAX) return [T(o.so < 2 * o.f ? 'La imagen se forma más allá de donde llega la pantalla. Aleja la lente de la R.' : 'La imagen se forma más allá de donde llega la pantalla. Acerca la lente a la R.'), 'aviso'];
    // cerca de la imagen no se dice si está nítida: dónde empieza y dónde acaba lo decide quien mide, mirando
    if (borroso() < 3 * UMBRAL) return [T('La imagen está cerca: decide tú, mirando el recuadro, dónde empieza y dónde deja de verse nítida.'), 'info'];
    return [T(E.xs < o.xi ? 'Imagen borrosa: la luz todavía no se ha juntado' : 'Imagen borrosa: la luz ya se ha cruzado y vuelve a abrirse'), 'aviso'];
}
let chipAnterior = '';
function renderChip() {
    const chip = document.getElementById('chip');
    if (E.aviso && ahora - E.aviso.t > 5200) E.aviso = null;
    const e = estadoBanco(), clave = e.join('|');
    if (clave === chipAnterior) return;
    chipAnterior = clave;
    chip.hidden = false; chip.className = 'estado' + (e[1] ? ' ' + e[1] : ''); chip.textContent = e[0];
}

// ── Acciones sobre el material ─────────────────────────────
const medioMm = x => Math.round(x * 2) / 2;
function moverLente(x) {
    const max = Math.min(E.xs - SEP, XS_MAX - SEP);
    if (x > max + 3) aviso(i18n.t('El jinete de la lente choca con el de la pantalla: aparta antes la pantalla.'));
    if (x < XL_MIN - 3) aviso(i18n.t('El jinete de la lente choca con el de la diapositiva.'));
    E.xl = clamp(medioMm(x), XL_MIN, max);
}
function moverPantalla(x) {
    if (x < E.xl + SEP - 3) aviso(i18n.t('El jinete de la pantalla choca con el de la lente.'));
    if (x > XS_MAX + 3) aviso(i18n.t('El jinete de la pantalla ha llegado a su tope: no pasa de la marca {x} cm.', { x: i18n.num(XS_MAX / 10, 1) }));
    E.xs = clamp(medioMm(x), E.xl + SEP, XS_MAX);
}
function mover(que, x) { if (que === 'lente') moverLente(x); else if (que === 'pantalla') moverPantalla(x); }
function empujar(d) {
    if (E.sel === 'objeto') { aviso(i18n.t('La diapositiva está fija: elige la lente o la pantalla.')); return; }
    mover(E.sel, xDe(E.sel) + d);
    if (guiada()) CU.tocado[E.sel] = true;
    encuadrar(E.sel);
}
// En el móvil el banco se ve por partes: la vista se va sola a la parte en la que está la pieza
function encuadrar(que) {
    if (!que || !document.body.classList.contains('movil')) return;
    const px = O.P(xDe(que), 0, 0)[0], quiere = px > E.panX + 660 ? 206 : px < E.panX + 70 ? 0 : E.panX;
    if (quiere !== E.panX) { E.panX = quiere; ajustar(); actualizarMandos(); }
}
function alternar(que) {
    const T = s => i18n.t(s);
    if (que === 'sala') { E.sala = !E.sala; if (E.sala && E.niebla) E.niebla = false; anunciar(T(E.sala ? 'Luz de la sala encendida.' : 'Luz de la sala apagada.')); }
    else if (que === 'niebla') { E.niebla = !E.niebla; if (E.niebla && E.sala) E.sala = false; anunciar(T(E.niebla ? 'Niebla en el aire y sala a oscuras: se ve por dónde va la luz.' : 'Sin niebla.')); }
    else if (que === 'tapa') { E.tapa = !E.tapa; anunciar(T(E.tapa ? 'Cartulina negra puesta: tapa la mitad de arriba de la lente.' : 'Cartulina quitada.')); }
    else if (que === 'rayos') E.rayos = !E.rayos;
    else if (que === 'mirar') { E.mirar = !E.mirar; if (E.mirar) { E.sel = 'lente'; encuadrar('lente'); } }
    actualizarMandos();
}

function describirInstrumentos() {
    const T = (s, v) => i18n.t(s, v), o = optica();
    aviso([
        T('La R está en {x} cm.', { x: i18n.num(XO / 10, 1) }),
        T('Lente en {x} cm', { x: i18n.num(E.xl / 10, 1) }) + '.',
        T('Pantalla en {x} cm', { x: i18n.num(E.xs / 10, 1) }) + '.',
        o.real ? T(nitida() ? 'En la pantalla, la R se ve nítida, girada media vuelta y {k} veces la de la diapositiva.' : 'En la pantalla, la R se ve borrosa.', { k: i18n.num(Math.abs(o.m), 1) }) : T('En la pantalla solo hay una mancha de luz.'),
    ].join(' '));
}

// ── Bucle ──────────────────────────────────────────────────
const visto = {};
function cambia(clave, valor) { if (visto[clave] === valor) return false; visto[clave] = valor; return true; }
let previo = 0, pasoAnterior = -1, nTic = 0;
function tic(t) {
    ahora = t; previo = t;
    if (!E.bloqueado) {
        try {   // un fallo en el cuaderno no debe parar el banco
            if (guiada()) vigilar();
            const paso = pasoActual();
            if (paso !== pasoAnterior) { pasoAnterior = paso; actualizarInterfaz(); }
            if (objetoDelPaso() && cambia('encuadre', paso + objetoDelPaso())) encuadrar(objetoDelPaso());
            if (++nTic % 30 === 0) guardar();
        } catch (err) { console.error(err); }
        if (cambia('piezas', E.xl + '|' + E.xs)) renderPiezas();
        if (cambia('cart', E.tapa)) renderCartulina();
        if (cambia('luz', [E.xl, E.xs, E.sala, E.niebla, E.tapa, E.rayos, E.mirar, E.curso].join('|'))) renderLuz();
        if (cambia('lupa', E.sel + '|' + xDe(E.sel) + '|' + E.sala)) renderLupa();
        if (cambia('pulso', objetoDelPaso() + '|' + xDe(objetoDelPaso()))) renderPulso(posPulso(objetoDelPaso()));
    }
    renderChip();
    requestAnimationFrame(tic);
}
// Lo que el técnico ve hacer en el banco y cuenta para el guion
function vigilar() {
    const paso = pasoActual(), o = optica(), t = CU.tocado;
    const marca = k => { if (!t[k]) { t[k] = true; actualizarInterfaz(); } };
    if (paso === 4 && E.niebla && !E.sala && o.real && E.xs > o.xi + 40) marca('cruce');
    if (paso === 6 && E.tapa) marca('tapa');
    if (paso === 7) {
        if (o.so <= 76) marca('cerca');
        if (t.cerca && !o.real && E.mirar) marca('miro');
    }
}
// Objeto del banco que toca manejar en el paso guiado
function objetoDelPaso() {
    if (!guiada() || arrastre) return '';
    const paso = pasoActual(), t = CU.tocado;
    if (paso === 1 && E.sel !== 'objeto' && !t.objeto) return 'objeto';
    if (paso === 2 && !t.lente) return 'lente';
    if (paso === 3 && !t.pantalla3) return 'pantalla';
    return '';
}
function posPulso(q) {
    if (!q) return null;
    const p = O.P(xDe(q), 62, 38);
    return { x: p[0], y: p[1], r: 34 };
}

// ── Ratón, dedo y teclado ──────────────────────────────────
let arrastre = null;
function puntoBanco(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
}
function objetoEn(e) {
    const en = g => g && g.contains(e.target);
    if (en(capa.pantalla)) return 'pantalla';
    if (en(capa.lente)) return 'lente';
    if (en(capa.objeto)) return 'objeto';
    return '';
}
function elegir(que) {
    E.sel = que;
    if (guiada()) { CU.tocado[que] = true; if (que === 'pantalla' && pasoActual() === 3) CU.tocado.pantalla3 = true; }
}
function prepararPuntero() {
    const cont = document.getElementById('lienzo');
    cont.addEventListener('pointerdown', e => {
        if (E.bloqueado || e.button > 0 || arrastre) return;
        const q = puntoBanco(e), que = objetoEn(e);
        if (!que) return;
        elegir(que);
        arrastre = { que, dx: q.x - PXMM * xDe(que), x0: q.x, movido: false, id2: e.pointerId };
        try { cont.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
        cont.classList.add('cogiendo');
        e.preventDefault();
    });
    cont.addEventListener('pointermove', e => {
        const a = arrastre; if (!a || e.pointerId !== a.id2) return;
        const q = puntoBanco(e);
        if (!a.movido && Math.abs(q.x - a.x0) < 3) return;
        if (a.que === 'objeto') { if (!a.movido) aviso(i18n.t('La diapositiva está fija en el banco: se mueven la lente y la pantalla.')); a.movido = true; return; }
        a.movido = true;
        mover(a.que, (q.x - a.dx) / PXMM);
    });
    const fin = e => {
        const a = arrastre; if (!a || (e.pointerId != null && e.pointerId !== a.id2)) return;
        arrastre = null; cont.classList.remove('cogiendo');
        encuadrar(a.que);
        if (guiada()) actualizarInterfaz();
    };
    cont.addEventListener('pointerup', fin);
    cont.addEventListener('pointercancel', fin);
    // en el móvil, touch-action no basta dentro de un SVG: sin esto la página se desplaza y el gesto se cancela
    const coge = e => e.target.closest && e.target.closest('.coger');
    cont.addEventListener('touchstart', e => { if (coge(e)) e.preventDefault(); }, { passive: false });
    cont.addEventListener('touchmove', e => { if (arrastre) e.preventDefault(); }, { passive: false });
}
// Teclado, con el foco en cada jinete (se vuelve a preparar cada vez que se redibuja el banco)
function prepararTeclasBanco() {
    ['lente', 'pantalla'].forEach(que => {
        capa[que].addEventListener('focus', () => elegir(que));
        capa[que].addEventListener('keydown', e => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            elegir(que);
            mover(que, xDe(que) + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 10 : 1));
            e.preventDefault();
        });
    });
    capa.objeto.addEventListener('focus', () => elegir('objeto'));
    capa.objeto.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { elegir('objeto'); e.preventDefault(); } });
}

// ── Botones y cabecera ─────────────────────────────────────
const MANDOS = [['sala', '💡 Luz de la sala'], ['niebla', 'Niebla'], ['tapa', 'Cartulina'], ['rayos', 'Rayos de los libros'], ['mirar', 'Mirar por la lente']];
function actualizarMandos() {
    document.querySelectorAll('button[data-parte]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.parte === 'der') === (E.panX > 103)));
    document.querySelectorAll('button[data-mando]').forEach(b => b.setAttribute('aria-pressed', String(!!E[b.dataset.mando])));
}
function setNivel(n) {
    E.nivel = n;
    document.body.classList.toggle('nivel-guiada', n === 'guiada');
    document.body.classList.toggle('nivel-libre', n === 'libre');
    document.getElementById('nivel-guiada').setAttribute('aria-pressed', n === 'guiada');
    document.getElementById('nivel-libre').setAttribute('aria-pressed', n === 'libre');
}
function setCurso(c) {
    E.curso = c;
    document.body.classList.toggle('curso-eso', c === 'eso');
    document.body.classList.toggle('curso-bach', c === 'bach');
    document.getElementById('curso-eso').setAttribute('aria-pressed', c === 'eso');
    document.getElementById('curso-bach').setAttribute('aria-pressed', c === 'bach');
    if (c === 'eso') E.rayos = false;
}
function setTema(tema, guardar) {
    E.tema = tema;
    document.body.dataset.tema = tema;
    document.querySelectorAll('.menu-temas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tema === tema));
    if (guardar) { try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* sin almacenamiento */ } }
}
function actualizarInterfaz() {
    renderGuion();
    renderCuaderno();
    document.getElementById('libre-lente').textContent = nombreLente(E.lente);
}
function prepararControles() {
    const sel = document.getElementById('select-lente');
    rellenarLentes();
    sel.addEventListener('change', () => confirmarBorrado(() => elegirLente(sel.value), () => { sel.value = String(E.lente.id); }));
    sel.disabled = E.fijo;
    document.body.classList.toggle('fijo', E.fijo);
    const cambiarNivel = n => {
        if (E.nivel === n) return;
        confirmarBorrado(() => {
            setNivel(n);
            const lista = listaLentes();
            E.lente = guiada() ? lista[0] : lista[Math.floor(Math.random() * lista.length)];
            rellenarLentes(); reiniciar();
        });
    };
    document.getElementById('nivel-guiada').addEventListener('click', () => cambiarNivel('guiada'));
    document.getElementById('nivel-libre').addEventListener('click', () => cambiarNivel('libre'));
    // el convenio de signos cambia con el curso: se empieza un cuaderno nuevo
    const cambiarCurso = c => { if (E.curso === c) return; confirmarBorrado(() => { setCurso(c); reiniciar(); }); };
    document.getElementById('curso-eso').addEventListener('click', () => cambiarCurso('eso'));
    document.getElementById('curso-bach').addEventListener('click', () => cambiarCurso('bach'));
    document.getElementById('btn-reiniciar').addEventListener('click', () => confirmarBorrado(reiniciar));
    document.querySelectorAll('button[data-parte]').forEach(b => b.addEventListener('click', () => { E.panX = b.dataset.parte === 'der' ? 206 : 0; ajustar(); actualizarMandos(); }));

    // los botones del banco: sobre el dibujo en el ordenador, debajo de él en el móvil
    const html = MANDOS.map(m => `<button type="button" class="bot${m[0] === 'rayos' ? ' solo-bach' : ''}" data-mando="${m[0]}" aria-pressed="false">${i18n.t(m[1])}</button>`).join('');
    const T = s => i18n.t(s);
    document.getElementById('botones-banco').innerHTML = html;
    // de milímetro en milímetro, a los lados del rótulo de la vista ampliada (tabletas y pizarras no tienen flechas)
    document.getElementById('empuja-banco').innerHTML = `<button type="button" class="bot" data-empuja="-1" aria-label="${T('Mover un milímetro a la izquierda la pieza elegida')}">◀ 1 mm</button><button type="button" class="bot" data-empuja="1" aria-label="${T('Mover un milímetro a la derecha la pieza elegida')}">1 mm ▶</button>`;
    document.getElementById('botones-movil').innerHTML = html;
    document.querySelectorAll('button[data-mando]').forEach(b => b.addEventListener('click', () => alternar(b.dataset.mando)));
    document.querySelectorAll('button[data-empuja]').forEach(b => b.addEventListener('click', () => empujar(+b.dataset.empuja)));

    // menú de ajustes
    const menu = document.getElementById('menu-ajustes'), bAj = document.getElementById('btn-ajustes');
    const cerrar = () => { menu.hidden = true; bAj.setAttribute('aria-expanded', 'false'); };
    bAj.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; bAj.setAttribute('aria-expanded', String(!menu.hidden)); });
    document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target)) cerrar(); });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (!menu.hidden) { cerrar(); bAj.focus(); } else cerrarGrafica();
    });
    menu.querySelectorAll('.menu-temas button').forEach(b => b.addEventListener('click', () => setTema(b.dataset.tema, true)));
    document.getElementById('btn-azar').addEventListener('click', () => { cerrar(); confirmarBorrado(() => { const l = listaLentes().filter(m => m !== E.lente); elegirLente(l[Math.floor(Math.random() * l.length)].id); }); });
    document.getElementById('btn-describir').addEventListener('click', () => { describirInstrumentos(); cerrar(); });
    document.getElementById('btn-enlace').addEventListener('click', () => {
        const url = enlaceClase(), nota = document.getElementById('nota-enlace');
        const hecho = () => { nota.textContent = i18n.t('Enlace copiado.'); anunciar(i18n.t('Enlace copiado.')); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(hecho, () => { nota.textContent = url; });
        else nota.textContent = url;
    });
    document.getElementById('btn-pantalla').addEventListener('click', () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    });
    const sello = document.getElementById('sello');
    if (['en', 'ca', 'eu', 'gl', 'va', 'pt'].includes(i18n.lang)) sello.href = 'https://simulaciencia.es/' + i18n.lang + '/';

    // pestañas del móvil
    const pest = p => {
        document.body.dataset.pestana = p;
        document.getElementById('tab-guion').setAttribute('aria-selected', p === 'guion');
        document.getElementById('tab-cuaderno').setAttribute('aria-selected', p === 'cuaderno');
    };
    document.getElementById('tab-guion').addEventListener('click', () => pest('guion'));
    document.getElementById('tab-cuaderno').addEventListener('click', () => pest('cuaderno'));
    pest('cuaderno');
}

// ── Tamaño: el diseño de 1366 × 768 se escala entero ───────
function ajustar(sinTransicion) {
    const raiz = document.documentElement;
    const vw = Math.min(window.innerWidth, raiz.clientWidth || window.innerWidth), vh = Math.min(window.innerHeight, raiz.clientHeight || window.innerHeight), b = document.body;
    const app = document.getElementById('app'), banco = document.getElementById('banco'), esc = document.getElementById('escenario');
    // Móvil girado (apaisado y con poco alto): el banco entero a la izquierda, a todo el alto,
    // y el guion y el cuaderno a la derecha con su propio desplazamiento
    const apaisado = vw >= 700 && vh <= 560 && vw > vh;
    const modo = apaisado ? 'apaisado' : vw < 700 ? 'movil' : vw < 1000 ? 'apilado' : 'escritorio';
    b.classList.toggle('escritorio', modo === 'escritorio');
    b.classList.toggle('apilado', modo === 'apilado' || modo === 'movil');
    b.classList.toggle('apaisado', modo === 'apaisado');
    banco.style.width = '';
    b.classList.toggle('movil', modo === 'movil');
    esc.style.transition = sinTransicion === true ? 'none' : '';
    if (modo === 'apaisado') {
        app.style.height = ''; app.style.transform = '';
        const cab = app.querySelector('.cabecera');
        const ew = esc.offsetWidth || 946, eh = esc.offsetHeight || 692;
        const s = Math.max(0.2, Math.min((vh - (cab ? cab.offsetHeight : 44) - 14) / eh, vw * 0.62 / ew));
        esc.style.transform = `scale(${s})`;
        banco.style.width = (ew * s) + 'px';
        banco.style.height = (eh * s) + 'px';
        return;
    }
    if (modo === 'escritorio') {
        const s = Math.min(vw / 1366, vh / 768);
        app.style.height = (vh / s) + 'px';
        app.style.transform = `translate(${Math.max(0, (vw - 1366 * s) / 2)}px, 0) scale(${s})`;
        esc.style.transform = ''; banco.style.height = '';
    } else {
        app.style.height = ''; app.style.transform = '';
        const bw = banco.clientWidth;
        if (modo === 'movil') {
            // El banco se ve por partes (740 de sus 946 unidades de ancho)
            const s = bw / 740;
            esc.style.transform = `scale(${s}) translate(${-E.panX}px, 0)`;
            banco.style.height = 640 * s + 'px';
        } else {
            const s = bw / W;
            esc.style.transform = `scale(${s})`;
            banco.style.height = (H * s) + 'px';
        }
    }
}

// ── Arranque ───────────────────────────────────────────────
function arrancar() {
    leerParametros();
    const previoGuardado = leerGuardado();
    if (previoGuardado) { E.curso = previoGuardado.curso; E.lente = previoGuardado.lenteObj; }
    setNivel(E.nivel);
    setCurso(E.curso);
    setTema(E.tema, false);
    cuadernoNuevo();
    prepararControles();
    prepararCuaderno();
    ajustar();
    reiniciar();
    if (previoGuardado) recuperar(previoGuardado);
    prepararPuntero();
    window.addEventListener('pagehide', guardar);
    document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); });
    window.addEventListener('resize', () => ajustar());
    previo = performance.now();
    requestAnimationFrame(tic);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
