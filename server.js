const express = require('express');
const jsonServer = require('json-server');
const path = require('path');
const crypto = require('crypto');

const app = express();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const db = router.db;
const sesiones = new Map();
const puerto = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use('/vendor', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));
app.use(express.static(path.join(__dirname, 'public')));

// La contraseña se guarda con una sal aleatoria y un hash, nunca como texto visible.
function crearHash(clave) {
  const sal = crypto.randomBytes(16).toString('hex');
  return sal + ':' + crypto.scryptSync(clave, sal, 64).toString('hex');
}

function comprobarClave(clave, guardada) {
  if (typeof clave !== 'string' || typeof guardada !== 'string') return false;
  const partes = guardada.split(':');
  if (partes.length !== 2) return false;
  const calculado = crypto.scryptSync(clave, partes[0], 64);
  const esperado = Buffer.from(partes[1], 'hex');
  return calculado.length === esperado.length && crypto.timingSafeEqual(calculado, esperado);
}

function sinClave(usuario) {
  return { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol, activo: usuario.activo };
}

function siguienteId(coleccion) {
  const registros = db.get(coleccion).value();
  let mayor = 0;
  for (const registro of registros) if (Number(registro.id) > mayor) mayor = Number(registro.id);
  return mayor + 1;
}

function validarUsuario(datos, exigirClave) {
  if (typeof datos.nombre !== 'string' || datos.nombre.trim().length < 3 || datos.nombre.trim().length > 80) return 'El nombre debe tener entre 3 y 80 caracteres.';
  if (typeof datos.correo !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) return 'El correo no es válido.';
  if ((exigirClave || datos.clave) && (typeof datos.clave !== 'string' || datos.clave.length < 6 || datos.clave.length > 100)) return 'La contraseña debe tener entre 6 y 100 caracteres.';
  return '';
}

// Las cuentas de demostración se crean únicamente cuando la colección está vacía.
if (db.get('usuarios').size().value() === 0) {
  db.get('usuarios').push({ id: 1, nombre: 'Administrador', correo: 'admin@tecnostock.com', rol: 'administrador', activo: true, claveHash: crearHash('Admin123!') }).write();
  db.get('usuarios').push({ id: 2, nombre: 'Usuario Global', correo: 'usuario@tecnostock.com', rol: 'global', activo: true, claveHash: crearHash('Usuario123!') }).write();
}

// Cada petición protegida comprueba la sesión y consulta el perfil actual en la base.
function autenticar(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : '';
  const sesion = sesiones.get(token);
  if (!sesion || sesion.expira < Date.now()) {
    sesiones.delete(token);
    return res.status(401).json({ error: 'Tu sesión terminó. Inicia sesión nuevamente.' });
  }
  const usuario = db.get('usuarios').find({ id: sesion.id }).value();
  if (!usuario || !usuario.activo) return res.status(401).json({ error: 'El usuario no está disponible.' });
  req.usuario = usuario;
  req.token = token;
  next();
}

function administrador(req, res, next) {
  if (req.usuario.rol !== 'administrador') return res.status(403).json({ error: 'Esta opción es exclusiva del administrador.' });
  next();
}

function invalidarSesiones(id) {
  for (const [token, sesion] of sesiones) if (sesion.id === id) sesiones.delete(token);
}

app.post('/api/registro', (req, res) => {
  const datos = req.body || {};
  const error = validarUsuario(datos, true);
  if (error) return res.status(400).json({ error });
  const correo = datos.correo.trim().toLowerCase();
  if (db.get('usuarios').find({ correo }).value()) return res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' });
  const usuario = { id: siguienteId('usuarios'), nombre: datos.nombre.trim(), correo, rol: 'global', activo: true, claveHash: crearHash(datos.clave) };
  db.get('usuarios').push(usuario).write();
  res.status(201).json({ mensaje: 'Registro exitoso. Ya puedes iniciar sesión.', usuario: sinClave(usuario) });
});

