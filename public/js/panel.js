let usuario = null;
let usuarios = [];
let catalogo = [];
let versionVista = 0;
const contenido = document.getElementById('contenido');
const modal = new bootstrap.Modal(document.getElementById('modalFormulario'));
const modalConfirmar = new bootstrap.Modal(document.getElementById('modalConfirmar'));
const modeloArticulos = new ModeloArticulo();
const vistaArticulos = new VistaArticulo();
const controladorArticulos = new ControladorArticulo(modeloArticulos, vistaArticulos);

function escapar(valor) {
  const elemento = document.createElement('span');
  elemento.textContent = valor == null ? '' : String(valor);
  return elemento.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function dinero(valor, moneda) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: moneda || 'COP', maximumFractionDigits: 2 }).format(valor);
}

function esAdmin() {
  return usuario && usuario.rol === 'administrador';
}

function aviso(texto, correcto = true) {
  const caja = document.createElement('div');
  caja.className = 'alert shadow ' + (correcto ? 'alert-success' : 'alert-danger');
  caja.textContent = texto;
  document.getElementById('avisos').appendChild(caja);
  setTimeout(() => caja.remove(), 5500);
}

function salirLocal(mensaje) {
  localStorage.removeItem('tecnostockToken');
  sessionStorage.setItem('despedida', mensaje);
  location.replace('index.html');
}

// Fetch centraliza el envío del token y el manejo de respuestas del servidor.
async function api(ruta, metodo = 'GET', datos) {
  const opciones = { method: metodo, headers: { Authorization: 'Bearer ' + (localStorage.getItem('tecnostockToken') || '') } };
  if (datos !== undefined) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }
  const respuesta = await fetch('/api' + ruta, opciones);
  const resultado = await respuesta.json();
  if (respuesta.status === 401) {
    salirLocal('Tu sesión terminó. Inicia sesión nuevamente.');
    throw new Error('Sesión finalizada.');
  }
  if (!respuesta.ok) throw new Error(resultado.error || 'No se pudo realizar la operación.');
  return resultado;
}

function cabecera(titulo, descripcion, accion = '') {
  return '<div class="cabecera-vista"><div><h1>' + titulo + '</h1><p>' + descripcion + '</p></div>' + accion + '</div>';
}

function campo(id, nombre, tipo, valor = '', extra = '') {
  return '<div class="mb-3"><label class="form-label" for="' + id + '">' + nombre + '</label><input class="form-control" id="' + id + '" type="' + tipo + '" value="' + escapar(valor) + '" ' + extra + '></div>';
}

function abrirFormulario(titulo, campos, guardar) {
  document.getElementById('tituloModal').textContent = titulo;
  document.getElementById('camposModal').innerHTML = campos;
  document.getElementById('errorModal').classList.add('d-none');
  document.getElementById('formModal').onsubmit = async function(evento) {
    evento.preventDefault();
    const boton = document.getElementById('guardarModal');
    boton.disabled = true;
    try {
      await guardar();
      modal.hide();
    } catch (error) {
      document.getElementById('errorModal').textContent = error.message;
      document.getElementById('errorModal').classList.remove('d-none');
    } finally {
      boton.disabled = false;
    }
  };
  modal.show();
}

function confirmarEliminacion(texto, eliminar) {
  document.getElementById('textoConfirmar').textContent = texto;
  document.getElementById('confirmarEliminar').onclick = async function() {
    this.disabled = true;
    try {
      await eliminar();
      modalConfirmar.hide();
    } catch (error) {
      aviso(error.message, false);
    } finally {
      this.disabled = false;
    }
  };
  modalConfirmar.show();
}

function actualizarReloj() {
  const ahora = new Date();
  document.getElementById('reloj').textContent = ahora.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + ahora.toLocaleTimeString('es-CO');
}

