'use strict';
// ============================================================
//  Guion de la práctica y cuaderno de laboratorio (nivel guiado)
//  El alumno escribe cada valor y la práctica lo comprueba como
//  lo haría un técnico que está mirando el banco: si lo que
//  apunta es lo que marca el índice del jinete, si la pantalla
//  está de verdad en el borde de la zona nítida y si ha
//  confundido la marca de la regla con una distancia.
//  En la ESO las distancias se apuntan en positivo (d_o, d_i);
//  en Bachillerato, con el convenio DIN (s negativa, s′ positiva).
// ============================================================

const PASOS = [
    ['Leer en qué marca de la regla está la R', 'Toca el jinete de la diapositiva: la vista ampliada enseña su línea roja sobre la regla. Todas las distancias saldrán de restar marcas.'],
    ['Poner la lente a 20,0 cm de la R', 'Arrastra el jinete de la lente (con las flechas va de milímetro en milímetro). Apunta en qué marca queda y a qué distancia está de la R.'],
    ['Buscar la imagen nítida con la pantalla', 'Mueve la pantalla despacio. La imagen no salta de borrosa a nítida: apunta la primera marca en la que se ve nítida y la última. La imagen está en medio.'],
    ['Mirar cómo es la imagen', 'Compárala con la R de la diapositiva. Después apaga la luz de la sala, echa niebla y mira por dónde va la luz.'],
    ['Repetir con cuatro distancias más', 'Con la lente entre 14 y 36 cm de la R, bien repartidas. Cada vez, vuelve a buscar la imagen.'],
    ['Tapar la mitad de arriba de la lente', 'Con la imagen nítida en la pantalla, pon la cartulina y mira qué cambia.'],
    ['Acercar la lente a 7 cm de la R', 'Busca la imagen con la pantalla por todo el banco. Después pulsa «Mirar por la lente».'],
    ['Representar 1/<em>d</em><sub>i</sub> frente a 1/<em>d</em><sub>o</sub> y trazar la recta', 'Abre la gráfica: mira primero las distancias y pasa después a sus inversos.'],
    ['Calcular la distancia focal y la potencia', 'La recta corta el eje vertical en 1/<em>f′</em>. La potencia es ese mismo número, en dioptrías.'],
    ['Reto: acertar dónde saldrá la imagen', 'Con tu <em>f′</em>, calcula dónde se formará la imagen con la lente a 18,0 cm de la R. Después compruébalo en el banco.'],
];
const PASOS_BACH = {
    7: ['Representar 1/<em>s′</em> frente a 1/<em>s</em> y ajustar la recta', 'Abre la gráfica: mira primero las distancias, pasa a sus inversos y ajusta por mínimos cuadrados.'],
    8: ['Calcular la distancia focal y la potencia', 'La ordenada en el origen es 1/<em>f′</em>. La potencia es ese mismo número, en dioptrías.'],
    9: ['Reto: medir <em>f′</em> por el método de Bessel', 'Con la pantalla fija a 50,0 cm de la R hay dos posiciones de la lente que dan imagen nítida. <em>f′</em> = (<em>D</em>² − <em>d</em>²) / (4·<em>D</em>).'],
};
const N_PASOS = PASOS.length;
const FILAS = ['r1', 'r2', 'r3', 'r4', 'r5'];
const D_RETO = 180, D_BESSEL = 500;       // mm

let CU = { tocado: {} };
function cuadernoNuevo() {
    CU = { txt: {}, uni: {}, val: {}, ok: {}, tec: null, resp: { ori: null, sin: null, media: null, virt: null }, respOk: {},
        recta: { b: 6 }, rectaOk: false, tecGraf: null, modo: 'd', terminado: false, guionAbierto: false, tocado: {},
        fallos: {}, respHist: { ori: [], sin: [], media: [], virt: [] }, probado: {} };   // para el profesor: qué hubo que corregir
    cerrarGrafica();
}
const esBach = () => E.curso === 'bach';
const filaHecha = r => !!CU.ok['di_' + r];

function pasoActual() {
    if (E.nivel !== 'guiada') return 0;
    const o = CU.ok, q = CU.respOk;
    if (!o.R) return 1;
    if (!(o.xl_r1 && o.do_r1)) return 2;
    if (!o.di_r1) return 3;
    if (!(q.ori && q.sin)) return 4;
    if (!FILAS.every(filaHecha)) return 5;
    if (!q.media) return 6;
    if (!q.virt) return 7;
    if (!CU.rectaOk) return 8;
    if (!(o.f && o.P)) return 9;
    if (!(esBach() ? o.fb : o.reto)) return 10;
    return 11;
}

// ── Guion ──────────────────────────────────────────────────
function renderGuion() {
    if (E.nivel !== 'guiada') return;
    const a = pasoActual() - 1, completo = a >= N_PASOS;
    const P = i => (esBach() && PASOS_BACH[i]) || PASOS[i];
    const li = i => `<li class="ahora" aria-current="step"><i>${i + 1}</i><div><b>${i18n.t(P(i)[0])}</b><span>${i18n.t(P(i)[1])}</span></div></li>`;
    document.getElementById('lista-pasos').innerHTML = PASOS.map((p, i) => i < a
        ? `<li class="hecho"><i aria-hidden="true">✓</i><span class="sr-only">${i18n.t('Hecho:')} </span>${i18n.t(P(i)[0])}</li>`
        : i === a ? li(i) : `<li><i>${i + 1}</i>${i18n.t(P(i)[0])}</li>`).join('');
    const nota = document.getElementById('guion-paso');
    nota.textContent = completo ? '✓ ' + i18n.t('{n} de {n}', { n: N_PASOS }) : i18n.t('Paso {a} de {n}', { a: a + 1, n: N_PASOS });
    nota.classList.toggle('completo', completo);
    document.getElementById('guion-cab').setAttribute('aria-expanded', String(CU.guionAbierto));
    document.getElementById('guion-cuerpo').hidden = !CU.guionAbierto;
    const plegado = document.getElementById('guion-plegado');
    plegado.hidden = CU.guionAbierto || completo;
    plegado.innerHTML = completo ? '' : li(a);
}

