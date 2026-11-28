// Adaptación de GiftCard: cada artículo es un objeto con los datos del inventario.
class Articulo {
  constructor(nombre, categoria, precio, moneda, stock, descripcion, id) {
    this.nombre = nombre;
    this.categoria = categoria;
    this.precio = precio;
    this.moneda = moneda;
    this.stock = stock;
    this.descripcion = descripcion;
    if (id !== undefined) this.id = id;
  }
}

class ModeloArticulo {
  constructor() {
    this.articulos = [];
  }

  // Antes se recuperaba un arreglo de localStorage. Ahora se pide al servidor con Fetch.
  async cargarArticulos() {
    const guardados = await api('/articulos');
    this.articulos = [];
    for (let i = 0; i < guardados.length; i++) {
      const articulo = guardados[i];
      this.articulos.push(new Articulo(articulo.nombre, articulo.categoria, articulo.precio, articulo.moneda, articulo.stock, articulo.descripcion, articulo.id));
    }
    return this.articulos;
  }

  obtenerArticulos() {
    return this.articulos;
  }

  async agregarArticulo(articulo) {
    const guardado = await api('/articulos', 'POST', articulo);
    this.articulos.push(guardado);
    return guardado;
  }

  async actualizarArticulo(indice, articulo) {
    const id = this.articulos[indice].id;
    const guardado = await api('/articulos/' + id, 'PUT', articulo);
    this.articulos[indice] = guardado;
    return guardado;
  }

  async borrarArticulo(indice) {
    const id = this.articulos[indice].id;
    await api('/articulos/' + id, 'DELETE');
    this.articulos.splice(indice, 1);
  }
}