function pintarUsuario() {
  document.getElementById('nombreUsuario').textContent = usuario.nombre;
  document.getElementById('perfilUsuario').textContent = (esAdmin() ? 'Administrador' : 'Usuario global') + ' · ' + usuario.correo;
  document.getElementById('avatar').textContent = usuario.nombre.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase();
  document.getElementById('enlaceConfiguracion').hidden = !esAdmin();
}

async function inicio(version) {
  const lista = await api('/articulos');
  if (version !== versionVista) return;
  const stock = lista.reduce((suma, articulo) => suma + articulo.stock, 0);
  const bajos = lista.filter(a => a.stock <= 5).length;
  contenido.innerHTML = cabecera('Tu inventario, de un vistazo', 'Controla los artículos y revisa qué necesita atención.') +
    '<section class="bienvenida"><p class="sobretexto text-primary">ESPACIO DE TRABAJO</p><h2>Hola, ' + escapar(usuario.nombre.split(' ')[0]) + '.</h2><p>' + (esAdmin() ? 'Administra los artículos y las cuentas de tu equipo. Explora el catálogo público para registrar nuevas referencias.' : 'Consulta los artículos disponibles y explora el catálogo externo. Puedes cambiar tu contraseña desde el menú.') + '</p></section>' +
    '<div class="row g-3 mb-4"><div class="col-md-4"><div class="estadistica"><small>Referencias registradas</small><strong>' + lista.length + '</strong><span>Artículos en el inventario</span></div></div>' +
    '<div class="col-md-4"><div class="estadistica"><small>Unidades disponibles</small><strong>' + stock + '</strong><span>Suma de existencias</span></div></div>' +
    '<div class="col-md-4"><div class="estadistica"><small>Existencias bajas</small><strong>' + bajos + '</strong><span>Referencias con 5 unidades o menos</span></div></div></div>' +
    '<section class="panel"><div class="d-flex justify-content-between align-items-center mb-3"><h2 class="fs-6 fw-bold mb-0">Artículos recientes</h2><a href="#articulos" class="small text-primary">Ver inventario</a></div>' + tablaResumen(lista.slice(-5).reverse()) + '</section>';
}

function tablaResumen(lista) {
  if (!lista.length) return '<p class="texto-vacio">Todavía no hay artículos registrados.</p>';
  return '<div class="table-responsive"><table class="table"><thead><tr><th>Artículo</th><th>Categoría</th><th>Precio</th><th>Existencias</th></tr></thead><tbody>' + lista.map(a =>
    '<tr><td class="fw-semibold">' + escapar(a.nombre) + '</td><td>' + escapar(a.categoria) + '</td><td>' + dinero(a.precio, a.moneda) + ' ' + a.moneda + '</td><td><span class="etiqueta ' + (a.stock <= 5 ? 'bajo' : '') + '">' + a.stock + ' unidades</span></td></tr>').join('') + '</tbody></table></div>';
}

async function verArticulos(version) {
  await controladorArticulos.iniciar(version);
}

