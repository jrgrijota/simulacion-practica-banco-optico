'use strict';
// ============================================================
//  Banco óptico · datos del laboratorio
//  Distancia focal imagen de cada lente convergente, en mm: es la
//  clave de la práctica. A, B y C son las de práctica (nivel
//  guiado); las numeradas, las del nivel libre: una por alumno.
//  Todas van en la misma montura, sin la focal escrita.
// ============================================================

const LENTES_GUIADA = [
    { id: 'A', f: 96, guiada: true },
    { id: 'B', f: 90, guiada: true },
    { id: 'C', f: 84, guiada: true },
];

// 30 focales de 75 a 104 mm, de milímetro en milímetro, repartidas sin orden entre los números
const LENTES_LIBRE = [14, 3, 27, 9, 21, 0, 17, 25, 6, 12, 29, 4, 19, 10, 23, 1, 16, 28, 7, 13, 22, 2, 26, 11, 18, 5, 24, 8, 20, 15]
    .map((k, i) => ({ id: i + 1, f: 75 + k }));
