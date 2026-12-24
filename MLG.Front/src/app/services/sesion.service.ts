import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';

import { leerGuardado } from './almacen';
import { Sesion } from './modelos';

const CLAVE = 'mlg.sesion';

/** Sesión del cliente o del administrador. Se guarda en el navegador para conservarla al recargar. */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly sesion = signal(this.leerVigente());

  readonly actual = this.sesion.asReadonly();
  readonly esAdmin = computed(() => this.sesion()?.rol === 'admin');

  /** Página a la que llega cada quien al entrar. */
  readonly inicio = computed(() => (this.esAdmin() ? '/tiendas' : '/catalogo'));

  iniciar(correo: string, contrasena: string) {
    return this.http.post<Sesion>('/api/auth/login', { correo, contrasena }).pipe(
      tap((sesion) => {
        localStorage.setItem(CLAVE, JSON.stringify(sesion));
        this.sesion.set(sesion);
      }),
    );
  }

  cerrar() {
    localStorage.removeItem(CLAVE);
    this.sesion.set(null);
  }

  private leerVigente() {
    const sesion = leerGuardado<Sesion>(CLAVE);
    return sesion?.rol && new Date(sesion.expira) > new Date() ? sesion : null;
  }
}
