// La vista conserva la tarea del taller: mostrar registros, completar y limpiar el formulario.
class VistaArticulo {
  constructor() {
    this.editar = null;
    this.eliminar = null;
    this.nuevo = null;
  }

  mostrarPantalla() {
    contenido.innerHTML = cabecera('Artículos', 'Consulta y organiza las referencias de tu inventario.', esAdmin() ? '<button class="btn btn-primary" id="nuevoArticulo">+ Nuevo artículo</button>' : '<span class="etiqueta">Solo consulta</span>') +
      '<section class="panel"><div class="d-flex flex-wrap justify-content-between gap-3 align-items-center mb-3"><h2 class="fs-6 fw-bold mb-0">Inventario tecnológico</h2><input id="buscarArticulo" class="form-control buscador" placeholder="Buscar nombre o categoría" aria-label="Buscar artículos"></div><div id="tablaArticulos"></div></section>';
    if (esAdmin()) document.getElementById('nuevoArticulo').onclick = () => this.nuevo();
  }

  mostrarArticulos(articulos, texto) {
    const filtro = (texto || '').toLowerCase().trim();
    const tabla = document.getElementById('tablaArticulos');
    if (!tabla) return;
    const cuerpo = document.createElement('tbody');
    let cantidad = 0;

    // Al igual que mostrarTarjetas del taller, se recorre el arreglo y se crean elementos HTML.
    for (let i = 0; i < articulos.length; i++) {
      const articulo = articulos[i];
      if (!(articulo.nombre + ' ' + articulo.categoria).toLowerCase().includes(filtro)) continue;
      cantidad++;
      const fila = document.createElement('tr');
      fila.innerHTML = '<td><strong></strong><small class="d-block text-secondary"></small></td><td class="categoria"></td><td class="precio text-nowrap"></td><td><span class="etiqueta"></span></td>' +
        (esAdmin() ? '<td class="text-nowrap"><button class="btn btn-light" data-editar="' + i + '">Editar</button> <button class="btn btn-outline-danger" data-eliminar="' + i + '">Eliminar</button></td>' : '');
      fila.querySelector('strong').textContent = articulo.nombre;
      fila.querySelector('small').textContent = articulo.descripcion;
      fila.querySelector('.categoria').textContent = articulo.categoria;
      fila.querySelector('.precio').textContent = dinero(articulo.precio, articulo.moneda) + ' ' + articulo.moneda;
      fila.querySelector('.etiqueta').textContent = articulo.stock + ' unidades';
      if (articulo.stock <= 5) fila.querySelector('.etiqueta').classList.add('bajo');
      cuerpo.appendChild(fila);
    }

    if (cantidad === 0) {
      tabla.innerHTML = '<p class="texto-vacio">No se encontraron artículos.</p>';
      return;
    }
    tabla.innerHTML = '<div class="table-responsive"><table class="table"><thead><tr><th>Artículo</th><th>Categoría</th><th>Precio</th><th>Existencias</th>' + (esAdmin() ? '<th>Acciones</th>' : '') + '</tr></thead></table></div>';
    tabla.querySelector('table').appendChild(cuerpo);
    tabla.onclick = evento => {
      const boton = evento.target.closest('button');
      if (!boton || !esAdmin()) return;
      if (boton.hasAttribute('data-editar')) this.editar(Number(boton.dataset.editar));
      if (boton.hasAttribute('data-eliminar')) this.eliminar(Number(boton.dataset.eliminar));
    };
  }

  mostrarEdicion(articulo, guardar) {
    const a = articulo || { nombre: '', categoria: '', precio: '', moneda: 'COP', stock: 0, descripcion: '' };
    const campos = campo('artNombre', 'Nombre', 'text', '', 'required minlength="3" maxlength="100"') +
      campo('artCategoria', 'Categoría', 'text', '', 'required maxlength="60"') +
      '<div class="row"><div class="col-7">' + campo('artPrecio', 'Precio', 'number', '', 'required min="0" step="0.01"') + '</div><div class="col-5"><label for="artMoneda" class="form-label">Moneda</label><select id="artMoneda" class="form-select"><option value="COP">COP</option><option value="USD">USD</option></select></div></div>' +
      campo('artStock', 'Existencias', 'number', 0, 'required min="0" step="1"') +
      '<label for="artDescripcion" class="form-label">Descripción</label><textarea id="artDescripcion" class="form-control" rows="3" maxlength="500"></textarea>';
    abrirFormulario(articulo ? 'Editar artículo' : 'Nuevo artículo', campos, guardar);
    this.nombre = document.getElementById('artNombre');
    this.categoria = document.getElementById('artCategoria');
    this.precio = document.getElementById('artPrecio');
    this.moneda = document.getElementById('artMoneda');
    this.stock = document.getElementById('artStock');
    this.descripcion = document.getElementById('artDescripcion');
    this.nombre.value = a.nombre;
    this.categoria.value = a.categoria;
    this.precio.value = a.precio;
    this.moneda.value = a.moneda;
    this.stock.value = a.stock;
    this.descripcion.value = a.descripcion;
  }

  limpiarFormulario() {
    document.getElementById('formModal').reset();
  }

  mostrarMensaje(texto) {
    aviso(texto);
  }
}
