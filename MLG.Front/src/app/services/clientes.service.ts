import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import { Cliente, Compra, CrearCliente, EditarCliente } from './modelos';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/clientes';

  listar() {
    return this.http.get<Cliente[]>(this.url);
  }

  listarCompras(id: number) {
    return this.http.get<Compra[]>(`${this.url}/${id}/compras`);
  }

  crear(datos: CrearCliente) {
    return this.http.post<Cliente>(this.url, datos);
  }

  actualizar(id: number, datos: EditarCliente) {
    return this.http.put<void>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