async function verUsuarios(version) {
  usuarios = await api('/usuarios');
  if (version !== versionVista) return;
  contenido.innerHTML = cabecera('Configuración', 'Administra las cuentas, sus perfiles y su estado de acceso.', '<button class="btn btn-primary" id="nuevoUsuario">+ Nuevo usuario</button>') +
    '<section class="panel"><h2 class="fs-6 fw-bold mb-3">Usuarios del sistema <span class="text-secondary fw-normal">(' + usuarios.length + ')</span></h2><div class="table-responsive"><table class="table"><thead><tr><th>Nombre</th><th>Correo</th><th>Perfil</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>' + usuarios.map(u =>
      '<tr><td class="fw-semibold">' + escapar(u.nombre) + (u.id === usuario.id ? ' <small class="text-secondary">(tú)</small>' : '') + '</td><td>' + escapar(u.correo) + '</td><td>' + (u.rol === 'administrador' ? 'Administrador' : 'Usuario global') + '</td><td><span class="etiqueta ' + (!u.activo ? 'gris' : '') + '">' + (u.activo ? 'Activo' : 'Inactivo') + '</span></td><td class="text-nowrap"><button class="btn btn-light" data-usuario="' + u.id + '">Editar</button> ' + (u.id !== usuario.id ? '<button class="btn btn-outline-danger" data-borrarusuario="' + u.id + '">Eliminar</button>' : '') + '</td></tr>').join('') + '</tbody></table></div></section>';
  document.getElementById('nuevoUsuario').onclick = () => formularioUsuario();
  contenido.onclick = function(evento) {
    const boton = evento.target.closest('button');
    if (!boton) return;
    if (boton.dataset.usuario) formularioUsuario(usuarios.find(u => u.id === Number(boton.dataset.usuario)));
    if (boton.dataset.borrarusuario) {
      const u = usuarios.find(u => u.id === Number(boton.dataset.borrarusuario));
      confirmarEliminacion('¿Deseas eliminar la cuenta de ' + u.nombre + '?', async () => { await api('/usuarios/' + u.id, 'DELETE'); aviso('Usuario eliminado.'); await renderizar(); });
    }
  };
}

function formularioUsuario(existente) {
  const u = existente || { nombre: '', correo: '', rol: 'global', activo: true };
  const campos = campo('usrNombre', 'Nombre completo', 'text', u.nombre, 'maxlength="80" required') + campo('usrCorreo', 'Correo electrónico', 'email', u.correo, 'required') +
    campo('usrClave', existente ? 'Nueva contraseña (déjala vacía para conservarla)' : 'Contraseña', 'password', '', 'maxlength="100" autocomplete="new-password"') +
    '<div class="mb-3"><label for="usrRol" class="form-label">Perfil</label><select id="usrRol" class="form-select"><option value="global" ' + (u.rol === 'global' ? 'selected' : '') + '>Usuario global</option><option value="administrador" ' + (u.rol === 'administrador' ? 'selected' : '') + '>Administrador</option></select></div>' +
    '<label for="usrActivo" class="form-label">Estado</label><select id="usrActivo" class="form-select"><option value="true" ' + (u.activo ? 'selected' : '') + '>Activo</option><option value="false" ' + (!u.activo ? 'selected' : '') + '>Inactivo</option></select>';
  abrirFormulario(existente ? 'Editar usuario' : 'Nuevo usuario', campos, async () => {
    const datos = { nombre: document.getElementById('usrNombre').value.trim(), correo: document.getElementById('usrCorreo').value.trim(), clave: document.getElementById('usrClave').value, rol: document.getElementById('usrRol').value, activo: document.getElementById('usrActivo').value === 'true' };
    if (datos.nombre.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo) || ((!existente || datos.clave) && datos.clave.length < 6)) throw new Error('Revisa nombre, correo y contraseña (mínimo 6 caracteres).');
    await api('/usuarios' + (existente ? '/' + existente.id : ''), existente ? 'PUT' : 'POST', datos);
    if (existente && existente.id === usuario.id && datos.clave) { salirLocal('Clave actualizada. Inicia sesión nuevamente.'); return; }
    usuario = await api('/sesion');
    pintarUsuario();
    aviso(existente ? 'Usuario actualizado.' : 'Usuario creado.');
    await renderizar();
  });
}