app.post('/api/login', (req, res) => {
  const datos = req.body || {};
  const correo = typeof datos.correo === 'string' ? datos.correo.trim().toLowerCase() : '';
  const usuario = db.get('usuarios').find({ correo }).value();
  if (!usuario || !usuario.activo || !comprobarClave(datos.clave, usuario.claveHash)) return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
  const token = crypto.randomBytes(32).toString('hex');
  sesiones.set(token, { id: usuario.id, expira: Date.now() + 8 * 60 * 60 * 1000 });
  res.json({ token, usuario: sinClave(usuario) });
});

app.get('/api/sesion', autenticar, (req, res) => res.json(sinClave(req.usuario)));
app.post('/api/logout', autenticar, (req, res) => {
  sesiones.delete(req.token);
  res.json({ mensaje: 'Sesión cerrada. ¡Hasta pronto!' });
});

app.put('/api/clave', autenticar, (req, res) => {
  const { actual, nueva } = req.body || {};
  if (!comprobarClave(actual, req.usuario.claveHash)) return res.status(400).json({ error: 'La contraseña actual no coincide.' });
  if (typeof nueva !== 'string' || nueva.length < 6 || nueva.length > 100) return res.status(400).json({ error: 'La nueva contraseña debe tener entre 6 y 100 caracteres.' });
  if (actual === nueva) return res.status(400).json({ error: 'Escribe una contraseña diferente a la actual.' });
  db.get('usuarios').find({ id: req.usuario.id }).assign({ claveHash: crearHash(nueva) }).write();
  invalidarSesiones(req.usuario.id);
  res.json({ mensaje: 'Contraseña actualizada. Inicia sesión con tu nueva clave.' });
});

app.get('/api/usuarios', autenticar, administrador, (req, res) => res.json(db.get('usuarios').value().map(sinClave)));
app.get('/api/usuarios/:id', autenticar, administrador, (req, res) => {
  const usuario = db.get('usuarios').find({ id: Number(req.params.id) }).value();
  if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });
  res.json(sinClave(usuario));
});

app.post('/api/usuarios', autenticar, administrador, (req, res) => {
  const datos = req.body || {};
  const error = validarUsuario(datos, true);
  if (error) return res.status(400).json({ error });
  if (!['administrador', 'global'].includes(datos.rol) || typeof datos.activo !== 'boolean') return res.status(400).json({ error: 'Perfil o estado incorrectos.' });
  const correo = datos.correo.trim().toLowerCase();
  if (db.get('usuarios').find({ correo }).value()) return res.status(409).json({ error: 'El correo ya está registrado.' });
  const usuario = { id: siguienteId('usuarios'), nombre: datos.nombre.trim(), correo, rol: datos.rol, activo: datos.activo, claveHash: crearHash(datos.clave) };
  db.get('usuarios').push(usuario).write();
  res.status(201).json(sinClave(usuario));
});

app.put('/api/usuarios/:id', autenticar, administrador, (req, res) => {
  const id = Number(req.params.id);
  const existente = db.get('usuarios').find({ id }).value();
  if (!existente) return res.status(404).json({ error: 'Usuario no encontrado.' });
  const datos = req.body || {};
  const error = validarUsuario(datos, false);
  if (error) return res.status(400).json({ error });
  if (!['administrador', 'global'].includes(datos.rol) || typeof datos.activo !== 'boolean') return res.status(400).json({ error: 'Perfil o estado incorrectos.' });
  if (id === req.usuario.id && (datos.rol !== 'administrador' || !datos.activo)) return res.status(400).json({ error: 'No puedes desactivar ni quitar el perfil de tu propia cuenta.' });
  const correo = datos.correo.trim().toLowerCase();
  if (db.get('usuarios').value().some(u => u.correo === correo && u.id !== id)) return res.status(409).json({ error: 'El correo ya está registrado.' });
  const cambios = { nombre: datos.nombre.trim(), correo, rol: datos.rol, activo: datos.activo };
  if (datos.clave) cambios.claveHash = crearHash(datos.clave);
  db.get('usuarios').find({ id }).assign(cambios).write();
  if (datos.clave) invalidarSesiones(id);
  res.json(sinClave(db.get('usuarios').find({ id }).value()));
});

