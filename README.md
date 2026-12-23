# Banco óptico: la lente convergente — Simulación Interactiva

Práctica de laboratorio simulada para **Física y Química de 4.º de ESO y Física de 2.º de Bachillerato**: en un banco
óptico de un metro, el alumno busca con una pantalla la imagen que una lente convergente forma de una letra R
iluminada, mide las distancias en la regla del banco y obtiene la **distancia focal** y la **potencia** de la lente con
la recta de los inversos de las distancias.

Forma parte de la gama **Prácticas de laboratorio** de [simulaciencia.es](https://simulaciencia.es). Está en español,
inglés (`?lang=en`), catalán (`?lang=ca`), euskera (`?lang=eu`) y gallego (`?lang=gl`): los textos están en
`js/i18n-{en,ca,eu,gl}.js`, con el texto español como clave (el motor `i18n.js` está en el almacén común).

## Lo que deja ver

Con la luz de la sala apagada y **niebla**, se ve por dónde va la luz: la que sale de cada punto de la R se abre, la
lente la vuelve a juntar en un punto (la imagen) y, pasado ese punto, se abre otra vez. Eso no se ve en un banco real
sin humo ni en un dibujo de tres rayos.

## Qué ideas erróneas trabaja

- **«Si tapo media lente, sale media imagen»:** una cartulina tapa la mitad de arriba de la lente; la R sigue entera,
  con menos luz.
- **«Sin pantalla no hay imagen»:** con niebla, al alejar la pantalla se ve que la luz se sigue juntando en el mismo
  sitio.
- **«La imagen la forman tres rayos»:** en Bachillerato se pueden superponer los tres rayos de los libros; la cartulina
  para alguno y la imagen sigue ahí.
- **«La imagen solo está invertida de arriba abajo»:** la R no es simétrica, y el recuadro dice desde dónde se mira.
- **«Cuanto más lejos la pantalla, más grande y nítida»:** pasado el cruce, la pantalla recoge manchas.
- **«Tan cerca no hay imagen»:** con la lente a 7 cm no se recoge en la pantalla, pero se ve mirando por la lente
  (imagen virtual, la lupa).

La propia simulación evita alimentar otras ideas: la luz de cada punto sale hacia todas partes (la que no entra en el
vidrio muere en la montura), es continua y no un haz de rayas, se desvía en las dos caras del vidrio (vista «El vidrio,
de canto») y una imagen mayor es menos luminosa.

## Niveles

- **Guiada:** diez pasos y un cuaderno en pantalla. Un técnico revisa cada valor: si lo apuntado es lo que marca el
  índice del jinete, si la pantalla está de verdad en el borde de la zona nítida y si se ha confundido la marca de la
  regla con una distancia. Lentes A, B y C.
- **Libre (con guion en papel):** la práctica no comprueba nada. 30 lentes numeradas, una por alumno; su distancia
  focal (la clave) está en `js/lentes.js`.
- **ESO / Bachillerato:** en la ESO las distancias se apuntan en positivo (*d*o, *d*i), la recta de pendiente −1 se
  coloca a ojo y el reto es predecir dónde saldrá la imagen. En Bachillerato se usa el convenio DIN (*s* negativa), la
  recta se ajusta por mínimos cuadrados y el reto es el método de Bessel.

## Cómo se maneja

- La **lente** y la **pantalla** se arrastran por el banco, o con las flechas (1 mm; con Mayús, 1 cm) con el foco en
  su jinete. La diapositiva con la R y la lámpara están fijas.
- Al tocar un jinete, la **vista ampliada ×6** enseña su índice rojo sobre la regla milimetrada.
- El recuadro **«La pantalla, mirando hacia la lámpara»** enseña la imagen de frente.
- Botones: **Luz de la sala**, **Niebla**, **Cartulina**, **Rayos de los libros** (Bachillerato) y **Mirar por la
  lente**.

## Cómo está hecha

SVG sin bibliotecas. Vista de tres cuartos con una sola proyección para toda la escena (`js/kit-optica.js`): 1 px ≈
0,78 mm a lo largo del banco. Lo que no se mueve (pared, encimera, perfil y lámpara) va en un SVG aparte para no
repintar sus texturas al arrastrar.

- `js/lentes.js`: distancias focales (la clave).
- `js/kit-optica.js`: el material (perfil con cinta métrica, jinetes, lámpara, portadiapositivas, lente, pantalla).
- `js/banco.js`: el banco, la luz en el aire, los rayos y las vistas ampliadas.
- `js/practica.js`: estado, óptica (lente delgada) y manejo.
- `js/cuaderno.js`: guion, cuaderno, técnico, gráfica y CSV.

Criterio: nada de ruido oculto. Lo que hace bailar cada medida es que la imagen no salta de borrosa a nítida: hay unos
milímetros en los que se ve igual de bien (mancha de luz menor de 1,6 mm), más cuanto más lejos se forma.

## Parámetros del enlace

`?nivel=guiada|libre`, `?curso=eso|bach`, `?lente=A|B|C|1…30`, `?fijo=1` (no deja cambiarlos) y `?tema=claro|oscuro|contraste`.

## Licencia

Código bajo licencia MIT (`LICENSE`). Contenido educativo bajo CC BY-SA 4.0 (`LICENSE-CONTENT.md`).

## Piezas comunes (almacén)

Estas piezas no tienen copia en este repo: se cargan del almacén común [simulacion-comun](https://github.com/jrgrijota/simulacion-comun), así un arreglo se hace una sola vez para todas las prácticas.

- `laboratorio/laboratorio.css`: hoja común de las prácticas. Después va `css/practica.css` (los añadidos de esta práctica) y, la última, `laboratorio/laboratorio-horizontal.css` (móvil girado).
- `laboratorio/kit.js`: material común dibujado en SVG (degradados, lupa, manómetros, jeringa, llaves, placa, termómetro, gráfica…), cuando la práctica lo usa.
- `laboratorio/material/*.js`: piezas de la biblioteca de material de laboratorio, cuando la práctica las usa.
- `i18n.js` (motor de idiomas) y `estadisticas.js`.

Todas en `https://simulaciencia.es/simulacion-comun/v1/`.