// ── Leer lo que escribe el alumno ──────────────────────────
function leerNumero(texto) {
    // se admite lo que de verdad se escribe: 33'5, +33,5 y el menos que el teclado del móvil convierte en raya
    const m = /^(-?\d+(?:[.,]\d+)?)$/.exec(String(texto || '').trim().replace(/[−–—‐‑]/g, '-').replace(/\s+/g, '').replace(/^\+/, '').replace(/['’´`]/, ','));
    if (!m) return null;
    const num = m[1].replace(',', '.');
    return { x: parseFloat(num), dec: num.includes('.') ? num.split('.')[1].length : 0 };
}
const U_LARGAS = { centímetros: 'cm', centimetros: 'cm', centímetro: 'cm', centimetro: 'cm', cms: 'cm', centimetres: 'cm', centimetre: 'cm', centimeters: 'cm', centimeter: 'cm', centímetres: 'cm', centímetre: 'cm', zentimetro: 'cm', zentimetroak: 'cm',
    milímetros: 'mm', milimetros: 'mm', milímetro: 'mm', milimetro: 'mm', mms: 'mm', millimetres: 'mm', millimetre: 'mm', millimeters: 'mm', millimeter: 'mm', 'mil·límetres': 'mm', milimetroak: 'mm', mts: 'm', metroak: 'm' };
function unidad(texto) {
    const u = String(texto || '').toLowerCase().replace(/[\s*.×()]/g, '').replace(/[−⁻]/g, '-').replace('¹', '1').replace('^', '');
    return U_LARGAS[u] || U_LARGAS[u.replace(/·/g, '')] || u.replace(/·/g, '').replace(/^(1\/)?(metros|metro|metres|metre|meters|meter)/, '$1m');
}
const U_POT = ['d', 'dioptrías', 'dioptrias', 'dioptría', 'dioptria', 'dioptres', 'dioptre', 'diopters', 'diopter', 'diòptries', 'diòptria', 'dioptries', 'dioptriak', 'dpt', 'm-1', '1/m'];
const n1 = v => i18n.num(v, 1), n2 = v => i18n.num(v, 2), n3 = v => i18n.num(v, 3);
const cm = mm => n1(mm / 10);                       // milímetros escritos en centímetros con una décima
const sinHtml = s => String(s).replace(/<[^>]+>/g, '');
// símbolos de las dos distancias según el curso
const S_O = () => esBach() ? '<i>s</i>' : '<i>d</i><sub>o</sub>';
const S_I = () => esBach() ? '<i>s′</i>' : '<i>d</i><sub>i</sub>';

// Comprueba una marca leída en la regla (en cm) contra el índice de un jinete
function revisarLectura(e, real, que) {
    const T = (s, v) => i18n.t(s, v), mm = e.x * 10;
    if (Math.abs(mm - real) > .6) {
        if (Math.abs(Math.abs(mm - real) - 10) < .6) return T('Te has ido un centímetro: cuenta bien los números de la regla en la vista ampliada.');
        return T({ lente: 'No coincide con el índice de la lente. Toca su jinete y lee en la vista ampliada dónde cae la línea roja.', pantalla: 'No coincide con el índice de la pantalla. Toca su jinete y lee en la vista ampliada dónde cae la línea roja.', objeto: 'No coincide con el índice de la diapositiva. Toca su jinete y lee en la vista ampliada dónde cae la línea roja.' }[que]);
    }
    if (e.dec === 0) return T('Faltan cifras: la regla da milímetros. Escribe también la décima de centímetro.');
    if (e.dec > 2) return T('Sobran cifras: con esta regla no se aprecia menos de medio milímetro.');
    return '';
}

let pintando = false;
// «33,5 cm» en la casilla del número: la unidad pasa a su casilla (o se quita, si es la de la cabecera de la tabla)
function repartir(id) {
    let texto = (CU.txt[id] || '').trim();
    if (/^[-+−–—]?\s*\d+['’´`]\d+/.test(texto)) texto = CU.txt[id] = texto.replace(/['’´`]/, ',');   // 33'5 se apunta como 33,5
    const pegada = /^(.*\d)\s*([a-zA-Zµíá]{1,12})\.?$/.exec(texto);
    if (pegada) {
        if (['R', 'f', 'P', 'fb'].includes(id)) { if (!(CU.uni[id] || '').trim() || unidad(CU.uni[id]) === unidad(pegada[2])) { CU.uni[id] = pegada[2]; texto = CU.txt[id] = pegada[1]; } }
        else if (unidad(pegada[2]) === 'cm') texto = CU.txt[id] = pegada[1];
    }
    return texto;
}
function comprobar(id) {
    let texto = (CU.txt[id] || '').trim();
    if (pintando || !texto || CU.ok[id]) return;
    const T = (s, v) => i18n.t(s, v), bach = esBach();
    const bien = msg => { CU.ok[id] = true; CU.tec = { tipo: 'bien', msg }; };
    const revisa = msg => { CU.ok[id] = false; CU.tec = { tipo: 'revisa', msg }; CU.fallos[id] = (CU.fallos[id] || 0) + 1; };
    texto = repartir(id);
    CU.probado[id] = (CU.txt[id] || '') + '|' + (CU.uni[id] || '');
    const hecho = () => { renderGuion(); renderCuaderno(true); if (CU.tec) anunciar((CU.tec.tipo === 'bien' ? '' : T('Revisa:') + ' ') + sinHtml(CU.tec.msg)); };
    const e = leerNumero(texto), conUnidad = ['R', 'f', 'P', 'fb'].includes(id), u = unidad(CU.uni[id]);
    if (!e) { revisa(T(conUnidad ? 'En la primera casilla escribe solo el número, por ejemplo {ej}. La unidad va en la casilla de al lado.' : 'Escribe solo el número, por ejemplo {ej}. La unidad ya está en la cabecera de la tabla.', { ej: n1(34.6) })); return hecho(); }
    if (conUnidad && !u) { revisa(T('Falta la unidad: un número sin unidad no dice qué has medido. Escríbela en la casilla de al lado.')); return hecho(); }
    const x = e.x, m = /^(xl|do|a|b|di)_(r\d)$/.exec(id);

    if (id === 'R') {
        const f = { cm: 10, mm: 1, m: 1000 }[u];
        if (!f) { revisa(T('Mira la unidad: una posición en la regla se da en centímetros (cm), milímetros (mm) o metros (m).')); return hecho(); }
        const pega = revisarLectura({ x: x * f / 10, dec: e.dec - (f === 1 ? -1 : f === 1000 ? 2 : 0) }, XO, 'objeto');
        if (pega) revisa(pega);
        else { CU.val.R = XO; bien(T('La R está en la marca {x} cm, no en el cero de la regla. Por eso las distancias no se leen directamente: salen de restar dos marcas.', { x: cm(XO) })); }
    } else if (m && m[1] === 'xl') {
        const r = m[2], so = E.xl - XO, pega = revisarLectura(e, E.xl, 'lente');
        const otras = FILAS.filter(k => k !== r && CU.ok['xl_' + k]).map(k => CU.val['xl_' + k]);
        if (pega) revisa(pega);
        else if (r === 'r1' && Math.abs(so - 200) > 1) revisa(T('Bien leído, pero así la lente está a {d} cm de la R y tiene que quedar a 20,0 cm. ¿En qué marca de la regla es eso?', { d: cm(so) }));
        else if (r !== 'r1' && (so < 139.5 || so > 360.5)) revisa(T('Bien leído, pero deja la lente entre 14 y 36 cm de la R: ahora está a {d} cm.', { d: cm(so) }));
        else if (otras.some(v => Math.abs(v - E.xl) < 30)) revisa(T('Bien leído, pero se parece mucho a una distancia que ya tienes. Cámbiala al menos 3 cm.'));
        else if (otras.length === 4 && Math.max(E.xl, ...otras) - Math.min(E.xl, ...otras) < 120) revisa(T('Bien leído, pero tus cinco distancias se parecen demasiado. Para que la recta se vea bien, esta tiene que ser mucho más corta o mucho más larga.'));
        else { CU.val[id] = E.xl; bien(T('Posición de la lente apuntada. Ahora calcula a qué distancia queda de la R.')); }
    } else if (m && m[1] === 'do') {
        const xl = CU.val['xl_' + m[2]], so = xl - XO, mm = Math.abs(x) * 10;
        if (Math.abs(mm - xl) < .6 && Math.abs(mm - so) > .6) revisa(T('Esa es la marca de la regla en la que está la lente. La distancia es lo que hay desde la R ({r} cm) hasta la lente: resta.', { r: cm(XO) }));
        else if (Math.abs(mm - so) > .6) revisa(T('Repasa la resta: marca de la lente ({a} cm) menos marca de la R ({r} cm).', { a: cm(xl), r: cm(XO) }));
        else if (bach && x > 0) revisa(T('El número está bien, pero falta el signo. En el convenio DIN las distancias se miden desde la lente y hacia la izquierda son negativas: la R está a su izquierda.'));
        else if (!bach && x < 0) revisa(T('Sin signo: aquí las dos distancias se apuntan en positivo.'));
        else if (e.dec === 0) revisa(T('Faltan cifras: la regla da milímetros. Escribe también la décima de centímetro.'));
        else { CU.val[id] = so; bien(T('Distancia apuntada. Ahora busca la imagen con la pantalla: la primera marca en la que se ve nítida.')); }
    } else if (m && (m[1] === 'a' || m[1] === 'b')) {
        const r = m[2], xl = CU.val['xl_' + r], z = zonaNitida(), xs = E.xs, ini = m[1] === 'a';
        const pega = revisarLectura(e, xs, 'pantalla');
        if (E.tapa) revisa(T('Quita antes la cartulina: con media lente tapada la zona nítida cambia.'));
        else if (Math.abs(E.xl - xl) > .3) revisa(T('Has movido la lente desde que apuntaste su posición. Vuelve a dejarla en {x} cm.', { x: cm(xl) }));
        else if (pega) revisa(pega);
        else if (!z) revisa(T('Con la lente ahí no se forma imagen en la pantalla.'));
        else if (ini && xs < z.a - 1) revisa(T('Ahí la imagen todavía se ve borrosa. Aleja la pantalla de la lente poco a poco, hasta la primera marca en la que se vea nítida.'));
        else if (ini && xs > z.b) revisa(T('Te has pasado: ahí ya ha vuelto a emborronarse. Acerca la pantalla a la lente hasta la primera marca en la que se ve nítida.'));
        else if (ini && xs > z.a + 2.5) revisa(T('Ahí se ve nítida, pero no es donde empieza. Acerca la pantalla a la lente hasta que se emborrone y apunta la primera marca buena.'));
        else if (!ini && xs > z.b + 1) revisa(T('Ahí ya se ve borrosa. Acerca la pantalla hasta la última marca en la que se vea nítida.'));
        else if (!ini && xs < z.a) revisa(T('Ahí todavía no ha llegado a verse nítida. Sigue alejando la pantalla.'));
        else if (!ini && xs < z.b - 2.5) revisa(T('Ahí se ve nítida, pero la zona nítida sigue un poco más. Aleja la pantalla hasta que se emborrone y apunta la última marca buena.'));
        else {
            CU.val[id] = xs;
            if (ini) bien(T('Primer borde apuntado. Sigue alejando la pantalla hasta la última marca en la que se vea nítida.'));
            else bien(T('La zona nítida mide {w} mm. La imagen está en su centro: calcula a qué distancia de la lente queda.', { w: i18n.num(xs - CU.val['a_' + r], Number.isInteger(xs - CU.val['a_' + r]) ? 0 : 1) }));
        }
    } else if (m && m[1] === 'di') {
        const r = m[2], xl = CU.val['xl_' + r], a = CU.val['a_' + r], b = CU.val['b_' + r], c = (a + b) / 2, esp = c - xl, mm = Math.abs(x) * 10, V = { i: S_I() };
        if (Math.abs(mm - c) < .6) revisa(T('Esa es la marca de la regla en la que está la imagen. {i} es la distancia desde la lente: réstale la marca de la lente ({x} cm).', { i: S_I(), x: cm(xl) }));
        else if (Math.abs(mm - (c - XO)) < .6) revisa(T('Has restado la marca de la R. {i} se cuenta desde la lente, que está en {x} cm.', { i: S_I(), x: cm(xl) }));
        else if (Math.abs(mm - esp) > .6 && (Math.abs(mm - (a - xl)) < .3 || Math.abs(mm - (b - xl)) < .3)) revisa(T('Has usado un borde de la zona nítida. La imagen está en el centro: a mitad de camino entre {a} y {b} cm.', { a: cm(a), b: cm(b) }));
        else if (Math.abs(mm - esp) > .6) revisa(T('Repasa la cuenta: centro de la zona nítida ({c} cm) menos marca de la lente ({x} cm).', { c: n2(c / 10), x: cm(xl) }));
        else if (x < 0) revisa(T('Sin signo menos: la imagen queda a la derecha de la lente.'));
        else if (e.dec === 0) revisa(T('Faltan cifras: escribe también la décima de centímetro.'));
        else {
            CU.val[id] = mm;
            const h = n1((b - a) / 2);
            if (r === 'r1') bien(T('{i} = {v} cm, con una duda de ± {h} mm: media zona nítida.', Object.assign(V, { v: i18n.num(mm / 10, e.dec), h })));
            else if (FILAS.every(k => k === r || filaHecha(k))) bien(T('Ya tienes cinco parejas de distancias. Fíjate: cuanto más cerca está la R de la lente, más lejos se forma la imagen.'));
            else bien(T('Apuntado, con una duda de ± {h} mm. Cambia la lente de sitio para la siguiente medida.', { h }));
        }
    } else if (id === 'f') {
        const f = { cm: 1, mm: .1, m: 100 }[u], esp = 100 / CU.val.b;
        if (!f) revisa(T('Mira la unidad: la distancia focal es una longitud. Escríbela en centímetros (cm), milímetros (mm) o metros (m).'));
        else {
            const v = x * f;
            if (Math.abs(x - CU.val.b) < .011 && Math.abs(v - esp) > .051) revisa(T('Ese es el corte con el eje, que es 1/<i>f′</i>. La distancia focal es su inverso.'));
            else if (Math.abs(v * 100 - esp) < .006 * esp || Math.abs(v / 100 - esp) < .006 * esp) revisa(T('Repasa las unidades: 1 / ({b} m⁻¹) sale en metros.', { b: n2(CU.val.b) }));
            else if (Math.abs(v - esp) > Math.max(.006 * esp, .051)) revisa(T('Repasa la cuenta: <i>f′</i> = 1 / ({b} m⁻¹).', { b: n2(CU.val.b) }));
            else if (e.dec + (f === .1 ? 1 : f === 100 ? -2 : 0) < 1) revisa(T('Faltan cifras: escribe <i>f′</i> con una décima de centímetro.'));
            else { CU.val.f = v; bien(T('<i>f′</i> = {f} cm. Ahora la potencia de la lente.', { f: n2(v) })); }
        }
    } else if (id === 'P') {
        const esp = CU.val.b;
        if (!U_POT.includes(u)) revisa(T(u === 'cm' || u === 'm' || u === 'mm' ? 'Eso es una unidad de longitud. La potencia se mide en dioptrías (D), que son m⁻¹.' : 'Mira la unidad: la potencia se mide en dioptrías (D), que son m⁻¹.'));
        else if (Math.abs(x - 1 / CU.val.f) < .002) revisa(T('Para que salga en dioptrías, la distancia focal tiene que ir en metros: {f} cm son {m} m.', { f: n2(CU.val.f), m: n3(CU.val.f / 100) }));
        else if (Math.abs(x - esp) > .012 * esp && Math.abs(x - 100 / CU.val.f) > .012 * esp) revisa(T('Repasa la cuenta: <i>P</i> = 1 / <i>f′</i>, con <i>f′</i> en metros.'));
        else { CU.val.P = x; CU.terminado = true; bien(T('Potencia: {p} dioptrías. Es lo que pone en la receta de unas gafas: a más dioptrías, menos distancia focal y más desvía la lente la luz.', { p: n1(x) })); }
    } else if (id === 'pd') {
        const esp = 1 / (1 / CU.val.f - 10 / D_RETO);
        if (Math.abs(x - esp) > .012 * esp) revisa(T('Repasa la cuenta: 1/{i} = 1/<i>f′</i> − 1/{o}, con tu <i>f′</i> = {f} cm y {o} = 18,0 cm.', { i: S_I(), o: S_O(), f: n2(CU.val.f) }));
        else { CU.val.pd = x; bien(T('Eso dice tu <i>f′</i>. ¿En qué marca de la regla hay que poner entonces la pantalla?')); }
    } else if (id === 'pp') {
        const esp = (XO + D_RETO) / 10 + CU.val.pd;
        if (Math.abs(x - esp) > .06) revisa(T('La pantalla va donde se forma la imagen: marca de la lente ({a} cm) más la distancia que has calculado.', { a: cm(XO + D_RETO) }));
        else { CU.val.pp = Math.round(x * 20) / 2; bien(T('Ahora al banco: lente en {a} cm, pantalla en {b} cm, y pulsa «Comprobar en el banco».', { a: cm(XO + D_RETO), b: cm(CU.val.pp) })); }
    } else if (id === 'b1' || id === 'b2') {
        const pega = revisarLectura(e, E.xl, 'lente'), o = optica();
        if (Math.abs(E.xs - XO - D_BESSEL) > .6) revisa(T('La pantalla tiene que estar a 50,0 cm de la R: en la marca {x} cm. Déjala ahí y mueve solo la lente.', { x: cm(XO + D_BESSEL) }));
        else if (E.tapa) revisa(T('Quita antes la cartulina.'));
        else if (pega) revisa(pega);
        else if (!nitida()) revisa(T('Con la lente ahí la imagen no está nítida. Muévela despacio hasta que lo esté.'));
        else if (id === 'b2' && Math.abs(E.xl - CU.val.b1) < 30) revisa(T('Esa es la misma posición de antes. Hay otra, lejos de esta, en la que la imagen también se ve nítida.'));
        else if (Math.abs(E.xl - tramoLente().c) > 1.5) revisa(T('Ahí se ve nítida, pero la lente puede moverse varios milímetros sin que deje de estarlo: va de {a} a {b} cm. Déjala en el centro de ese tramo.', { a: cm(tramoLente().a), b: cm(tramoLente().b) }));
        else {
            CU.val[id] = E.xl;
            bien(T(id === 'b1' ? (Math.abs(o.m) > 1 ? 'Primera posición: la imagen es mayor que la R. Busca la otra, en la que es menor.' : 'Primera posición: la imagen es menor que la R. Busca la otra, en la que es mayor.')
                : 'Segunda posición. La lente se ha movido <i>d</i> = {d} cm entre una y otra. Calcula <i>f′</i>.', { d: cm(Math.abs(E.xl - CU.val.b1)) }));
        }
    } else if (id === 'fb') {
        const f = { cm: 1, mm: .1, m: 100 }[u], D = D_BESSEL / 10, d = Math.abs(CU.val.b2 - CU.val.b1) / 10, esp = (D * D - d * d) / (4 * D);
        if (!f) revisa(T('Mira la unidad: la distancia focal es una longitud. Escríbela en centímetros (cm), milímetros (mm) o metros (m).'));
        else if (Math.abs(x * f - esp) > .008 * esp) revisa(T('Repasa la cuenta: <i>f′</i> = (<i>D</i>² − <i>d</i>²) / (4·<i>D</i>), con <i>D</i> = 50,0 cm y <i>d</i> = {d} cm.', { d: n1(d) }));
        else {
            const v = x * f; CU.val.fb = v;
            bien(T('Por Bessel, <i>f′</i> = {a} cm; por la gráfica, {b} cm: se llevan un {p} %. Bessel no necesita saber dónde está el vidrio dentro de su montura, solo cuánto se ha movido la lente.', { a: n2(v), b: n2(CU.val.f), p: n1(Math.abs(v - CU.val.f) / CU.val.f * 100) }));
        }
    }
    return hecho();
}
// Tramo de la regla en el que la lente da imagen nítida sin mover la pantalla (para Bessel)
function tramoLente() {
    const x0 = E.xl; let a = x0, b = x0;
    for (let x = x0; x > x0 - 40; x -= .25) { E.xl = x; if (!nitida()) break; a = x; }
    for (let x = x0; x < x0 + 40; x += .25) { E.xl = x; if (!nitida()) break; b = x; }
    E.xl = x0;
    return { a, b, c: (a + b) / 2 };
}
// Reto de la ESO: el banco dice si la predicción era buena
function comprobarReto() {
    const T = (s, v) => i18n.t(s, v), z = zonaNitida();
    const di = t => { CU.tec = t; if (t.tipo === 'revisa') CU.fallos.reto = (CU.fallos.reto || 0) + 1; renderGuion(); renderCuaderno(true); anunciar(sinHtml(t.msg)); };
    if (Math.abs(E.xl - XO - D_RETO) > .6) return di({ tipo: 'revisa', msg: T('Pon la lente a 18,0 cm de la R: en la marca {a} cm.', { a: cm(XO + D_RETO) }) });
    if (Math.abs(E.xs - CU.val.pp) > .6) return di({ tipo: 'revisa', msg: T('Pon la pantalla en la marca que has calculado: {b} cm.', { b: cm(CU.val.pp) }) });
    if (E.tapa) return di({ tipo: 'revisa', msg: T('Quita antes la cartulina.') });
    CU.ok.reto = true;
    const fuera = !z ? 99 : E.xs < z.a ? z.a - E.xs : E.xs > z.b ? E.xs - z.b : 0;
    di({ tipo: 'bien', msg: fuera === 0 ? T('¡Clavado! La imagen está nítida justo donde habías calculado. Has predicho con una fórmula lo que iba a hacer la luz.')
        : T('Casi: la imagen nítida queda a {d} mm de donde dijiste. Es lo que da de sí tu <i>f′</i>; con la del fabricante habría caído dentro.', { d: n1(fuera) }) });
}

// ── Preguntas de conclusión ────────────────────────────────
function opciones(cual) {
    const T = (s, v) => i18n.t(s, v);
    if (cual === 'ori') {
        const k = Math.abs(optica().m);
        return [
            { txt: T('Al revés de arriba abajo, pero no de izquierda a derecha'), exp: T('Mira la pata de la R: en la diapositiva sale hacia la derecha y en la pantalla, hacia la izquierda. También ha cambiado de lado.') },
            { txt: T('Girada media vuelta: al revés de arriba abajo y de izquierda a derecha'), ok: true, exp: T('Eso es, y mide {k} veces lo que la de la diapositiva. La luz de cada punto cruza el eje: la de arriba acaba abajo y la de la derecha, a la izquierda. Ojo: vista desde el otro lado de la pantalla estaría además como en un espejo. Por eso hay que decir siempre desde dónde se mira.', { k: n1(k) }) },
            { txt: T('Igual que en la diapositiva'), exp: T('Compáralas otra vez en el recuadro: la R de la pantalla tiene la cabeza abajo.') },
        ];
    }
    if (cual === 'sin') return [
        { txt: T('No: la imagen la hace la pantalla; sin ella no hay nada'), exp: T('Mira la niebla: la luz de la punta de la R se sigue juntando en el mismo sitio aunque la pantalla ya no esté ahí.') },
        { txt: T('Sí: la luz se junta en el mismo sitio; la pantalla solo sirve para verla'), ok: true, exp: T('Eso es. La imagen está donde vuelve a juntarse la luz de cada punto de la R, haya pantalla o no. Pasado ese sitio la luz se abre otra vez: por eso más lejos la pantalla recoge manchas, no una R más grande y nítida.') },
        { txt: T('Sí, y cuanto más lejos esté la pantalla, más grande y nítida se ve'), exp: T('Más grande sí, pero borrosa: pasado el cruce, la luz de cada punto se abre y deja una mancha.') },
    ];
    if (cual === 'media') return [
        { txt: T('Desaparece media R'), exp: T('Mira la pantalla: la R sigue entera. Cada punto de la R manda luz a toda la lente; con media lente llega la mitad de esa luz, pero llega de todos los puntos.') },
        { txt: T('Se ve la R entera, pero con menos luz'), ok: true, exp: T('Eso es. Cada punto de la R manda luz a toda la lente: con media lente pasa la mitad, pero de todos los puntos. Con niebla se ve que cada cono de luz se ha quedado en medio cono.') + (esBach() ? ' ' + T('Prueba «Rayos de los libros»: la cartulina para alguno de los tres y la imagen sigue ahí. Esos rayos sirven para dibujar; la imagen la hace toda la luz.') : '') },
        { txt: T('Se ve la R entera y con la misma luz'), exp: T('Entera sí, pero con menos luz: quita y pon la cartulina mirando el recuadro.') },
    ];
    return [
        { txt: T('No hay imagen: la lente está demasiado cerca'), exp: T('En la pantalla no la hay, pero mira por la lente: ahí está la R.') },
        { txt: T('No se puede recoger en una pantalla, pero se ve mirando por la lente: derecha y más grande'), ok: true, exp: T('Eso es: una imagen virtual. La luz sale de la lente abriéndose, como si viniera de una R mayor situada detrás. Así funciona una lupa, y pasa cuando el objeto está más cerca de la lente que su distancia focal.') },
        { txt: T('Se forma más allá del final del banco'), exp: T('Echa niebla: la luz sale de la lente abriéndose, así que no va a juntarse por lejos que pongas la pantalla.') },
    ];
}
function elegirRespuesta(cual, k) {
    if (CU.respOk[cual]) return;
    CU.resp[cual] = k;
    CU.respHist[cual].push(k);
    const o = opciones(cual)[k];
    if (o.ok) CU.respOk[cual] = true;
    CU.tec = null;
    renderGuion(); renderCuaderno(true);
    anunciar(o.exp);
}

// ── Gráfica ────────────────────────────────────────────────
// Distancias en metros; x e y son sus inversos (en Bachillerato, 1/s es negativo)
function puntos() {
    const sg = esBach() ? -1 : 1;
    return FILAS.filter(filaHecha).map(r => { const d = CU.val['do_' + r] / 1000, i = CU.val['di_' + r] / 1000; return { r, d: sg * d, i, x: sg / d, y: 1 / i }; });
}
function corteMedio(ps) { const sg = esBach() ? 1 : -1; return ps.reduce((s, p) => s + p.y - sg * p.x, 0) / ps.length; }
function minimosCuadrados(ps) {
    const n = ps.length, sx = ps.reduce((s, p) => s + p.x, 0), sy = ps.reduce((s, p) => s + p.y, 0);
    const sxx = ps.reduce((s, p) => s + p.x * p.x, 0), sxy = ps.reduce((s, p) => s + p.x * p.y, 0), d = n * sxx - sx * sx;
    const a = (n * sxy - sx * sy) / d, b = (sy - a * sx) / n;
    const s2 = ps.reduce((s, p) => s + Math.pow(p.y - a * p.x - b, 2), 0) / Math.max(1, n - 2);
    return { a, b, ua: Math.sqrt(s2 * n / d), ub: Math.sqrt(s2 * sxx / d) };
}
// duda relativa de f′: lo que se dispersan los puntos alrededor de la recta
function dudaF() {
    const ps = puntos();
    if (esBach()) { const m = minimosCuadrados(ps); return Math.max(m.ub / m.b, .003); }
    const b = CU.val.b, s = Math.sqrt(ps.reduce((q, p) => q + Math.pow(p.y + p.x - b, 2), 0) / (ps.length - 1) / ps.length);
    return Math.max(s / b, .003);
}
const GR = { w: 796, h: 446, x0: 70, x1: 770, y0: 392, y1: 32 };
function ejesGraf(modo) {
    const b = esBach();
    if (modo === 'd') return { xa: b ? -40 : 0, xb: b ? 0 : 40, dx: 5, yb: 50, dy: 10, dec: 0, rx: (b ? 's' : 'd_o') + ' (cm)', ry: (b ? "s′" : 'd_i') + ' (cm)' };
    return { xa: b ? -14 : 0, xb: b ? 0 : 14, dx: 2, yb: 14, dy: 2, dec: 0, rx: (b ? '1/s' : '1/d_o') + ' (m⁻¹)', ry: (b ? "1/s′" : '1/d_i') + ' (m⁻¹)' };
}
function rotuloEje(s) { return s.replace('d_o', 'dₒ').replace('d_i', 'dᵢ'); }
function dibujarEjes(s, R, eje, grande) {
    const el = K.el, X = v => R.x0 + (R.x1 - R.x0) * (v - eje.xa) / (eje.xb - eje.xa), Y = v => R.y0 - (R.y0 - R.y1) * v / eje.yb;
    el('rect', { x: R.x0, y: R.y1, width: R.x1 - R.x0, height: R.y0 - R.y1, fill: '#fffdf8', stroke: '#b9a58f' }, s);
    if (grande) {   // papel milimetrado
        for (let v = eje.xa; v < eje.xb; v += eje.dx / 5) el('line', { x1: X(v), y1: R.y1, x2: X(v), y2: R.y0, stroke: '#e9d8c6', 'stroke-width': .6 }, s);
        for (let v = 0; v < eje.yb; v += eje.dy / 5) el('line', { x1: R.x0, y1: Y(v), x2: R.x1, y2: Y(v), stroke: '#e9d8c6', 'stroke-width': .6 }, s);
    }
    const f = grande ? 15 : 13, salto = grande ? 1 : 2;
    for (let v = eje.xa, i = 0; v <= eje.xb + 1e-9; v += eje.dx, i++) {
        el('line', { x1: X(v), y1: R.y1, x2: X(v), y2: R.y0, stroke: '#d3bca3', 'stroke-width': 1 }, s);
        if (i % salto === 0 || grande) K.txt(s, X(v), R.y0 + f + 4, (v < 0 ? '−' : '') + i18n.num(Math.abs(v), eje.dec), { 'font-size': f, 'text-anchor': 'middle', fill: '#14202b' });
    }
    for (let v = 0, i = 0; v <= eje.yb + 1e-9; v += eje.dy, i++) {
        el('line', { x1: R.x0, y1: Y(v), x2: R.x1, y2: Y(v), stroke: '#d3bca3', 'stroke-width': 1 }, s);
        if (grande || i % 2 === 0) K.txt(s, (esBach() ? R.x1 + 7 : R.x0 - 7), Y(v) + 5, i18n.num(v, eje.dec), { 'font-size': f, 'text-anchor': esBach() ? 'start' : 'end', fill: '#14202b' });
    }
    if (grande) {
        const xr = 18;
        K.txt(s, (R.x0 + R.x1) / 2, R.h - 6, rotuloEje(eje.rx), { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 650, fill: '#14202b' });
        if (esBach()) K.txt(s, R.x1 + 22, R.y1 - 9, rotuloEje(eje.ry), { 'font-size': 16, 'text-anchor': 'end', 'font-weight': 650, fill: '#14202b' });
        else K.txt(s, xr, (R.y0 + R.y1) / 2, rotuloEje(eje.ry), { 'font-size': 16, 'text-anchor': 'middle', 'font-weight': 650, fill: '#14202b', transform: `rotate(-90 ${xr} ${(R.y0 + R.y1) / 2})` });
    }
    return { X, Y };
}
function cruz(s, x, y, r, color) { K.el('path', { d: `M${x - r} ${y - r} L${x + r} ${y + r} M${x - r} ${y + r} L${x + r} ${y - r}`, stroke: color || '#14305c', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, s); }
// la recta y = b + sg·x recortada al papel
function trazarRecta(s, A, eje, b, sg, ancho) {
    const xa = sg > 0 ? Math.max(eje.xa, -b) : 0, xb = sg > 0 ? 0 : Math.min(eje.xb, b);
    K.el('line', { x1: A.X(xa), y1: A.Y(b + sg * xa), x2: A.X(xb), y2: A.Y(b + sg * xb), stroke: '#005a80', 'stroke-width': ancho, 'stroke-linecap': 'round' }, s);
}
function dibujarMini(s) {
    K.vaciar(s);
    const bach = esBach(), R = bach ? { w: 360, h: 118, x0: 16, x1: 326, y0: 96, y1: 6 } : { w: 360, h: 118, x0: 34, x1: 344, y0: 96, y1: 6 }, eje = ejesGraf('inv'), A = dibujarEjes(s, R, eje, false);
    if (CU.rectaOk) { if (bach) { const m = minimosCuadrados(puntos()); K.el('line', { x1: A.X(Math.max(-13.8, -m.b / m.a)), y1: A.Y(Math.max(0, m.b - 13.8 * m.a)), x2: A.X(0), y2: A.Y(m.b), stroke: '#005a80', 'stroke-width': 2 }, s); } else trazarRecta(s, A, eje, CU.val.b, -1, 2); }
    puntos().forEach(p => cruz(s, A.X(p.x), A.Y(p.y), 4));
    s.setAttribute('aria-label', i18n.t('Gráfica de los inversos de las distancias con {n} puntos', { n: puntos().length }));
}
let grafG = null;
function abrirGrafica() {
    if (E.nivel !== 'guiada') return;
    E.bloqueado = true;
    document.getElementById('velo').hidden = false; document.getElementById('sobre').hidden = false;
    if (!CU.rectaOk) { CU.modo = 'd'; CU.recta.b = 6; }
    dibujarGrafica();
    document.getElementById('sobre-cerrar').focus();
}
function cerrarGrafica() {
    const s = document.getElementById('sobre'); if (!s || s.hidden) { E.bloqueado = false; return; }
    s.hidden = true; document.getElementById('velo').hidden = true; E.bloqueado = false; previo = performance.now();
    renderGuion(); renderCuaderno();
}
function dibujarGrafica() {
    const s = document.getElementById('graf'), T = (t, v) => i18n.t(t, v), ps = puntos(), bach = esBach(), inv = CU.modo === 'inv', sg = bach ? 1 : -1;
    K.vaciar(s);
    document.querySelectorAll('#graf-modo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === CU.modo));
    const eje = ejesGraf(CU.modo), A = dibujarEjes(s, GR, eje, true);
    grafG = { A, eje };
    const fijar = document.getElementById('graf-fijar'), pie = document.getElementById('graf-texto'), pasos = document.getElementById('graf-pasos');
    pasos.hidden = true;
    let texto = '';
    if (!inv) {
        // las distancias tal cual: los puntos no están en una recta
        const o = ps.slice().sort((p, q) => Math.abs(q.d) - Math.abs(p.d)), lejos = o[0], cerca = o[o.length - 1];
        K.el('line', { x1: A.X(lejos.d * 100), y1: A.Y(lejos.i * 100), x2: A.X(cerca.d * 100), y2: A.Y(cerca.i * 100), stroke: '#8796a3', 'stroke-width': 1.6, 'stroke-dasharray': '7 6' }, s);
        ps.forEach(p => cruz(s, A.X(p.d * 100), A.Y(p.i * 100), 6));
        texto = T('La línea de puntos une tus dos medidas extremas: las demás quedan por debajo. Al acercar la R de {a} a {b} cm, la imagen se aleja de {c} a {d} cm, y cada centímetro la aleja más que el anterior. <b>No es una recta.</b> Prueba con los inversos.', { a: n1(Math.abs(lejos.d) * 100), b: n1(Math.abs(cerca.d) * 100), c: n1(lejos.i * 100), d: n1(cerca.i * 100) });
        fijar.hidden = true;
    } else {
        const mc = minimosCuadrados(ps);
        if (CU.rectaOk && bach) K.el('line', { x1: A.X(Math.max(-13.8, -mc.b / mc.a)), y1: A.Y(Math.max(0, mc.b - 13.8 * mc.a)), x2: A.X(0), y2: A.Y(mc.b), stroke: '#005a80', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, s);
        else if (!bach) {
            const b = CU.rectaOk ? CU.val.b : CU.recta.b;
            trazarRecta(s, A, eje, b, sg, 2.6);
            if (!CU.rectaOk) {   // asa para subir y bajar la regla sin cambiar su inclinación
                const g = K.g(s, { class: 'coger', tabindex: 0, role: 'slider', 'aria-label': T('Regla de pendiente −1: subirla o bajarla. Flechas arriba y abajo.'), 'aria-valuetext': T('Corta el eje en {b} m⁻¹', { b: n2(b) }) });
                const hx = A.X(Math.min(1.5, b / 2)), hy = A.Y(b - Math.min(1.5, b / 2));
                K.el('circle', { cx: hx, cy: hy, r: 22, fill: '#fff', opacity: 0 }, g);
                K.el('circle', { cx: hx, cy: hy, r: 11, fill: '#fff', stroke: '#005a80', 'stroke-width': 3 }, g);
                K.el('path', { d: `M${hx - 4} ${hy - 16} l4 -5 l4 5 M${hx - 4} ${hy + 16} l4 5 l4 -5`, fill: 'none', stroke: '#005a80', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, g);
                K.el('circle', { class: 'foco', cx: hx, cy: hy, r: 17, fill: 'none', stroke: '#005a80', 'stroke-width': 2, 'stroke-dasharray': '5 3' }, g);
                grafG.asa = g; grafG.xAsa = Math.min(1.5, b / 2);
                g.addEventListener('keydown', ev => { if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return; CU.recta.b = clamp(Math.round((CU.recta.b + (ev.key === 'ArrowUp' ? 1 : -1) * (ev.shiftKey ? .2 : .02)) * 100) / 100, 2, 14); CU.tecGraf = null; dibujarGrafica(); grafG.asa.focus(); ev.preventDefault(); });
            }
        }
        ps.forEach(p => cruz(s, A.X(p.x), A.Y(p.y), 6));
        if (CU.rectaOk) {
            texto = bach ? T('Mínimos cuadrados: pendiente = <b>{a} ± {ua}</b> (la ecuación de las lentes dice 1); ordenada en el origen = <b>{b} ± {ub} m⁻¹</b>, que es 1/<i>f′</i>.', { a: n3(mc.a), ua: n3(mc.ua), b: n2(mc.b), ub: n2(mc.ub) })
                : T('Recta fijada: pendiente −1 y corte con el eje vertical en <b>{b} m⁻¹</b>. Ese corte es 1/<i>f′</i>.', { b: n2(CU.val.b) });
            fijar.hidden = true;
        } else {
            texto = CU.tecGraf ? `<span class="pega">${CU.tecGraf}</span>` : bach ? T('Ahora los puntos sí se alinean: 1/<i>s′</i> − 1/<i>s</i> = 1/<i>f′</i>. Ajusta la recta que mejor pasa por ellos.')
                : T('Ahora los puntos sí se alinean, y bajan lo mismo que avanzan: lo que gana 1/<i>d</i><sub>o</sub> lo pierde 1/<i>d</i><sub>i</sub>. Sube o baja la regla desde el círculo, o con ▲ y ▼, hasta que pase lo más cerca posible de todos. Corte con el eje: <b>{b} m⁻¹</b>.', { b: n2(CU.recta.b) });
            pasos.hidden = bach; fijar.hidden = false; fijar.textContent = T(bach ? 'Ajustar por mínimos cuadrados' : 'Fijar la recta'); fijar.className = 'bot bot-lleno';
        }
    }
    pie.innerHTML = texto;
}
function fijarRecta() {
    const ps = puntos(), bach = esBach();
    if (CU.rectaOk) return;
    if (bach) { const m = minimosCuadrados(ps); CU.val.b = Math.round(m.b * 100) / 100; CU.val.a = m.a; CU.rectaOk = true; }
    else {
        const b0 = corteMedio(ps), b = CU.recta.b;
        if (Math.abs(b - b0) / b0 > .012) { CU.fallos.recta = (CU.fallos.recta || 0) + 1; CU.tecGraf = i18n.t(b > b0 ? 'La regla deja casi todos los puntos por debajo: bájala un poco.' : 'La regla deja casi todos los puntos por encima: súbela un poco.'); dibujarGrafica(); anunciar(CU.tecGraf); return; }
        CU.val.b = Math.round(b * 100) / 100; CU.rectaOk = true;
    }
    CU.tecGraf = null; CU.tec = { tipo: 'bien', msg: i18n.t('Recta trazada: corta el eje vertical en {b} m⁻¹. Cierra la gráfica y calcula <i>f′</i>.', { b: n2(CU.val.b) }) };
    dibujarGrafica(); anunciar(sinHtml(CU.tec.msg));
}
function prepararGrafica() {
    const s = document.getElementById('graf');
    let coge = false;
    const mover = e => {
        const r = s.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * GR.h;
        const v = (GR.y0 - y) / (GR.y0 - GR.y1) * grafG.eje.yb;
        CU.recta.b = clamp(Math.round((v + grafG.xAsa) * 50) / 50, 2, 14); CU.tecGraf = null; dibujarGrafica();
    };
    s.addEventListener('pointerdown', e => { if (grafG && grafG.asa && grafG.asa.contains(e.target)) { coge = true; try { s.setPointerCapture(e.pointerId); } catch (err) { /* */ } e.preventDefault(); } });
    s.addEventListener('pointermove', e => { if (coge) mover(e); });
    const fin = () => { coge = false; };
    s.addEventListener('pointerup', fin); s.addEventListener('pointercancel', fin);
    s.addEventListener('touchstart', e => { if (e.target.closest && e.target.closest('.coger')) e.preventDefault(); }, { passive: false });
    s.addEventListener('touchmove', e => { if (coge) e.preventDefault(); }, { passive: false });
    document.getElementById('sobre-cerrar').addEventListener('click', cerrarGrafica);
    document.getElementById('velo').addEventListener('click', cerrarGrafica);
    document.getElementById('graf-fijar').addEventListener('click', fijarRecta);
    // subir y bajar la regla a pasos: con el dedo no hay pulso para dejarla en su sitio
    document.querySelectorAll('#graf-pasos button').forEach(b => b.addEventListener('click', () => {
        if (CU.rectaOk) return;
        CU.recta.b = clamp(Math.round((CU.recta.b + (+b.dataset.paso) * .05) * 100) / 100, 2, 14); CU.tecGraf = null; dibujarGrafica();
    }));
    document.querySelectorAll('#graf-modo button').forEach(b => b.addEventListener('click', () => { CU.modo = b.dataset.modo; dibujarGrafica(); }));
}

// ── Lo que diría el técnico al final ───────────────────────
function informe() {
    const T = (s, v) => i18n.t(s, v), out = [];
    const fs = FILAS.map(r => ({ w: CU.val['b_' + r] - CU.val['a_' + r], di: CU.val['di_' + r], f: 1 / (1 / CU.val['do_' + r] + 1 / CU.val['di_' + r]) }));
    const ws = fs.map(q => q.w), ancha = fs.reduce((a, b) => b.w > a.w ? b : a), ff = fs.map(q => q.f / 10);
    out.push(T('Tus zonas nítidas medían de {a} a {b} mm: cada {i} lleva una duda de hasta ± {h} mm, mucho más que el milímetro de la regla.', { a: n1(Math.min(...ws)), b: n1(Math.max(...ws)), i: S_I(), h: n1(Math.max(...ws) / 2) }));
    out.push(T('La más ancha te salió con la imagen más lejos, a {d} cm: allí la luz llega en un cono más afilado y cuesta más decidir dónde está nítida.', { d: n1(ancha.di / 10) }));
    out.push(T('Cada medida por separado da <i>f′</i> entre {a} y {b} cm. La recta las promedia todas.', { a: n2(Math.min(...ff)), b: n2(Math.max(...ff)) }));
    if (esBach()) { const m = minimosCuadrados(puntos()); out.push(T('La pendiente te sale {a} ± {u}; si no saliera 1 dentro de su duda, habría que sospechar de las medidas, no de la ecuación.', { a: n3(m.a), u: n3(m.ua) })); }
    return out;
}

// ── Cuaderno ───────────────────────────────────────────────
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function abierto(id, paso) {
    if (CU.ok[id]) return false;
    const o = CU.ok, m = /^(xl|do|a|b|di)_(r\d)$/.exec(id);
    if (id === 'R') return paso === 1;
    if (m) {
        const k = m[1], r = m[2], i = FILAS.indexOf(r);
        if (r === 'r1') {
            if (k === 'xl') return paso === 2;
            if (k === 'do') return paso === 2 && !!o.xl_r1;
            return paso === 3 && (k === 'a' || (k === 'b' && !!o.a_r1) || (k === 'di' && !!o.b_r1));
        }
        if (paso !== 5 || (i > 1 && !filaHecha(FILAS[i - 1]))) return false;
        const antes = { xl: null, do: 'xl', a: 'do', b: 'a', di: 'b' }[k];
        return !antes || !!o[antes + '_' + r];
    }
    if (id === 'f') return paso === 9;
    if (id === 'P') return paso === 9 && !!o.f;
    if (id === 'pd' || id === 'b1') return paso === 10;
    if (id === 'pp') return paso === 10 && !!o.pd;
    if (id === 'b2') return paso === 10 && !!o.b1;
    if (id === 'fb') return paso === 10 && !!o.b2;
    return false;
}
function renderCuaderno(mantenerFoco) {
    if (E.nivel !== 'guiada' || pintando) return;
    pintando = true;
    try { pintarCuaderno(mantenerFoco); } finally { pintando = false; }
}
function pintarCuaderno(mantenerFoco) {
    const cuerpo = document.getElementById('cuaderno-cuerpo'), pie = document.getElementById('cuaderno-pie');
    const activo = document.activeElement, idFoco = activo && cuerpo.contains(activo) ? activo.id : null;
    const paso = pasoActual(), bach = esBach(), T = (s, v) => i18n.t(s, v), t = CU.tocado;
    let primera = true;
    const caja = (id, rot, clase) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso), act = ab && primera;
        if (ab) primera = false;
        return `<input id="dato-${id}" class="caja${clase ? ' ' + clase : ''}${ok ? ' hecha' : act ? ' activa' : ''}" type="text" inputmode="${bach ? 'text' : 'decimal'}" autocomplete="off" aria-label="${esc(T(rot))}" value="${esc(CU.txt[id] || '')}" ${ok ? 'readonly' : ab ? '' : 'disabled'}>`;
    };
    const cajaUni = (id, rot) => {
        const ok = !!CU.ok[id], ab = abierto(id, paso);
        return `<input id="uni-${id}" class="caja uni${ok ? ' hecha' : ''}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${esc(T(rot))}: ${T('unidad')}" placeholder="${ab ? esc(T('unidad')) : ''}" value="${esc(CU.uni[id] || '')}" ${ok ? 'readonly' : ab ? '' : 'disabled'}>`;
    };
    const tecHtml = () => CU.tec ? `<p class="tecnico${CU.tec.tipo === 'revisa' ? ' revisa' : ''}" id="tecnico">${CU.tec.tipo === 'revisa' ? '<span class="sr-only">' + T('Revisa:') + ' </span>' : ''}${CU.tec.msg}</p>`
        : paso === 1 ? `<p class="tecnico pista" id="tecnico">${T('Escribe el número en la primera casilla y la unidad en la segunda, y pulsa Intro. El técnico te dice si vale.')}</p>` : '';

    // 1 · dónde está la R
    let html = `<table class="t3 cal"><tbody><tr${abierto('R', paso) ? ' class="act"' : ''}><th scope="row">${T('Marca de la R')}</th><td>${caja('R', 'Marca de la regla en la que está la R: valor')}${cajaUni('R', 'Marca de la regla en la que está la R')}</td></tr></tbody></table>`;
    if (paso === 1) html += tecHtml();

    // 2-5 · tabla de medidas
    if (paso >= 2) {
        html += `<table class="t3 med op"><thead><tr><th scope="col">${T('Lente')}<br>(cm)</th><th scope="col">${S_O()}<br>(cm)</th><th scope="col">${T('Nítida desde')}<br>(cm)</th><th scope="col">${T('hasta')}<br>(cm)</th><th scope="col">${S_I()}<br>(cm)</th></tr></thead><tbody>`;
        FILAS.forEach((r, i) => {
            if (i > 0 && paso < 5) return;
            const act = ['xl', 'do', 'a', 'b', 'di'].some(k => abierto(k + '_' + r, paso));
            html += `<tr${act ? ' class="act"' : ''}><td>${caja('xl_' + r, 'Marca de la regla en la que está la lente, en centímetros')}</td><td>${caja('do_' + r, 'Distancia de la R a la lente, en centímetros')}</td><td>${caja('a_' + r, 'Primera marca en la que la imagen se ve nítida, en centímetros')}</td><td>${caja('b_' + r, 'Última marca en la que la imagen se ve nítida, en centímetros')}</td><td>${caja('di_' + r, 'Distancia de la lente a la imagen, en centímetros')}</td></tr>`;
        });
        html += '</tbody></table>';
        if (bach && paso <= 5) html += `<p class="nota-tabla">${T('Convenio DIN: las distancias se miden desde la lente; hacia la izquierda son negativas.')}</p>`;
        if (paso <= 6) html += tecHtml();
    }
    // preguntas de conclusión
    const pregunta = (cual, titulo, listo, pista) => {
        const r = CU.resp[cual], ops = opciones(cual);
        let h = `<div class="bloque"><h3>${titulo}</h3>`;
        if (!listo) h += `<p class="pista-banco">${pista}</p>`;
        h += `<div class="opciones" role="group" aria-label="${esc(sinHtml(titulo))}">` + ops.map((o, k) =>
            `<button type="button" class="opcion${r === k ? (o.ok ? ' acierto' : ' fallo') : ''}" data-resp="${cual}:${k}" ${CU.respOk[cual] || !listo ? 'disabled' : ''}>${o.txt}</button>`).join('') + '</div>';
        if (r !== null) h += `<p class="tecnico${ops[r].ok ? '' : ' revisa'}" id="tec-${cual}">${esc(ops[r].exp)}</p>`;
        return h + '</div>';
    };
    if (paso === 4 || (paso === 5 && !CU.ok.xl_r2)) {
        html += pregunta('ori', T('Compara la R de la pantalla con la de la diapositiva, mirando las dos hacia la lámpara. ¿Cómo está?'), true);
        if (CU.respOk.ori) html += pregunta('sin', T('Si se quitara la pantalla, ¿seguiría habiendo imagen?'), !!t.cruce, (() => { const oo = optica(); return !oo.real || oo.xi + 45 > XS_MAX
            ? T('Antes, míralo en el banco: vuelve a dejar la lente a 20,0 cm de la R (marca {x} cm), pulsa «Niebla» y aleja la pantalla al menos 4 cm más allá de la imagen.', { x: cm(XO + 200) })
            : T('Antes, míralo en el banco: pulsa «Niebla» (la sala se queda a oscuras) y aleja la pantalla al menos 4 cm más allá de la imagen.'); })());
    }
    if (paso === 6 || (paso === 7 && CU.resp.virt === null && !t.cerca)) html += pregunta('media', T('Con la mitad de arriba de la lente tapada, ¿qué le pasa a la imagen?'), !!t.tapa, T('Antes, hazlo en el banco: pulsa «Cartulina» y mira la pantalla.'));
    if (paso === 7 || (paso === 8 && !CU.rectaOk)) html += pregunta('virt', T('Con la lente a 7 cm de la R, ¿dónde está la imagen?'), !!t.miro, T(t.cerca ? 'Recorre el banco con la pantalla y después pulsa «Mirar por la lente».' : 'Antes, hazlo en el banco: quita la cartulina y acerca la lente hasta dejarla a unos 7 cm de la R.'));

    // 8 · gráfica
    if (paso >= 8) {
        html += `<div class="mini"><div class="mini-cab"><span>1/${S_I()} ${T('frente a')} 1/${S_O()} (m⁻¹)</span><button type="button" class="bot${CU.rectaOk ? '' : ' bot-lleno'}" id="btn-grafica">⤢ ${T(CU.rectaOk ? 'Ampliar' : 'Abrir la gráfica')}</button></div><svg id="mini-svg" viewBox="0 0 360 118" role="img"></svg></div>`;
        if (paso === 8) html += tecHtml();
    }
    // 9 · focal y potencia
    if (paso >= 9) {
        html += `<table class="t3 cal calc"><tbody><tr${abierto('f', paso) ? ' class="act"' : ''}><th scope="row">${T('Distancia focal')}, <i>f′</i><small>1 / ${n2(CU.val.b)} m⁻¹</small></th><td>${caja('f', 'Distancia focal: valor')}${cajaUni('f', 'Distancia focal')}</td></tr>` +
            `<tr${abierto('P', paso) ? ' class="act"' : ''}><th scope="row">${T('Potencia')}, <i>P</i><small>1 / <i>f′</i></small></th><td>${caja('P', 'Potencia de la lente: valor')}${cajaUni('P', 'Potencia de la lente')}</td></tr></tbody></table>`;
        if (paso === 9) html += tecHtml();
    }
    if (CU.terminado) {
        const f = CU.val.f, d = dudaF(), dif = (f * 10 - E.lente.f) / E.lente.f * 100;
        html += `<div class="res"><b><i>f′</i> = ${n2(f)} cm</b> ± ${i18n.num(Math.max(d * 100, .3), 1)} %<br>${T('{l}, según el fabricante', { l: nombreLente(E.lente) })}: <b class="mat"><i>f′</i> = ${E.lente.f} mm</b> · ${T('diferencia')}: <b class="mat">${Math.abs(dif) < .05 ? '' : dif > 0 ? '+' : '−'}${n1(Math.abs(dif))} %</b></div>
            <div class="fia"><b>${T('¿Cuánto te fías?')}</b> ${informe().join(' ')}</div>`;
        // 10 · reto
        if (bach) {
            html += `<p class="nota-tabla">${T('Reto: deja la pantalla a 50,0 cm de la R (marca {x} cm) y mueve solo la lente.', { x: cm(XO + D_BESSEL) })}</p>` +
                `<table class="t3 cal calc reto"><tbody><tr${abierto('b1', paso) || abierto('b2', paso) ? ' class="act"' : ''}><th scope="row">${T('Lente: las dos marcas con imagen nítida')} (cm)</th><td class="tres">${caja('b1', 'Primera marca de la lente con imagen nítida, en centímetros', 'corta')}${caja('b2', 'Segunda marca de la lente con imagen nítida, en centímetros', 'corta')}</td></tr>` +
                `<tr${abierto('fb', paso) ? ' class="act"' : ''}><th scope="row"><i>f′</i> ${T('por Bessel')}<small>(<i>D</i>² − <i>d</i>²) / (4·<i>D</i>)</small></th><td>${caja('fb', 'Distancia focal por el método de Bessel: valor')}${cajaUni('fb', 'Distancia focal por el método de Bessel')}</td></tr></tbody></table>`;
        } else {
            html += `<table class="t3 cal calc reto"><tbody><tr${abierto('pd', paso) ? ' class="act"' : ''}><th scope="row">${T('Reto: lente a 18,0 cm de la R')}<small>${T('¿a qué distancia se formará la imagen?')} (cm)</small></th><td>${caja('pd', 'Distancia calculada de la lente a la imagen, en centímetros')}</td></tr>` +
                `<tr${abierto('pp', paso) ? ' class="act"' : ''}><th scope="row">${T('Marca de la pantalla')} (cm)</th><td>${caja('pp', 'Marca de la regla en la que habrá que poner la pantalla, en centímetros')}</td></tr></tbody></table>`;
            if (CU.ok.pp && !CU.ok.reto) html += `<button type="button" class="bot bot-lleno accion" id="btn-reto">${T('Comprobar en el banco')}</button>`;
        }
        if (paso >= 10) html += tecHtml();
        if (paso > 10) html += `<div class="otro"><p class="nota">${T('Práctica terminada. Repítela (↺) con otra lente: cada una tiene su distancia focal.')}</p></div>`;
    }
    cuerpo.innerHTML = html;
    pie.innerHTML = `<span class="nota">${T('La R mide 25 mm de alto')}</span><button type="button" class="bot" id="btn-csv">⤓ ${T('Exportar CSV')}</button>`;

    cuerpo.querySelectorAll('input.caja').forEach(inp => {
        const uni = inp.id.startsWith('uni-'), id = inp.id.slice(uni ? 4 : 5), conUni = !!document.getElementById('uni-' + id);
        inp.addEventListener('input', () => { if (uni) CU.uni[id] = inp.value; else CU.txt[id] = inp.value; });
        const probar = () => {
            if (pintando) return;
            repartir(id);
            if (!(CU.txt[id] || '').trim()) { if (uni) document.getElementById('dato-' + id).focus(); return; }
            if (conUni && !uni && !(CU.uni[id] || '').trim()) { const u = document.getElementById('uni-' + id); if (document.activeElement === inp) u.focus(); return; }
            comprobar(id);
        };
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); probar(); } });
        // al salir de la casilla se comprueba lo escrito, aunque no se haya pulsado Intro (una vez por cada cosa distinta)
        inp.addEventListener('blur', ev => {
            const otro = ev.relatedTarget && ev.relatedTarget.id;
            if (pintando || !document.hasFocus() || otro === 'dato-' + id || otro === 'uni-' + id) return;
            repartir(id);
            if (!(CU.txt[id] || '').trim() || (conUni && !(CU.uni[id] || '').trim())) return;
            if (CU.probado[id] === (CU.txt[id] || '') + '|' + (CU.uni[id] || '')) return;
            comprobar(id);
        });
    });
    cuerpo.querySelectorAll('[data-resp]').forEach(b => b.addEventListener('click', () => { const q = b.dataset.resp.split(':'); elegirRespuesta(q[0], +q[1]); }));
    const ms = document.getElementById('mini-svg');
    if (ms) { dibujarMini(ms); document.getElementById('btn-grafica').addEventListener('click', abrirGrafica); }
    const br = document.getElementById('btn-reto'); if (br) br.addEventListener('click', comprobarReto);
    document.getElementById('btn-csv').addEventListener('click', exportarCSV);

    // se ve lo último que hay que mirar, y el foco sigue en el cuaderno
    const ultimo = cuerpo.querySelector('.otro') || cuerpo.querySelector('#tec-virt') || cuerpo.querySelector('#tec-media') || cuerpo.querySelector('#tec-sin') || cuerpo.querySelector('#tec-ori') || cuerpo.querySelector('#tecnico') || cuerpo.querySelector('.caja.activa') || cuerpo.querySelector('.bloque:last-of-type');
    if (ultimo && ultimo.scrollIntoView && cuerpo.scrollHeight > cuerpo.clientHeight) ultimo.scrollIntoView({ block: 'nearest' });
    if (idFoco || mantenerFoco) {
        let destino = idFoco && document.getElementById(idFoco);
        if (!destino || destino.readOnly || destino.disabled) destino = cuerpo.querySelector('.caja.activa');
        if (destino && activo !== document.body) destino.focus({ preventScroll: true });
    }
}

// ── CSV para corregir ──────────────────────────────────────
function exportarCSV() {
    const sep = i18n.lang === 'en' ? ',' : ';', T = s => i18n.t(s), bach = esBach();
    const filas = [[T('Lente'), E.lente.id, T('Curso'), bach ? T('Bachillerato') : 'ESO'], []];
    if (CU.ok.R) filas.push([T('Marca de la R') + ' (cm)', cm(XO)]);
    filas.push([]); filas.push([T('Lente') + ' (cm)', (bach ? 's' : 'd_o') + ' (cm)', T('Nítida desde') + ' (cm)', T('hasta') + ' (cm)', (bach ? "s'" : 'd_i') + ' (cm)']);
    FILAS.forEach(r => { if (!CU.ok['xl_' + r]) return; filas.push(['xl', 'do', 'a', 'b', 'di'].map(k => CU.ok[k + '_' + r] ? String(CU.txt[k + '_' + r]) : '')); });
    filas.push([]);
    if (CU.rectaOk) filas.push([T('Corte con el eje') + ' (m⁻¹)', n2(CU.val.b)]);
    if (CU.ok.f) filas.push(["f'", String(CU.txt.f), String(CU.uni.f)]);
    if (CU.ok.P) filas.push(['P', String(CU.txt.P), String(CU.uni.P)]);
    if (CU.ok.fb) filas.push(["f' (Bessel)", String(CU.txt.fb), String(CU.uni.fb)]);
    if (CU.ok.pp) filas.push([T('Reto: lente a 18,0 cm de la R'), String(CU.txt.pd), String(CU.txt.pp)]);
    // para corregir: cuántas veces tuvo que intervenir el técnico y qué se contestó a la primera
    const NOM = { R: T('Marca de la R'), xl: T('Lente'), do: bach ? 's' : 'd_o', a: T('Nítida desde'), b: T('hasta'), di: bach ? "s'" : 'd_i', f: "f'", P: 'P', fb: "f' (Bessel)", pd: T('Reto') + ' 1', pp: T('Reto') + ' 2', b1: 'Bessel 1', b2: 'Bessel 2', recta: T('Recta'), reto: T('Reto') };
    const nombre = k => { const q = /^(xl|do|a|b|di)_r(\d)$/.exec(k); return q ? NOM[q[1]] + ' ' + q[2] : NOM[k] || k; };
    const ks = Object.keys(CU.fallos || {});
    filas.push([]);
    filas.push([T('Correcciones del técnico'), ks.reduce((n, k) => n + CU.fallos[k], 0), ks.map(k => nombre(k) + ': ' + CU.fallos[k]).join(' | ')]);
    const PREG = { ori: 'Cómo está la imagen', sin: 'Sin pantalla, ¿hay imagen?', media: 'Media lente tapada', virt: 'Lente a 7 cm de la R' };
    Object.keys(PREG).forEach(c => { const h = (CU.respHist || {})[c] || []; if (h.length) filas.push([T('Pregunta') + ': ' + T(PREG[c]), T('Intentos'), h.length, T('Primera respuesta'), opciones(c)[h[0]].txt]); });
    const texto = '﻿' + filas.map(f => f.map(c => `"${String(c).replace(/"/g, '""')}"`).join(sep)).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
    a.download = `banco-optico-${E.lente.id}-${E.curso}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function prepararCuaderno() {
    document.getElementById('guion-cab').addEventListener('click', () => { CU.guionAbierto = !CU.guionAbierto; renderGuion(); });
    prepararGrafica();
}
