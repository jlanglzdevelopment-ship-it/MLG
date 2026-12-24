export interface Tienda {
  id: number;
  sucursal: string;
  direccion: string;
}

export type GuardarTienda = Omit<Tienda, 'id'>;

export interface ArticuloTienda {
  tiendaId: number;
  sucursal: string;
  fecha: string;
}

export interface Articulo {
  id: number;
  codigo: string;
  descripcion: string;
  precio: number;
  imagen: string | null;
  stock: number;
  tiendas: ArticuloTienda[];
}

export interface GuardarArticulo {
  codigo: string;
  descripcion: string;
  precio: number;
  stock: number;
  tiendaIds: number[];
}

/** stockAnterior: el que vio quien edita; si ya cambió, la API no lo sobrescribe. */
export type EditarArticulo = GuardarArticulo & { stockAnterior: number };

export interface Cliente {
  id: number;
  nombre: string;
  apellidos: string;
  direccion: string;
  correo: string;
}

export type EditarCliente = Pick<Cliente, 'nombre' | 'apellidos' | 'direccion'>;

export type CrearCliente = Omit<Cliente, 'id'> & { contrasena: string };

export interface Compra {
  id: number;
  articuloId: number;
  codigo: string;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  fecha: string;
}

export interface Sesion {
  token: string;
  expira: string;
  nombre: string;
  rol: 'admin' | 'cliente';
}

export interface ArticuloCarrito {
  articuloId: number;
  cantidad: number;
}