function verClave() {
  contenido.innerHTML = cabecera('Contraseña', 'Actualiza la clave de tu cuenta de acceso.') +
    '<section class="panel" style="max-width:560px"><h2 class="fs-6 fw-bold mb-3">Cambiar mi contraseña</h2><form id="formClave" novalidate>' + campo('claveActual', 'Contraseña actual', 'password', '', 'autocomplete="current-password" maxlength="100" required') + campo('claveNueva', 'Nueva contraseña', 'password', '', 'autocomplete="new-password" maxlength="100" required') + campo('claveConfirmada', 'Confirmar nueva contraseña', 'password', '', 'autocomplete="new-password" maxlength="100" required') + '<p class="small text-secondary">Utiliza entre 6 y 100 caracteres. Al guardar, deberás iniciar sesión nuevamente.</p><div id="errorClave" class="alert alert-danger d-none" role="alert"></div><button class="btn btn-primary">Actualizar contraseña</button></form></section>';
  document.getElementById('formClave').onsubmit = async function(evento) {
    evento.preventDefault();
    const boton = this.querySelector('button');
    boton.disabled = true;
    try {
      const nueva = document.getElementById('claveNueva').value;
      if (nueva !== document.getElementById('claveConfirmada').value) throw new Error('Las nuevas contraseñas no coinciden.');
      if (nueva.length < 6) throw new Error('La nueva contraseña necesita al menos 6 caracteres.');
      const resultado = await api('/clave', 'PUT', { actual: document.getElementById('claveActual').value, nueva });
      salirLocal(resultado.mensaje);
    } catch (error) {
      document.getElementById('errorClave').textContent = error.message;
      document.getElementById('errorClave').classList.remove('d-none');
    } finally { boton.disabled = false; }
  };
}

function verApiRest() {
  contenido.innerHTML = cabecera('APIREST', 'Explora productos tecnológicos de una API pública.') +
    '<section class="panel mb-4"><form id="formCatalogo" class="row g-3 align-items-end"><div class="col-md-5"><label for="categoriaApi" class="form-label">Categoría</label><select id="categoriaApi" class="form-select"><option value="laptops">Portátiles</option><option value="smartphones">Celulares</option><option value="tablets">Tabletas</option><option value="mobile-accessories">Accesorios móviles</option></select></div><div class="col-md-4"><label for="idApi" class="form-label">O buscar un producto por ID</label><input id="idApi" type="number" min="1" step="1" class="form-control" placeholder="Opcional"></div><div class="col-md-3"><button id="consultarApi" class="btn btn-primary w-100">Consultar catálogo</button></div></form><p class="small text-secondary mt-3 mb-0">Fuente: DummyJSON · Productos de demostración · Precios en USD. El ID tiene prioridad sobre la categoría.</p></section>' +
    '<div id="estadoApi" role="status"></div><div id="productosApi" class="row g-3"></div>';
  document.getElementById('formCatalogo').onsubmit = function(evento) { evento.preventDefault(); consultarCatalogo(); };
  consultarCatalogo();
}

// El navegador usa Fetch contra nuestro endpoint, y el servidor consulta DummyJSON.
// Documentación y secuencia completa en docs/APIREST.md.
async function consultarCatalogo() {
  const version = versionVista;
  const boton = document.getElementById('consultarApi');
  const estado = document.getElementById('estadoApi');
  const panel = document.getElementById('productosApi');
  const categoria = document.getElementById('categoriaApi').value;
  const id = document.getElementById('idApi').value;
  boton.disabled = true;
  estado.className = 'alert alert-light border';
  estado.textContent = 'Consultando la API pública…';
  panel.innerHTML = '';
  try {
    const datos = await api('/catalogo?' + (id ? 'id=' + encodeURIComponent(id) : 'categoria=' + encodeURIComponent(categoria)));
    if (version !== versionVista) return;
    catalogo = datos.productos;
    estado.textContent = catalogo.length + ' productos encontrados. Fuente: ' + datos.fuente + '.';
    panel.innerHTML = catalogo.map(p => {
      const foto = typeof p.thumbnail === 'string' && p.thumbnail.startsWith('https://') ? p.thumbnail : 'img/logo.svg';
      return '<div class="col-sm-6 col-xl-4"><article class="tarjeta-api"><img src="' + escapar(foto) + '" alt="' + escapar(p.title) + '" loading="lazy"><div class="datos"><p class="mb-2">ID ' + p.id + ' · ' + escapar(p.brand || p.category) + '</p><h2>' + escapar(p.title) + '</h2><p>Existencias de demostración: ' + p.stock + '</p><strong>' + dinero(p.price, 'USD') + ' USD</strong>' + (esAdmin() ? '<button class="btn btn-outline-primary" data-importar="' + p.id + '">Agregar a mis artículos</button>' : '<span class="etiqueta gris">Consulta de producto</span>') + '</div></article></div>';
    }).join('');
    if (!catalogo.length) estado.textContent = 'No hay resultados para esta consulta.';
    panel.querySelectorAll('img').forEach(img => { img.onerror = function() { this.onerror = null; this.src = 'img/logo.svg'; }; });
    panel.onclick = async function(evento) {
      const importar = evento.target.closest('button[data-importar]');
      if (!importar || !esAdmin()) return;
      importar.disabled = true;
      try {
        const producto = catalogo.find(p => p.id === Number(importar.dataset.importar));
        await modeloArticulos.agregarArticulo(new Articulo(producto.title, producto.category, producto.price, 'USD', producto.stock, producto.description));
        aviso('Producto agregado al inventario en USD. Puedes editar sus datos en Artículos.');
      } catch (error) { aviso(error.message, false); }
      finally { importar.disabled = false; }
    };
  } catch (error) {
    if (version !== versionVista) return;
    estado.className = 'alert alert-danger';
    estado.textContent = error.message;
  } finally { boton.disabled = false; }
}

