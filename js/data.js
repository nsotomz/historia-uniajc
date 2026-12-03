/*
 * Datos del recorrido: épocas e hitos de la UNIAJC (1895–2026).
 * Para reemplazar un marcador por una foto: copia la imagen optimizada en img/
 * y completa los campos img, w, h y alt del hito (ver README.md).
 */
window.UNIAJC = {
  libro: "Libro 45 años, UNIAJC, 2013",

  eras: [
    { id: 1, nombre: "Raíces", gigante: "Raíces", corto: "Raíces", rango: "1895–1969", color: "#F2B705", tinta: "#221A00",
      resumen: "Antonio José Camacho impulsa la educación técnica en Cali; su nombre queda en el Instituto Técnico Industrial, la casa de la futura UNIAJC." },
    { id: 2, nombre: "Escuela de Electrónica", gigante: "Escuela de\nElectrónica", corto: "Electrónica", rango: "1970–1992", color: "#1F5FBF", tinta: "#FFFFFF",
      resumen: "Con 24 estudiantes arranca la Escuela de Electrónica: llegan laboratorios, la primera promoción y la licencia del Icfes." },
    { id: 3, nombre: "Instituto Tecnológico", gigante: "Instituto\nTecnológico", corto: "Tecnológico", rango: "1993–2007", color: "#D42E3F", tinta: "#FFFFFF",
      resumen: "El Acuerdo 029 crea el Instituto Tecnológico Municipal; llegan nuevas áreas, biblioteca propia, el CEFTEL y las primeras ingenierías." },
    { id: 4, nombre: "Institución Universitaria", gigante: "Institución\nUniversitaria", corto: "Universitaria", rango: "2007–2013", color: "#0F8B8D", tinta: "#FFFFFF",
      resumen: "La Resolución 963 la convierte en Institución Universitaria; nacen la FEDV y nuevas facultades, y llega la certificación de calidad." },
    { id: 5, nombre: "Acreditación y campus", gigante: "Acreditación\ny campus", corto: "Acreditación", rango: "2019–2026", color: "#7B4FB3", tinta: "#FFFFFF",
      resumen: "Programas con alta calidad, concepto favorable de calidad institucional y la primera piedra del Smart Campus Norte." }
  ],

  /*
   * Campos de cada hito:
   *  era, fecha, titulo, texto, fuente
   *  img/w/h/alt/pagina/pie  -> foto extraída del libro (o null si no hay)
   *  icono                   -> libro | chip | edificio | medalla (marcador cuando no hay foto)
   *  archivo                 -> nombre sugerido para la foto que falta
   *  pos                     -> encuadre de la miniatura (object-position)
   *  dudosa                  -> true si la fecha difiere entre fuentes (se muestra *)
   */
  hitos: [
    // ÉPOCA 1 · Raíces
    { era: 1, fecha: "17 de marzo de 1895", titulo: "Nace Antonio José Camacho",
      texto: "Caleño y abogado que impulsó la educación técnica para jóvenes de origen humilde.",
      img: "img/camacho-retrato.webp", w: 531, h: 688, pos: "50% 22%", pagina: 143,
      alt: "Retrato en blanco y negro de Antonio José Camacho, de traje y corbata.",
      pie: "Antonio José Camacho", icono: "libro" },
    { era: 1, fecha: "13 de noviembre de 1933", titulo: "Abre la Escuela de Artes y Oficios",
      texto: "Tras los Acuerdos 25 y 26 del Concejo de Cali, empieza la formación de técnicos industriales.",
      img: "img/instituto-tecnico.webp", w: 658, h: 489, pagina: 94,
      alt: "Fachada del Instituto Técnico Industrial Antonio José Camacho, con un árbol en primer plano.",
      pie: "Instituto Técnico Industrial Antonio José Camacho", icono: "edificio" },
    { era: 1, fecha: "1940", titulo: "Medalla Santander",
      texto: "El Gobierno premia a Camacho con la Medalla al Mérito General Francisco de Paula Santander.",
      img: null, icono: "medalla", archivo: "medalla-santander.webp" },
    { era: 1, fecha: "18 de mayo de 1945", titulo: "Fallece Camacho",
      texto: "Su nombre queda en el Instituto Técnico Industrial, la “casa” de la futura UNIAJC.",
      img: null, icono: "edificio", archivo: "fallece-camacho.webp" },
    { era: 1, fecha: "1945", titulo: "Nace la Universidad del Valle",
      texto: "Idea de Tulio Ramírez, quien luego crea la Escuela de Tecnología en Electrónica.",
      img: "img/tulio-ramirez.webp", w: 608, h: 402, pagina: 144,
      alt: "Fotografía de grupo en dos filas; Tulio Ramírez aparece sentado en el centro.",
      pie: "Tulio Ramírez, sentado en el centro", icono: "libro" },

    // ÉPOCA 2 · Escuela de Electrónica
    { era: 2, fecha: "2 de marzo de 1970", dudosa: true, titulo: "Inicia la Escuela de Electrónica",
      nota: "El libro sitúa el inicio de la Escuela en 1970 y una tesis de la Universidad Icesi, en 1969.",
      texto: "Arranca con 24 estudiantes y autorización del Ministerio de Educación.",
      img: "img/clase-electronica.webp", w: 581, h: 407, pagina: 96,
      alt: "Un estudiante conecta cables en un tablero de electrónica durante una clase.",
      pie: "Clase de electrónica", icono: "chip" },
    { era: 2, fecha: "1970", titulo: "Equipos desde España",
      texto: "El municipio dona laboratorios y llegan 7 profesores de tiempo completo.",
      img: "img/practica-laboratorios.webp", w: 558, h: 405, pagina: 97,
      alt: "Estudiantes en una práctica de laboratorio de electrónica, alrededor de un equipo de medición.",
      pie: "Práctica de estudiantes en laboratorios de electrónica", icono: "chip" },
    { era: 2, fecha: "1972", titulo: "Convenio con Univalle",
      texto: "Alquiler de laboratorios de Ingeniería Eléctrica en la sede Meléndez.",
      img: null, icono: "chip", archivo: "convenio-univalle-1972.webp" },
    { era: 2, fecha: "1975", titulo: "Primera promoción",
      texto: "Catorce egresados salen al mercado laboral.",
      img: "img/primera-promocion-1975.webp", w: 795, h: 479, pagina: 97,
      alt: "La primera promoción de Electrónica de 1975, de pie en fila durante una ceremonia.",
      pie: "Primera promoción de Electrónica (1975)", icono: "medalla" },
    { era: 2, fecha: "1976", titulo: "Licencia del Icfes",
      texto: "El Acuerdo 319 autoriza oficialmente el funcionamiento.",
      img: null, icono: "libro", archivo: "licencia-icfes-1976.webp" },
    { era: 2, fecha: "14 de febrero de 1992", titulo: "Laboratorios de Sistemas",
      texto: "Se inauguran con el alcalde Mauricio Guzmán Cuevas.",
      img: "img/inauguracion-labs-sistemas.webp", w: 393, h: 280, pagina: 113,
      alt: "El alcalde Mauricio Guzmán Cuevas descubre una placa en la inauguración de los Laboratorios de Sistemas.",
      pie: "Inauguración de los Laboratorios de Sistemas, 14 de febrero de 1992", icono: "chip" },
    { era: 2, fecha: "1992", titulo: "Luz verde del Icfes",
      texto: "Aprueba el estudio para ser Instituto Tecnológico y se expide la Ley 30.",
      img: "img/grupo-fundador.webp", w: 759, h: 461, pagina: 115,
      alt: "Grupo de docentes y directivos, de pie y en traje, posando en un salón.",
      pie: "Docentes y directivos, entre ellos Jairo Panesso Tascón e Iván Enrique Ramos Calderón", icono: "libro" },

    // ÉPOCA 3 · Instituto Tecnológico
    { era: 3, fecha: "22 de diciembre de 1993", dudosa: true, titulo: "Nace el Instituto Tecnológico Municipal",
      nota: "El Acuerdo 029 se cita el 22 o el 21 de diciembre de 1993.",
      texto: "El Acuerdo 029 crea las facultades de Electrónica y de Sistemas, con 463 estudiantes.",
      img: "img/acuerdo-029.webp", w: 469, h: 610, pos: "50% 12%", pagina: 114,
      alt: "Portada del Acuerdo 029 del Concejo de Santiago de Cali, de diciembre de 1993.",
      pie: "Acuerdo 029 del 22 de diciembre de 1993", icono: "libro" },
    { era: 3, fecha: "1995", titulo: "Estatutos y primeros tecnólogos",
      texto: "El Icfes ratifica los estatutos y 341 egresados reciben el título de Tecnólogo en Electrónica.",
      img: null, icono: "medalla", archivo: "estatutos-tecnologos-1995.webp" },
    { era: 3, fecha: "20 de octubre de 1995", titulo: "Llegan nuevas áreas",
      texto: "La Resolución 10 crea programas de administración, contabilidad, finanzas, mercadeo y comercio internacional.",
      img: null, icono: "libro", archivo: "nuevas-areas-1995.webp" },
    { era: 3, fecha: "1996", titulo: "Crece la comunidad",
      texto: "Primera promoción de Sistemas, convenio con Oracle y primer encuentro de egresados.",
      img: "img/sala-sistemas-itm.webp", w: 570, h: 407, pagina: 118,
      alt: "Estudiantes observan un equipo de automatización en la Sala de Sistemas del ITM.",
      pie: "Sala de Sistemas ITM", icono: "chip" },
    { era: 3, fecha: "21 de julio de 1998", titulo: "Biblioteca propia",
      texto: "Se inaugura en la sede San Roque.",
      img: null, icono: "libro", archivo: "biblioteca-san-roque.webp" },
    { era: 3, fecha: "2000", titulo: "Adiós al Instituto Técnico",
      texto: "Tras 30 años de hospedaje, se muda; presenta bandera y escudo y estrena nodo propio de internet.",
      img: null, icono: "edificio", archivo: "mudanza-2000.webp" },
    { era: 3, fecha: "21 de junio de 2001", titulo: "Nace el CEFTEL",
      texto: "La Resolución 07 crea el Centro de Formación Técnica Laboral.",
      img: "img/taller-vida-universitaria.webp", w: 528, h: 370, pagina: 128,
      alt: "Auditorio lleno de estudiantes sentados durante un taller.",
      pie: "Taller Preparación para la Vida Universitaria", icono: "libro" },
    { era: 3, fecha: "2002–2003", titulo: "Jóvenes en Acción",
      texto: "Logra el tercer puesto nacional en las primeras cuatro convocatorias; nace el CREAD.",
      img: null, icono: "medalla", archivo: "jovenes-en-accion.webp" },
    { era: 3, fecha: "20 de mayo de 2005", titulo: "Primeras ingenierías",
      texto: "Registro calificado para Ingeniería Electrónica e Ingeniería de Sistemas.",
      img: null, icono: "chip", archivo: "primeras-ingenierias.webp" },
    { era: 3, fecha: "2006", titulo: "Alianza con Parquesoft",
      texto: "Dos convenios para emprendimiento y desarrollo tecnológico.",
      img: "img/convenio-parquesoft.webp", w: 472, h: 389, pagina: 131,
      alt: "Orlando Rincón, presidente de la Fundación Parquesoft, junto a Jairo Panesso Tascón, rector de la UNIAJC.",
      pie: "Orlando Rincón, presidente de la Fundación Parquesoft, y Jairo Panesso Tascón, rector UNIAJC", icono: "chip" },

    // ÉPOCA 4 · Institución Universitaria
    { era: 4, fecha: "10 de diciembre de 2007", titulo: "Ya es Institución Universitaria",
      texto: "La Resolución 963 de 2007 lo oficializa en un acto en el Concejo de Cali.",
      img: "img/resolucion-963.webp", w: 268, h: 366, pos: "50% 0%", pagina: 131,
      alt: "Primera página de la Resolución 963 de 2007 del Ministerio de Educación Nacional.",
      pie: "Resolución 963 del 2007", icono: "libro" },
    { era: 4, fecha: "Diciembre de 2008", titulo: "Nace la FEDV",
      texto: "Facultad de Educación a Distancia y Virtual, con la decana Zoraida Palacio.",
      img: null, icono: "chip", archivo: "fedv-2008.webp" },
    { era: 4, fecha: "2 de marzo de 2010", titulo: "Cumple 40 años",
      texto: "Condecoraciones para la UNIAJC y para su rector, Jairo Panesso Tascón.",
      img: null, icono: "medalla", archivo: "cuarenta-anos.webp" },
    { era: 4, fecha: "Junio de 2010", titulo: "Certificación de calidad",
      texto: "Recibe ISO 9001 y NTCGP 1000 (Icontec e IQNET).",
      img: null, icono: "medalla", archivo: "certificacion-calidad-2010.webp" },
    { era: 4, fecha: "2011", titulo: "Pedagogía y Ciencias Sociales",
      texto: "Nacen la Escuela de Pedagogía y, en agosto, la Facultad de Ciencias Sociales y Humanas.",
      img: null, icono: "libro", archivo: "pedagogia-ciencias-sociales.webp" },
    { era: 4, fecha: "Diciembre de 2013", titulo: "Libro de los 45 años",
      texto: "Más de 7.000 egresados y el Plan Estratégico de Desarrollo 2012-2019.",
      img: "img/portada-libro.webp", w: 1345, h: 1343, pos: "50% 100%", pagina: "portadilla",
      alt: "Portadilla del libro «45 años construyendo universidad con calidad, excelencia y compromiso social», con el logo de la institución.",
      pie: "Portadilla del libro", icono: "libro" },

    // ÉPOCA 5 · Acreditación y campus (fotos solo desde fotos-extra/)
    { era: 5, fecha: "24 de julio de 2019", titulo: "Primera acreditación de alta calidad",
      texto: "Para Tecnología en Gestión Empresarial (Res. 007-588).",
      img: null, icono: "medalla", archivo: "acreditacion-gestion-empresarial.webp" },
    { era: 5, fecha: "11 de septiembre de 2019", titulo: "Dos programas más",
      texto: "Electrónica Industrial y Contabilidad Sistematizada reciben alta calidad.",
      img: null, icono: "medalla", archivo: "acreditacion-electronica-contabilidad.webp" },
    { era: 5, fecha: "11 de noviembre de 2020", titulo: "Sistemas de Información",
      texto: "Alta calidad por cuatro años (Res. 021390).",
      img: null, icono: "chip", archivo: "acreditacion-sistemas-informacion.webp" },
    { era: 5, fecha: "30 de abril de 2021", titulo: "Calidad institucional",
      texto: "El Ministerio da concepto favorable por siete años.",
      img: null, icono: "medalla", archivo: "calidad-institucional-2021.webp" },
    { era: 5, fecha: "2022", titulo: "Nuevo rector",
      texto: "Hugo Alberto González López, periodo 2022-2026; promesa de compra de un predio en el norte.",
      img: null, icono: "edificio", archivo: "nuevo-rector-2022.webp" },
    { era: 5, fecha: "Marzo de 2026", titulo: "Primera piedra",
      texto: "Comienza el Smart Campus Norte, en Yumbo.",
      img: null, icono: "edificio", archivo: "primera-piedra-smart-campus.webp" },
    { era: 5, fecha: "22 de abril de 2026", dudosa: true, titulo: "Edificio inteligente",
      nota: "La fecha de este hito difiere entre las fuentes consultadas.",
      texto: "Primero de ocho edificios del plan maestro de 35.000 m², con más de $12.400 millones.",
      img: null, icono: "chip", archivo: "edificio-inteligente-2026.webp" }
  ],

  fuenteTexto: {
    libro: "Libro «45 años construyendo universidad con calidad, excelencia y compromiso social» (UNIAJC, 2013)",
    reciente: "uniajc.edu.co, Alcaldía de Cali y Noticias Caracol"
  },

  nota: "* Fecha con diferencias entre fuentes: el libro sitúa el inicio de la Escuela en 1970 y una tesis de la Universidad Icesi, en 1969. El Acuerdo 029 se cita el 22 o el 21 de diciembre de 1993. No se verificaron hechos de 2014 a 2018.",

  fuentes: [
    "Libro «45 años construyendo universidad con calidad, excelencia y compromiso social» (UNIAJC, 2013, ISBN 978-958-8292-58-8).",
    "uniajc.edu.co",
    "Alcaldía de Cali",
    "Noticias Caracol"
  ]
};