app.delete('/api/usuarios/:id', autenticar, administrador, (req, res) => {
  const id = Number(req.params.id);
  if (id === req.usuario.id) return res.status(400).json({ error: 'No puedes eliminar tu propia cuenta.' });
  if (!db.get('usuarios').find({ id }).value()) return res.status(404).json({ error: 'Usuario no encontrado.' });
  db.get('usuarios').remove({ id }).write();
  invalidarSesiones(id);
  res.json({ mensaje: 'Usuario eliminado.' });
});

// Este endpoint privado consume una API pública real. No reemplaza fallos con datos inventados.
app.get('/api/catalogo', autenticar, async (req, res) => {
  const categorias = ['laptops', 'smartphones', 'tablets', 'mobile-accessories'];
  let url;
  if (req.query.id) {
    const id = Number(req.query.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'El ID debe ser un entero positivo.' });
    url = 'https://dummyjson.com/products/' + id;
  } else {
    const categoria = categorias.includes(req.query.categoria) ? req.query.categoria : 'laptops';
    url = 'https://dummyjson.com/products/category/' + categoria + '?limit=12';
  }
  try {
    const respuesta = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 TecnoStock/1.0' }, signal: AbortSignal.timeout(12000) });
    if (respuesta.status === 404) return res.status(404).json({ error: 'No existe ese producto en la API pública.' });
    if (!respuesta.ok) throw new Error('El proveedor devolvió HTTP ' + respuesta.status);
    const datos = await respuesta.json();
    res.json({ fuente: 'DummyJSON', url, moneda: 'USD', productos: datos.products || [datos] });
  } catch (error) {
    res.status(502).json({ error: 'No se pudo consultar la API pública. Comprueba la conexión e inténtalo nuevamente.' });
  }
});

// JSON Server administra el CRUD de artículos; la autorización se verifica antes de llegar al router.
app.use('/api', autenticar, (req, res, next) => {
  if (!/^\/articulos(?:\/\d+)?$/.test(req.path)) return res.status(404).json({ error: 'Ruta no encontrada.' });
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.usuario.rol !== 'administrador') return res.status(403).json({ error: 'Solo el administrador puede modificar artículos.' });
  if (req.method === 'POST' || req.method === 'PUT') {
    const d = req.body || {};
    if (typeof d.nombre !== 'string' || d.nombre.trim().length < 3 || d.nombre.length > 100 || typeof d.categoria !== 'string' || !d.categoria.trim() || typeof d.precio !== 'number' || !Number.isFinite(d.precio) || d.precio < 0 || !Number.isInteger(d.stock) || d.stock < 0 || !['COP', 'USD'].includes(d.moneda)) return res.status(400).json({ error: 'Revisa nombre, categoría, precio, moneda y existencias.' });
    req.body = { nombre: d.nombre.trim(), categoria: d.categoria.trim(), descripcion: typeof d.descripcion === 'string' ? d.descripcion.trim().slice(0, 500) : '', precio: d.precio, moneda: d.moneda, stock: d.stock };
    if (req.method === 'POST') req.body.id = siguienteId('articulos');
  }
  if (req.method === 'PATCH') return res.status(405).json({ error: 'Usa PUT para actualizar todos los datos del artículo.' });
  next();
}, router);

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError) return res.status(400).json({ error: 'El contenido JSON no es válido.' });
  console.error(err.message);
  res.status(500).json({ error: 'No fue posible completar la operación.' });
});

app.listen(puerto, '127.0.0.1', () => console.log('TecnoStock disponible en http://localhost:' + puerto));