async function renderizar() {
  if (!usuario) return;
  const version = ++versionVista;
  const vista = location.hash.slice(1) || 'inicio';
  contenido.onclick = null;
  contenido.innerHTML = '<p class="text-secondary">Cargando…</p>';
  document.querySelectorAll('[data-vista]').forEach(a => a.classList.toggle('activo', a.dataset.vista === vista));
  document.title = (vista === 'apirest' ? 'APIREST' : vista.charAt(0).toUpperCase() + vista.slice(1)) + ' | TecnoStock';
  try {
    if (vista === 'inicio') await inicio(version);
    else if (vista === 'articulos') await verArticulos(version);
    else if (vista === 'configuracion' && esAdmin()) await verUsuarios(version);
    else if (vista === 'clave') verClave();
    else if (vista === 'apirest') verApiRest();
    else contenido.innerHTML = '<section class="panel"><h1 class="fs-4">Opción no disponible</h1><p>Tu perfil no tiene acceso a esta pantalla.</p><a href="#inicio" class="btn btn-primary">Regresar a Inicio</a></section>';
  } catch (error) {
    if (version !== versionVista) return;
    contenido.innerHTML = '<div class="alert alert-danger" role="alert">' + escapar(error.message) + '</div><button class="btn btn-primary" id="reintentar">Reintentar</button>';
    document.getElementById('reintentar').onclick = renderizar;
  }
}

document.getElementById('salir').onclick = async function() {
  this.disabled = true;
  try { await api('/logout', 'POST'); }
  catch (error) { /* Se borra el acceso local aunque no haya conexión con el servidor. */ }
  salirLocal('Sesión cerrada. ¡Hasta pronto, ' + usuario.nombre + '!');
};

window.addEventListener('hashchange', renderizar);
window.addEventListener('pageshow', async function(evento) {
  if (evento.persisted) {
    try { usuario = await api('/sesion'); pintarUsuario(); await renderizar(); }
    catch (error) { salirLocal('Inicia sesión para continuar.'); }
  }
});

async function iniciar() {
  if (!localStorage.getItem('tecnostockToken')) { salirLocal('Inicia sesión para acceder al proyecto.'); return; }
  try {
    usuario = await api('/sesion');
    pintarUsuario();
    actualizarReloj();
    setInterval(actualizarReloj, 1000);
    await renderizar();
  } catch (error) {
    if (localStorage.getItem('tecnostockToken')) contenido.innerHTML = '<div class="alert alert-danger">No fue posible conectar con el servidor. Comprueba que esté iniciado y recarga la página.</div>';
  }
}

iniciar();
