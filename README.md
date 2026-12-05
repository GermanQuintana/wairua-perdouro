# WAIRUA × PERDOURO

Sitio educativo estático en gallego (por defecto) y castellano para el alumnado, las familias y el profesorado de Perdouro (Burela). Fondo negro por defecto y modo día. Idioma y tema viajan en la URL (`?lang=es&tema=dia`): no hay cookies, `localStorage`, analítica ni servicios externos.

## Vista local

Desde la raíz, `python3 -m http.server 8000` y abre `http://localhost:8000`. Los módulos de JavaScript necesitan un servidor HTTP.

## Estructura

| Ruta | Qué es |
| --- | --- |
| `index.html`, `js/landing.js` | Portada con intro breve (se puede saltar y respeta el movimiento reducido) y botón «Comezar». |
| `aula.html`, `js/aula.js`, `data/catalog.js` | Aula: perfil (alumnado, docente, familia), curso, apps, animaciones, vídeos (en preparación) y tareas. |
| `js/ui.js`, `css/site.css` | Cabecera, pie, idioma, tema y utilidades comunes. |
| `alumnado/formulacion.html` | Química: electrones de cada átomo con su color, fichas de Bohr, modelo 3D girable en X/Y/Z, redes cristalinas, práctica y constructor de sales. |
| `alumnado/xenetica.html` | Genética: nucleótidos como piezas que encajan, ADN/ARN/ARNm, cadena por tripletes, transcripción y traducción animadas. |
| `alumnado/trigonometria.html` | Trigonometría: para qué sirve, circunferencia unitaria con fórmulas junto a los ejes, semejanza, del círculo a la onda y medir una torre. |
| `tarefas/*.html`, `css/print.css`, `js/handout.js` | Fichas imprimibles (A4) con logo y mascota, de las que salen los PDF. |
| `descargas/` | PDF generados: `*-tarefa-{gl,es}.pdf` sin soluciones, `*-solucions-{gl,es}.pdf` cifrados, chuleta. |
| `assets/fuentes/` | Bricolage Grotesque y Atkinson Hyperlegible (licencia OFL), autoalojadas. |

## Datos de química

`js/chem-data.js` se genera con `tools/molecules.py` (RDKit): coordenadas 3D (ETKDG + MMFF), disposición 2D y electrones de Lewis con el átomo de origen de cada electrón. Para regenerarlo: `pip install rdkit` y `python3 tools/molecules.py`. El azufre de sulfatos y SO₃ se representa con octeto expandido, como se enseña en Bachillerato; la app lo indica.

## PDF y soluciones

Las soluciones **no están en este repositorio**, que es público. Se guardan en un archivo privado del proyecto y se inyectan solo al generar los PDF:

```
SOLUTIONS_FILE=/ruta/privada/solucions.js PDF_PASSWORD=... node tools/build-pdfs.js
```

Sin `SOLUTIONS_FILE` se regeneran solo las versiones del alumnado y la chuleta. Los PDF de soluciones se cifran con AES-256 (pypdf). La clave se entrega al titular por separado. Una clave puede compartirse, así que un PDF protegido no controla quién lo abre. Las fichas antiguas con soluciones siguen en el historial de Git y no deben reutilizarse como confidenciales.

## Aviso legal

La titularidad y dirección de Wairua proceden del aviso legal de `GermanQuintana/wairua-master`. Faltan los datos de inscripción mercantil. Revisar la autorización de imágenes y del nombre PERDOURO antes del lanzamiento institucional.
