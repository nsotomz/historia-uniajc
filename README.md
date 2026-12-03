# El circuito de la UNIAJC

Recorrido interactivo por la historia de la **Institución Universitaria Antonio José Camacho (UNIAJC / UniCamacho)**, de Cali, Colombia, entre 1895 y 2026.

La institución nació de la electrónica, así que el sitio funciona como un circuito: un camino en SVG que pasa por cinco zonas, una por época, con 35 paradas. Cada parada tiene una foto histórica tipo polaroid. Al abrir una parada, la foto vuela al centro y aparece su ficha. Con «Siguiente», un marcador recorre el trazo hasta la próxima parada y el tramo recorrido se ilumina con el color de la época.

Está hecho con HTML, CSS y JavaScript puro, sin frameworks ni paso de compilación, para publicarlo tal cual en GitHub Pages.

## Cómo se usa

| Acción | Computador | Celular |
|---|---|---|
| Moverse por el circuito | Arrastrar, rueda del mouse o minimapa | Deslizar |
| Abrir una parada | Clic en la foto, o Enter sobre ella | Tocar la foto |
| Anterior / siguiente | Botones del panel o flechas ← → | Botones del panel o deslizar a los lados |
| Cerrar | Esc, la X o clic fuera | La X o deslizar la hoja hacia abajo |
| Saltar a una época | Barra inferior de 5 segmentos | Igual |
| Recorrido automático | Botón «Recorrido guiado» (con pausa y reanudar) | Igual |

- En pantallas angostas el camino se vuelve vertical y la ficha aparece como hoja inferior.
- Si el sistema tiene activado «reducir movimiento», no hay vuelos ni parallax: solo fundidos.
- Las paradas visitadas se guardan en el navegador (localStorage). «Volver a empezar» las borra.
- Tiene modo claro y oscuro: sigue el del sistema y se puede cambiar con el botón ◐.

## Estructura

```
index.html          Página única
css/styles.css      Estilos (colores por época, modo claro/oscuro, responsivo)
js/data.js          Épocas e hitos (todo el contenido está aquí)
js/app.js           Interacción: cámara, circuito, animación FLIP, recorrido guiado
img/                Fotos optimizadas (webp, menos de 300 KB cada una)
fotos-extra/        Lugar para fotos de 2019 a 2026 (hoy vacío)
.nojekyll           Hace que GitHub Pages sirva los archivos tal cual
```

Todas las rutas son relativas, así que el sitio funciona en un subdirectorio, por ejemplo `https://usuario.github.io/historia-uniajc/`.

## Verlo en local

Los navegadores bloquean algunas funciones cuando se abre el archivo con doble clic, así que conviene usar un servidor local. Desde esta carpeta:

```bash
python -m http.server 8000
```

(En macOS o Linux puede ser `python3 -m http.server 8000`.) Luego abre <http://localhost:8000> en el navegador.

## Reemplazar una foto faltante

Los hitos sin foto muestran un marcador gráfico con el color de su época y un ícono (libro, chip, edificio o medalla). Para cambiarlo por una foto:

1. Prepara la imagen: máximo 1400 px de ancho, formato `.webp` o `.jpg`, menos de 300 KB, nombre en minúsculas y sin tildes.
2. Guárdala en `img/` con el nombre sugerido de la tabla.
3. En `js/data.js`, en ese hito, cambia `img: null` por la ruta y agrega el tamaño en píxeles, el texto alternativo, la página y el pie de foto. Por ejemplo:

```js
{ era: 1, fecha: "1940", titulo: "Medalla Santander", texto: "...",
  img: "img/medalla-santander.webp", w: 800, h: 600,
  alt: "Descripción de lo que se ve en la foto.",
  pagina: 143, pie: "Pie de foto del libro", icono: "medalla" },
```

El crédito del panel se arma solo: «Libro 45 años, UNIAJC, 2013, p. X». Si la foto viene de otra fuente, cambia el texto de `pagina` por la referencia completa. Si quieres mover el encuadre de la miniatura, agrega `pos: "50% 20%"`.

**Fotos de 2019 a 2026:** solo se deben usar fotos que estén en `fotos-extra/` y cuya autoría se conozca, con su atribución. Copia el original en `fotos-extra/`, guarda la versión optimizada en `img/` y sigue los pasos anteriores.

