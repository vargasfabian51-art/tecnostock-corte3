# Funcionamiento de la API REST

## Relación con el proyecto

TecnoStock combina una API propia que protege las cuentas y el inventario con la API pública DummyJSON. El administrador puede consultar productos de demostración e incorporarlos a su colección de artículos. El usuario global solo consulta. La documentación del proveedor es https://dummyjson.com/docs/products .

## Recorrido de una consulta externa

1. El usuario entra al menú **APIREST**.
2. `verApiRest()` crea el formulario de categoría o ID.
3. `consultarCatalogo()` llama a `api()` y utiliza Fetch para pedir `/api/catalogo?categoria=laptops` o `/api/catalogo?id=78`.
4. Se envía el token en el encabezado `Authorization: Bearer TOKEN`.
5. `autenticar()` comprueba la sesión, la vigencia y el estado actual del usuario.
6. El endpoint de `server.js` valida los parámetros y consulta `https://dummyjson.com/products/category/laptops?limit=12` o `https://dummyjson.com/products/78` con Fetch de Node.js.
7. El servidor comprueba el código HTTP del proveedor y devuelve `{ fuente, url, moneda, productos }`.
8. La interfaz muestra nombre, marca, imagen, precio en USD, ID y existencias.
9. Si el administrador pulsa **Agregar a mis artículos**, se envía un POST propio a `/api/articulos`. Este cambio sí se guarda en `db.json`; no se envía un POST al proveedor público.

El ID tiene prioridad sobre la categoría. Las categorías disponibles son laptops, smartphones, tablets y mobile-accessories. No se utilizan claves de API. Si hay fallo de conexión, espera agotada, ID inexistente u otro error, se informa al usuario sin simular una respuesta exitosa.

## Endpoints de la aplicación

| Método | Ruta | Datos o parámetros | Permiso |
|---|---|---|---|
| POST | /api/registro | nombre, correo, clave | Público; crea perfil global |
| POST | /api/login | correo, clave | Público |
| GET | /api/sesion | Token | Usuario autenticado |
| POST | /api/logout | Token | Usuario autenticado |
| PUT | /api/clave | actual, nueva | Usuario autenticado |
| GET | /api/usuarios | Token | Administrador |
| GET | /api/usuarios/:id | ID y token | Administrador |
| POST | /api/usuarios | nombre, correo, clave, rol, activo | Administrador |
| PUT | /api/usuarios/:id | nombre, correo, rol, activo y clave opcional | Administrador |
| DELETE | /api/usuarios/:id | ID y token | Administrador |
| GET | /api/articulos | Token | Ambos perfiles |
| GET | /api/articulos/:id | ID y token | Ambos perfiles |
| POST | /api/articulos | nombre, categoria, descripcion, precio, moneda, stock | Administrador |
| PUT | /api/articulos/:id | Los datos completos del artículo | Administrador |
| DELETE | /api/articulos/:id | ID y token | Administrador |
| GET | /api/catalogo | categoria o id | Ambos perfiles |

## JSON de ejemplo: crear un artículo

```json
{
  "nombre": "Mouse inalámbrico",
  "categoria": "Accesorios",
  "descripcion": "Referencia para prueba",
  "precio": 60000,
  "moneda": "COP",
  "stock": 10
}
```

El servidor valida los tipos de datos y genera el ID en la creación. Precio y existencias no pueden ser negativos; las existencias son enteras. La moneda es COP o USD. JSON Server guarda las modificaciones en el archivo.

## Sesiones y perfiles

El registro público no acepta ascensos de perfil. La contraseña se transforma con una sal aleatoria y `crypto.scryptSync`. Al iniciar sesión, el servidor devuelve un token aleatorio que el navegador guarda en localStorage. Las respuestas de usuarios omiten el hash y la sal. Modificar localStorage no cambia los permisos reales: se vuelven a consultar en la base en cada petición.

Los códigos principales son 200 (correcto), 201 (creado), 400 (datos incorrectos), 401 (sesión inválida), 403 (sin permiso), 404 (no encontrado), 409 (correo duplicado) y 502 (fallo del catálogo externo). El cierre de sesión elimina el token en servidor y navegador. Cambiar la clave invalida las sesiones de esa cuenta.

## Qué es JSON Server en esta solución

En `server.js`, `jsonServer.router()` abre `db.json`. Su propiedad `router.db` se usa para las operaciones de usuarios. El router genera las operaciones CRUD de artículos. Antes del router se ejecutan autenticación, autorización y validación. No se debe iniciar otro `json-server --watch db.json`, porque esa instancia separada no tendría los controles de acceso de este servidor.

## Adaptación del CRUD del taller

Las operaciones de Artículos están separadas en public/js/articulos/modelo.js, vista.js y controlador.js. El modelo mantiene el arreglo usado por la vista, como en el taller de GiftCards. Sus métodos llaman a api(), que usa Fetch. El controlador conserva indiceEditar = -1 para distinguir la creación de la edición, valida el formulario y actualiza la vista. JSON Server persiste los datos de todos los perfiles en la base del proyecto. Ver ADAPTACION_CRUD.md.
