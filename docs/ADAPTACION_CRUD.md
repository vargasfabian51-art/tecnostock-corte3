# Adaptación del CRUD de GiftCards a Artículos

Se tomó como base el taller de GiftCards desarrollado este semestre. Se conserva su separación en Modelo, Vista y Controlador, el arreglo de registros, la creación de objetos, el recorrido con for, push, splice y la variable indiceEditar. Se adaptaron los campos y el guardado para integrarlo con TecnoStock y sus perfiles.

La referencia a mayo en el PDF se interpretó como una referencia al ejercicio del semestre actual. No se cuenta con una confirmación del profesor sobre esa fecha.

## Correspondencia entre el taller y el proyecto

| Taller de GiftCards | Proyecto TecnoStock | Función |
|---|---|---|
| GiftCard | Articulo | Representa un registro |
| ModeloGiftCard | ModeloArticulo | Mantiene y modifica el arreglo de registros |
| obtenerTarjetas | obtenerArticulos | Devuelve el arreglo para mostrarlo |
| Carga del constructor | cargarArticulos | Recupera la información guardada |
| agregarGift | agregarArticulo | Guarda y agrega un registro al arreglo |
| actualizarGift | actualizarArticulo | Actualiza el registro seleccionado |
| borrarGift | borrarArticulo | Elimina el registro y lo quita del arreglo con splice |
| VistaGiftCard | VistaArticulo | Se encarga de la interfaz |
| mostrarTarjetas | mostrarArticulos | Recorre el arreglo con for y crea elementos HTML |
| mostrarEdicion | mostrarEdicion | Completa los campos del formulario |
| limpiarFormulario | limpiarFormulario | Limpia el formulario después de guardar |
| ControladorGiftCard | ControladorArticulo | Conecta el modelo con la vista |
| indiceEditar = -1 | indiceEditar = -1 | Indica que se va a crear un registro nuevo |
| guardarGift | guardarArticulo | Valida, crea el objeto y decide entre agregar y actualizar |
| editarGift | editarArticulo | Selecciona una posición y muestra sus datos |
| cancelarEdicion | cancelarEdicion | Restablece la selección al cancelar o cerrar la ventana |
| borrarGift | borrarArticulo | Solicita confirmación y elimina el registro |

## Campos adaptados

El taller utilizaba nombre, tipo, tiempo, precio e imagen porque administraba tarjetas de regalo. El proyecto administra artículos tecnológicos y utiliza nombre, categoría, descripción, precio, moneda y existencias. El campo id identifica de manera estable cada registro en el servidor.

No se utiliza tiempo porque los artículos no representan suscripciones. Se agrega la moneda para diferenciar los artículos iniciales en COP de los productos de demostración de la API pública en USD.

## Cambio de almacenamiento

En el taller, guardarDatos escribía el arreglo en localStorage. En este proyecto, el registro definitivo se guarda en JSON Server:

| Operación del modelo | Petición Fetch |
|---|---|
| cargarArticulos | GET /api/articulos |
| agregarArticulo | POST /api/articulos |
| actualizarArticulo | PUT /api/articulos/:id |
| borrarArticulo | DELETE /api/articulos/:id |

La función api() de panel.js centraliza Fetch y envía el token de sesión. El arreglo del modelo se actualiza después de que el servidor confirma la operación. Si hay un error, se conserva el formulario y se muestra un mensaje.

## Recorrido al guardar

1. La Vista abre el formulario de Nuevo artículo o Editar artículo.
2. El Controlador conserva indiceEditar = -1 para crear, o la posición seleccionada para editar.
3. Al guardar, el Controlador lee los campos y valida los datos.
4. Se construye un objeto Articulo.
5. Según indiceEditar, se llama a agregarArticulo o actualizarArticulo en el Modelo.
6. El Modelo realiza la petición Fetch y actualiza su arreglo.
7. El Controlador limpia el formulario, restablece indiceEditar y vuelve a mostrar los datos.

## Integración con los perfiles

El administrador dispone de los botones para crear, editar y eliminar. El usuario global ve el mismo listado en modo consulta. El servidor también valida los permisos; ocultar los botones no sustituye esa comprobación.

La tabla y la ventana modal se adaptaron a la plantilla Bootstrap de TecnoStock. El catálogo público agrega productos usando agregarArticulo del mismo Modelo, de modo que todas las creaciones siguen el mismo procedimiento.

## Qué mostrar en la sustentación

Abrir los tres archivos en public/js/articulos. Identificar el constructor de Articulo, el arreglo del Modelo, el ciclo for de la Vista y la variable indiceEditar del Controlador. Después crear, editar, cancelar y eliminar un artículo, y mostrar las peticiones en F12 > Red/Network.
