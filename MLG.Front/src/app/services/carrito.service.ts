import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';

import { leerGuardado } from './almacen';
import { ArticuloCarrito } from './modelos';

const CLAVE = 'mlg.carrito';

/**
 * Carrito guardado en el navegador. Solo tiene ids y cantidades: el precio y el stock se consultan a la API
 * para mostrar siempre los vigentes.
 */
@Injectable({ providedIn: 'root' })
export class CarritoService {
  private readonly http = inject(HttpClient);
  private readonly lista = signal(leerGuardado<ArticuloCarrito[]>(CLAVE) ?? []);

  readonly articulos = this.lista.asReadonly();
  readonly piezas = computed(() => this.lista().reduce((suma, a) => suma + a.cantidad, 0));

  cantidadDe(articuloId: number) {
    return this.lista().find((a) => a.articuloId === articuloId)?.cantidad ?? 0;
  }

  /** Fija la cantidad de un artículo; lo agrega si no estaba. */
  cambiar(articuloId: number, cantidad: number) {
    this.guardar(
      this.cantidadDe(articuloId) === 0
        ? [...this.lista(), { articuloId, cantidad }]
        : this.lista().map((a) => (a.articuloId === articuloId ? { articuloId, cantidad } : a)),
    );
  }

  quitar(articuloId: number) {
    this.guardar(this.lista().filter((a) => a.articuloId !== articuloId));
  }

  vaciar() {
    this.guardar([]);
  }

  confirmar() {
    return this.http
      .post<void>('/api/compras', { articulos: this.lista() })
      .pipe(tap(() => this.vaciar()));
  }

  private guardar(lista: ArticuloCarrito[]) {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
    this.lista.set(lista);
  }
}
