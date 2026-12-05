# WAIRUA × PERDOURO

Prototipo educativo en gallego y castellano. La portada es una pantalla independiente con animación breve del equipo y un botón para entrar en `aula.html`. Allí se elige alumno, docente o familia, después curso y materia. Los módulos disponibles para 1.º de Bachillerato incluyen formulación, genética y trigonometría, con modelos interactivos y ejercicios imprimibles con soluciones separadas. Los cursos y materias sin recursos aparecen como próximos contenidos.

## Vista local

Desde la raíz, ejecuta `python3 -m http.server 8000` y abre `http://localhost:8000`. Los módulos de JavaScript requieren un servidor HTTP.

## Organización y datos

Las imágenes aportadas están en `assets/`. La portada utiliza una ilustración grupal original y el aula muestra figuras completas de Spot, Neko y SofIA con fondo transparente. No se cargan servicios externos ni se usan cookies, `localStorage` o `sessionStorage`. La elección de idioma se transmite en enlaces mediante el parámetro `lang`.

La titularidad y dirección de Wairua se tomaron del aviso legal de `GermanQuintana/wairua-master`. Faltan los datos de inscripción mercantil, que allí también figuran pendientes. Revisar la autorización de las imágenes y del nombre PERDOURO antes del lanzamiento institucional.

## Módulos de 1.º de Bachillerato

Química ofrece tablas navegables de 17 familias y 51 ejemplos, vistas planas y espaciales animadas, pares de electrones con origen coloreado y recuentos paso a paso para Na₂O, CaO, CO₂ y carbonilos, controles de zoom y expansión, construcción de sales, retos y un cuaderno en PDF. La chuleta de 17 familias se descarga en PDF bilingüe o PNG por idioma. La vista espacial de grupos es conceptual: no afirma geometría molecular exacta ni representa redes cristalinas. El movimiento respeta la preferencia de movimiento reducido y puede pausarse. Genética muestra bases de ADN y ARN, pares, transcripción de la cadena molde y traducción de codones, además de un cuaderno. Trigonometría presenta una circunferencia unitaria arrastrable, valores de seno, coseno y tangente, un ejemplo de altura y una explicación dinámica de por qué en los ejes aparecen 0, ±1, y una tarea con soluciones cifradas. Los tres cuadernos incorporan gráficos, marca original, ejercicios contextualizados y espacio para responder. Los ejemplos se han contrastado con las guías de nomenclatura de IUPAC y con Molecular Biology of the Cell (NCBI Bookshelf).

Los PDF de soluciones para familias y docentes están cifrados con AES-256. La contraseña se entrega al titular del proyecto por separado y nunca se publica en el repositorio. La selección de perfil es una ruta de navegación, sin verificación de edad o identidad. La clave puede compartirse, por lo que un PDF protegido no equivale a controlar quién lo abre. Las antiguas fichas HTML con soluciones se han retirado de la rama actual; al tratarse de un repositorio público, siguen existiendo en el historial de Git y no deben reutilizarse como soluciones confidenciales.
