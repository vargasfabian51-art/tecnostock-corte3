# Recorrido de pruebas

Ejecutar `npm install` y `npm start`, y entrar a http://localhost:3000 . Usar datos ficticios para las demostraciones. Las pruebas con modificaciones cambian db.json.

| Prueba | Procedimiento | Resultado esperado |
|---|---|---|
| Inicio sin sesión | Abrir /panel.html sin iniciar sesión | Regresa al formulario de acceso |
| Login incorrecto | Escribir una contraseña equivocada | Mensaje de error y no se abre el panel |
| Registro | Crear una cuenta con nombre, correo y clave de 6 o más caracteres | Registro exitoso; puede iniciar sesión como global |
| Correo duplicado | Registrar otra vez el mismo correo | Mensaje indicando que la cuenta ya existe |
| Perfil administrador | Entrar con admin@tecnostock.com / Admin123! | Menú con Inicio, APIREST, Artículos, Configuración, Contraseña y Salir |
| Perfil global | Entrar con usuario@tecnostock.com / Usuario123! | Puede consultar; no ve Configuración ni botones de escritura |
| Fecha y hora | Observar el encabezado | Muestra datos de usuario, fecha y un reloj que se actualiza |
| Crear artículo | En Artículos, completar Nuevo artículo | Se crea y aparece en la tabla |
| Editar artículo | Pulsar Editar y cambiar existencias | La tabla y el resumen de Inicio reflejan el cambio |
| Validación | Enviar artículo sin nombre o con existencias negativas | Mensaje de error y no se guarda |
| Eliminar artículo | Pulsar Eliminar, primero cancelar y después confirmar | Solo se borra al confirmar |
| Buscar artículo | Escribir nombre o categoría en el buscador | Se filtra la tabla; muestra mensaje si no hay coincidencias |
| API pública | En APIREST elegir una categoría y Consultar catálogo | Se muestran productos de DummyJSON y precios en USD |
| API por ID | Escribir un ID existente y consultar | Se muestra el producto solicitado |
| API inexistente | Escribir un ID muy grande, por ejemplo 999999 | Mensaje de producto no encontrado |
| API sin conexión | Desconectar internet antes de una consulta nueva | Mensaje de error, sin bloquear el resto del proyecto |
| Agregar desde catálogo | Como administrador, pulsar Agregar a mis artículos | Se guarda en el inventario conservando USD |
| Crear usuario | En Configuración, agregar una cuenta global | Aparece en la tabla y permite login |
| Editar usuario | Cambiar nombre, perfil o estado de una cuenta de prueba | La modificación se guarda y se aplica en el servidor |
| Desactivar | Marcar inactivo a un usuario de prueba | No permite iniciar sesión ni seguir usando su sesión anterior |
| Eliminar usuario | Borrar una cuenta de prueba | Desaparece; ya no permite el acceso |
| Proteger cuenta propia | Intentar desactivar o quitar el rol al administrador actual | El servidor rechaza la operación |
| Cambiar clave | Contraseña > actual y nueva confirmada | Cierra las sesiones y permite ingresar con la nueva clave |
| Cerrar sesión | Pulsar Salir | Regresa al acceso y muestra despedida |
| Recargar | Crear artículo y actualizar la página | El artículo permanece |
| Reiniciar servidor | Detener con Ctrl+C y ejecutar npm start | Los datos permanecen; hay que iniciar sesión de nuevo |

## Comprobación de permisos por HTTP

Aunque el usuario global intente llamar a `/api/usuarios` o enviar POST, PUT o DELETE a `/api/articulos`, recibe 403. Una petición sin token recibe 401. No se expone db.json mediante las rutas públicas. Las contraseñas y hashes no se devuelven en el listado de usuarios.

## Para demostrar Fetch

Abrir F12 > Red/Network. Crear, editar o borrar una cuenta desde Configuración. Se observan las peticiones GET, POST, PUT y DELETE a `/api/usuarios`, sus cuerpos JSON y las respuestas. Repetir en Artículos y en APIREST. En la consulta externa se verá `/api/catalogo`; el servidor es quien hace la segunda petición al proveedor público.
