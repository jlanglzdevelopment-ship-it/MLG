import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';

import { Articulo, EditarArticulo, GuardarArticulo } from './modelos';

@Injectable({ providedIn: 'root' })
export class ArticulosService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/articulos';

  listar() {
    return this.http.get<Articulo[]>(this.url);
  }

  /** Lo que ven los clientes: solo se vende lo que ofrece al menos una tienda. */
  listarEnVenta() {
    return this.listar().pipe(map((articulos) => articulos.filter((a) => a.tiendas.length > 0)));
  }

  crear(datos: GuardarArticulo) {
    return this.http.post<Articulo>(this.url, datos);
  }

  actualizar(id: number, datos: EditarArticulo) {
    return this.http.put<void>(`${this.url}/${id}`, datos);
  }

  cambiarImagen(id: number, archivo: File) {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.put<{ imagen: string }>(`${this.url}/${id}/imagen`, datos);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
