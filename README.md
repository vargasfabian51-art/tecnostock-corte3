# TecnoStock - Proyecto Corte 3

## Presentación

TecnoStock es una aplicación web para organizar un inventario de tecnología, consultar un catálogo público de productos y administrar las cuentas de acceso. El proyecto integra HTML, Bootstrap, JavaScript, Fetch, Express y JSON Server. No necesita instalar MongoDB ni configurar una base de datos externa.

Asignatura: Programación Web. Docente: Carlos Adolfo Beltrán Castro. Unidades Tecnológicas de Santander.

## Integrantes

- Jeison Cepeda Vargas, documento 1005150274.

Modalidad de entrega: individual.

## Temática

Inventario de equipos, componentes y accesorios tecnológicos. Los artículos y precios iniciales son ejemplos académicos. El catálogo externo usa productos ficticios de DummyJSON; sus precios se muestran en USD y no se convierten automáticamente a COP.

## Objetivo general

Desarrollar una aplicación web que permita consultar y administrar artículos tecnológicos mediante perfiles de acceso, una base de datos JSON y el consumo de una API REST.

## Objetivos específicos

1. Implementar registro, inicio de sesión, cierre de sesión y cambio de contraseña.
2. Diferenciar los permisos del administrador y del usuario global.
3. Gestionar usuarios y artículos mediante peticiones Fetch.
4. Consultar una API pública e incorporar productos al inventario sin confundir su moneda.
5. Guardar los cambios de manera persistente mediante JSON Server.

## Justificación

El inventario de tecnología requiere información organizada sobre las referencias, los precios y las existencias. Una aplicación con perfiles permite que el administrador realice cambios y que los demás usuarios consulten la información. Al integrar un catálogo público se practica el consumo de servicios REST y se evita tener que escribir manualmente todos los datos de una nueva referencia.

## Requerimientos funcionales

- RF01: registrar usuarios nuevos con perfil global, nombre, correo y contraseña.
- RF02: iniciar sesión con una cuenta activa y validar la contraseña.
- RF03: mostrar nombre, correo, perfil, fecha y hora en una plantilla permanente con el logo.
- RF04: mostrar Inicio, APIREST, Artículos, Configuración, Contraseña y Salir al administrador.
- RF05: ocultar Configuración al usuario global y rechazar también sus peticiones directas a esa función.
- RF06: permitir al administrador crear, consultar, editar, desactivar y eliminar usuarios usando Fetch.
- RF07: permitir al administrador crear, consultar, editar y eliminar artículos; el perfil global puede consultarlos.
- RF08: consumir el catálogo público por categoría o ID, mostrar productos y gestionar errores de conexión.
- RF09: permitir al administrador agregar un producto del catálogo a los artículos conservando la moneda USD.
- RF10: cambiar la contraseña validando la clave actual y exigir un nuevo inicio de sesión.
- RF11: cerrar la sesión, invalidar el token y mostrar un mensaje de despedida.
- RF12: conservar usuarios y artículos al reiniciar el servidor y buscar artículos por nombre o categoría.

## Requerimientos no funcionales

- RNF01: diseño adaptable a computador, tableta y celular mediante Bootstrap y CSS.
- RNF02: aplicación ejecutable con Node.js 20 o superior; se recomienda Node.js LTS actual.
- RNF03: archivos separados de estructura, presentación, programación y documentación.
- RNF04: contraseñas guardadas con sal y hash; las respuestas de usuarios no incluyen el hash.
- RNF05: controles de autorización en el servidor, además de ocultar las opciones en la interfaz.
- RNF06: mensajes de validación en español, botones identificables y navegación por teclado.
- RNF07: almacenamiento local en db.json, sin claves de servicios externos ni cuentas de pago.
- RNF08: la consulta externa tiene tiempo máximo de espera y muestra un error si el proveedor no responde.

## Instalación y ejecución

1. Instalar Node.js LTS desde https://nodejs.org/ .
2. Descomprimir el ZIP y abrir la carpeta que contiene `package.json` en Visual Studio Code.
3. Abrir una terminal nueva y ejecutar:

```bash
npm install
npm start
```

4. Entrar a **http://localhost:3000**. No se abre el HTML directamente ni se usa Live Server para ejecutar este proyecto.
5. Para trabajar con reinicio automático se puede usar `npm run dev` en lugar de `npm start`. Nodemon ignora db.json para que guardar un usuario o artículo no reinicie el servidor ni interrumpa las sesiones.
6. Si PowerShell bloquea `npm.ps1`, usar `npm.cmd install` y `npm.cmd start`, o abrir CMD.
7. Para detener el servidor, presionar Ctrl+C en su terminal.

Bootstrap se sirve desde la instalación local. Una vez instaladas las dependencias, el inventario funciona sin internet; el catálogo público sí necesita conexión.

## Cuentas iniciales de demostración

