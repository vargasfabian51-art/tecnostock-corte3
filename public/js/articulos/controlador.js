// Se mantiene el flujo de ControladorGiftCard, adaptado a los artículos y sus permisos.
class ControladorArticulo {
  constructor(modelo, vista) {
    this.modelo = modelo;
    this.vista = vista;
    this.indiceEditar = -1;
    this.vista.nuevo = () => this.nuevoArticulo();
    this.vista.editar = indice => this.editarArticulo(indice);
    this.vista.eliminar = indice => this.borrarArticulo(indice);
    document.getElementById('modalFormulario').addEventListener('hidden.bs.modal', () => this.cancelarEdicion());
  }

  async iniciar(version) {
    await this.modelo.cargarArticulos();
    if (version !== versionVista) return;
    this.vista.mostrarPantalla();
    this.vista.mostrarArticulos(this.modelo.obtenerArticulos(), '');
    document.getElementById('buscarArticulo').addEventListener('input', evento => {
      this.vista.mostrarArticulos(this.modelo.obtenerArticulos(), evento.target.value);
    });
  }

  nuevoArticulo() {
    if (!esAdmin()) return;
    this.indiceEditar = -1;
    this.vista.mostrarEdicion(null, () => this.guardarArticulo());
  }

  editarArticulo(indice) {
    if (!esAdmin()) return;
    this.indiceEditar = indice;
    this.vista.mostrarEdicion(this.modelo.obtenerArticulos()[indice], () => this.guardarArticulo());
  }

  async guardarArticulo() {
    if (!esAdmin()) throw new Error('Solo el administrador puede modificar artículos.');
    const nombre = this.vista.nombre.value.trim();
    const categoria = this.vista.categoria.value.trim();
    const precioTexto = this.vista.precio.value;
    const stockTexto = this.vista.stock.value;
    const precio = Number(precioTexto);
    const stock = Number(stockTexto);
    if (nombre.length < 3 || categoria === '' || precioTexto === '' || stockTexto === '' || !isFinite(precio) || precio < 0 || !Number.isInteger(stock) || stock < 0) {
      throw new Error('Completa el nombre, la categoría, el precio y las existencias con valores válidos.');
    }

    const articulo = new Articulo(nombre, categoria, precio, this.vista.moneda.value, stock, this.vista.descripcion.value.trim());
    if (this.indiceEditar === -1) {
      await this.modelo.agregarArticulo(articulo);
      this.vista.mostrarMensaje('Artículo agregado.');
    } else {
      await this.modelo.actualizarArticulo(this.indiceEditar, articulo);
      this.vista.mostrarMensaje('Artículo actualizado.');
    }

    this.indiceEditar = -1;
    this.vista.limpiarFormulario();
    await renderizar();
  }

  cancelarEdicion() {
    this.indiceEditar = -1;
  }

  borrarArticulo(indice) {
    if (!esAdmin()) return;
    const articulo = this.modelo.obtenerArticulos()[indice];
    confirmarEliminacion('¿Deseas eliminar "' + articulo.nombre + '"?', async () => {
      await this.modelo.borrarArticulo(indice);
      this.indiceEditar = -1;
      this.vista.mostrarMensaje('Artículo eliminado.');
      await renderizar();
    });
  }
}
