# WAIRUA × PERDOURO

Prototipo educativo en gallego y castellano. La portada es una pantalla independiente con animación breve del equipo y un botón para entrar en `aula.html`. Allí se elige alumno, docente o familia, después curso y materia. El ejemplo disponible para 1.º de Bachillerato incluye dos pestañas de formulación, infografías animadas, preguntas con respuesta razonada y ejercicios imprimibles con soluciones separadas. Los cursos y materias sin recursos aparecen como próximos contenidos.

## Vista local

Desde la raíz, ejecuta `python3 -m http.server 8000` y abre `http://localhost:8000`. Los módulos de JavaScript requieren un servidor HTTP.

## Organización y datos

Las imágenes aportadas están en `assets/`. La portada utiliza una ilustración grupal original y el aula muestra figuras completas de Spot, Neko y SofIA con fondo transparente. No se cargan servicios externos ni se usan cookies, `localStorage` o `sessionStorage`. La elección de idioma se transmite en enlaces mediante el parámetro `lang`.

La titularidad y dirección de Wairua se tomaron del aviso legal de `GermanQuintana/wairua-master`. Faltan los datos de inscripción mercantil, que allí también figuran pendientes. Revisar la autorización de las imágenes y del nombre PERDOURO antes del lanzamiento institucional.