| Perfil | Correo | Contraseña |
|---|---|---|
| Administrador | admin@tecnostock.com | Admin123! |
| Usuario global | usuario@tecnostock.com | Usuario123! |

Se crean únicamente al iniciar con la colección de usuarios vacía. Registrar una cuenta desde el formulario siempre genera un usuario global. Los datos nuevos se guardan en `db.json`. Si se cambia una contraseña, la tabla anterior deja de representar la clave actual de esa cuenta.

## Base de datos no relacional

`db.json` contiene dos colecciones: `usuarios` y `articulos`. JSON Server lee y persiste el archivo. Las rutas de usuarios usan su objeto `router.db`, y el CRUD de artículos pasa por el router de JSON Server, protegido por los controles de acceso de Express.

El archivo no se publica por HTTP. `localStorage` conserva solo el token de sesión; los usuarios y sus hashes se guardan en JSON Server. El servidor mantiene las sesiones en memoria durante un máximo de ocho horas; al reiniciarlo se debe iniciar sesión otra vez. La información de usuarios y artículos sí permanece.

## Estructura

```text
Proyecto_Corte3_Jeison_Cepeda/
  public/
    index.html
    panel.html
    css/estilos.css
    js/acceso.js
    js/panel.js
    js/articulos/modelo.js
    js/articulos/vista.js
    js/articulos/controlador.js
    img/logo.svg
  docs/
    APIREST.md
    ADAPTACION_CRUD.md
    PRUEBAS.md
    GITHUB.md
    Sustentacion.html
  db.json
  server.js
  package.json
  package-lock.json
  README.md
```

## Permisos

| Acción | Administrador | Usuario global |
|---|---|---|
| Ver Inicio y datos de su cuenta | Sí | Sí |
| Consultar API pública | Sí | Sí |
| Consultar artículos | Sí | Sí |
| Crear, editar y eliminar artículos | Sí | No |
| Importar productos del catálogo | Sí | No |
| Gestionar usuarios | Sí | No |
| Cambiar su contraseña y salir | Sí | Sí |

## API REST

La documentación de endpoints y el recorrido de las peticiones están en [docs/APIREST.md](docs/APIREST.md). El catálogo utiliza https://dummyjson.com/docs/products . El botón de consulta ejecuta Fetch hacia `/api/catalogo`, y nuestro servidor consulta el proveedor público con una URL fija y parámetros validados.

## Pruebas y sustentación

- [docs/PRUEBAS.md](docs/PRUEBAS.md): recorrido y resultados esperados para comprobar cada módulo.
- [docs/Sustentacion.html](docs/Sustentacion.html): presentación lista para abrir en el navegador y apoyar la exposición o la grabación. Incluye notas de demostración.
- La exposición o grabación debe realizarla el estudiante, según la modalidad autorizada por el docente.

## Adaptación del CRUD del semestre

El módulo Artículos adapta el CRUD de GiftCards trabajado este semestre: conserva una clase para cada registro, un Modelo que mantiene el arreglo, una Vista que muestra y completa los datos y un Controlador con indiceEditar, guardar, editar, cancelar y eliminar. Se cambiaron los campos para administrar inventario y se reemplazó localStorage por peticiones Fetch a JSON Server. La correspondencia se explica en [docs/ADAPTACION_CRUD.md](docs/ADAPTACION_CRUD.md).

## Repositorio GitHub e integrantes

Repositorio: [tecnostock-corte3](https://github.com/vargasfabian51-art/tecnostock-corte3).

El repositorio incluye el código fuente, README, base inicial y documentos. No se incluye `node_modules`. El repositorio es privado; el docente necesita acceso para revisarlo. [docs/GITHUB.md](docs/GITHUB.md) explica la entrega.

La referencia del enunciado a la clase del 20 de mayo se ha interpretado como una referencia al CRUD trabajado durante este semestre, dado que el curso comenzó en agosto. Por esa razón se reutilizó y adaptó la estructura del taller de GiftCards; esta interpretación no equivale a una confirmación del docente. La entrega se presenta de forma individual.

## Alcance académico

Esta solución está preparada para una demostración local. Los precios y artículos de muestra no son cotizaciones comerciales. Las cuentas iniciales son de práctica. Para un sistema real se necesitarían, entre otros ajustes, recuperación de contraseña, límites de intentos, HTTPS, copias de seguridad y una estrategia de sesiones para despliegue.

## Referencias

- Enunciado Proyecto Corte 3, profesor Carlos Adolfo Beltrán Castro.
- JSON Server 0.17.4: https://github.com/typicode/json-server/tree/v0.17.4
- Bootstrap 5.3: https://getbootstrap.com/docs/5.3/
- Express: https://expressjs.com/
- Fetch: https://developer.mozilla.org/es/docs/Web/API/Fetch_API
- DummyJSON: https://dummyjson.com/docs/products