| # | Hito | Archivo sugerido |
|---|---|---|
| 3 | Medalla Santander (1940) | `img/medalla-santander.webp` |
| 4 | Fallece Camacho (1945) | `img/fallece-camacho.webp` |
| 8 | Convenio con Univalle (1972) | `img/convenio-univalle-1972.webp` |
| 10 | Licencia del Icfes (1976) | `img/licencia-icfes-1976.webp` |
| 14 | Estatutos y primeros tecnólogos (1995) | `img/estatutos-tecnologos-1995.webp` |
| 15 | Llegan nuevas áreas (1995) | `img/nuevas-areas-1995.webp` |
| 17 | Biblioteca propia (1998) | `img/biblioteca-san-roque.webp` |
| 18 | Adiós al Instituto Técnico (2000) | `img/mudanza-2000.webp` |
| 20 | Jóvenes en Acción (2002–2003) | `img/jovenes-en-accion.webp` |
| 21 | Primeras ingenierías (2005) | `img/primeras-ingenierias.webp` |
| 24 | Nace la FEDV (2008) | `img/fedv-2008.webp` |
| 25 | Cumple 40 años (2010) | `img/cuarenta-anos.webp` |
| 26 | Certificación de calidad (2010) | `img/certificacion-calidad-2010.webp` |
| 27 | Pedagogía y Ciencias Sociales (2011) | `img/pedagogia-ciencias-sociales.webp` |
| 29 | Primera acreditación de alta calidad (2019) | `img/acreditacion-gestion-empresarial.webp` |
| 30 | Dos programas más (2019) | `img/acreditacion-electronica-contabilidad.webp` |
| 31 | Sistemas de Información (2020) | `img/acreditacion-sistemas-informacion.webp` |
| 32 | Calidad institucional (2021) | `img/calidad-institucional-2021.webp` |
| 33 | Nuevo rector (2022) | `img/nuevo-rector-2022.webp` |
| 34 | Primera piedra (2026) | `img/primera-piedra-smart-campus.webp` |
| 35 | Edificio inteligente (2026) | `img/edificio-inteligente-2026.webp` |

## Fotos incluidas

Extraídas del PDF del libro «45 años construyendo universidad con calidad, excelencia y compromiso social» (UNIAJC, 2013). Son las imágenes incrustadas en el PDF, a su resolución original (entre 270 y 800 px de ancho); no se ampliaron.

| Archivo | Hito | Página del libro | Pie de foto original |
|---|---|---|---|
| `camacho-retrato.webp` | 1 | 143 | Antonio José Camacho |
| `instituto-tecnico.webp` | 2 | 94 | Instituto Técnico Industrial Antonio José Camacho |
| `tulio-ramirez.webp` | 5 | 144 | Tulio Ramírez, sentado en el centro |
| `clase-electronica.webp` | 6 | 96 | Clase de electrónica |
| `practica-laboratorios.webp` | 7 | 97 | Práctica de estudiantes en laboratorios de electrónica |
| `primera-promocion-1975.webp` | 9 | 97 | Primera promoción de Electrónica (1975) |
| `inauguracion-labs-sistemas.webp` | 11 | 113 | Inauguración de los Laboratorios de Sistemas, 14 de febrero de 1992 |
| `grupo-fundador.webp` | 12 | 115 | En la fotografía: Edgar Fernando Muñoz Torres, … Jairo Panesso Tascón, Iván Enrique Ramos Calderón … |
| `acuerdo-029.webp` | 13 | 114 | Acuerdo 029 del 22 de diciembre de 1993 |
| `sala-sistemas-itm.webp` | 16 | 118 | Sala de Sistemas ITM |
| `taller-vida-universitaria.webp` | 19 | 128 | Taller Preparación para la Vida Universitaria |
| `convenio-parquesoft.webp` | 22 | 131 | Orlando Rincón, presidente de la Fundación Parquesoft, y Jairo Panesso Tascón, rector UNIAJC |
| `resolucion-963.webp` | 23 | 131 | Resolución 963 del 2007 |
| `portada-libro.webp` | 28 | portadilla | Página de título del libro |

## Publicar en GitHub Pages

Desde esta carpeta, con Git instalado:

```bash
git init
git branch -M main
git add index.html css js img fotos-extra README.md .nojekyll
git commit -m "Sitio interactivo: historia de la UNIAJC 1895-2026"
```

**Opción A, con GitHub CLI** (`gh auth login` la primera vez):

```bash
gh repo create historia-uniajc --public --source . --remote origin --push
```

**Opción B, manual:** en github.com crea un repositorio vacío llamado `historia-uniajc` (sin README ni licencia) y luego:

```bash
git remote add origin https://github.com/TU-USUARIO/historia-uniajc.git
git push -u origin main
```

**Activar Pages:** en el repositorio, ve a *Settings › Pages*. En *Build and deployment › Source* elige *Deploy from a branch*, en *Branch* elige `main` y la carpeta `/ (root)`, y pulsa *Save*. En uno o dos minutos el sitio queda en `https://TU-USUARIO.github.io/historia-uniajc/`.

Para publicar cambios después: `git add -A`, `git commit -m "..."` y `git push`.

## Notas sobre las fuentes

\* Fecha con diferencias entre fuentes: el libro sitúa el inicio de la Escuela en 1970 y una tesis de la Universidad Icesi, en 1969. El Acuerdo 029 se cita el 22 o el 21 de diciembre de 1993. No se verificaron hechos de 2014 a 2018.

## Créditos

- Contenido: libro «45 años construyendo universidad con calidad, excelencia y compromiso social» (UNIAJC, 2013, ISBN 978-958-8292-58-8); uniajc.edu.co; Alcaldía de Cali; Noticias Caracol.
- Fotografías históricas: del mismo libro. Según su página de créditos, las fotografías son de Armando Rojas y del archivo de la UNIAJC. El libro indica «Todos los derechos reservados»: el uso aquí es educativo y sin fines comerciales.
- Tipografías: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) y [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4), de Google Fonts.
- Colores institucionales: amarillo `#F2B705`, azul `#1F5FBF`, rojo `#D42E3F`; para las épocas 4 y 5, verde azulado `#0F8B8D` y violeta `#7B4FB3`.
