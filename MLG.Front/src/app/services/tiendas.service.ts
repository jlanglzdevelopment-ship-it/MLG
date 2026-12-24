import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { GuardarTienda, Tienda } from './modelos';

@Injectable({ providedIn: 'root' })
export class TiendasService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/tiendas';

  listar() {
    return this.http.get<Tienda[]>(this.url);
  }

  crear(datos: GuardarTienda) {
    return this.http.post<Tienda>(this.url, datos);
  }

  actualizar(id: number, datos: GuardarTienda) {
    return this.http.put<void>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
