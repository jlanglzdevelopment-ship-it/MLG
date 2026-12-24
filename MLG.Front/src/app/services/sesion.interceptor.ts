import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';

import { SesionService } from './sesion.service';

/** Envía el JWT del cliente y cierra la sesión si la API ya no lo acepta. */
export const sesionInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const sesion = inject(SesionService);
  const token = sesion.actual()?.token;
  if (!token || peticion.url === '/api/auth/login') return siguiente(peticion);

  return siguiente(peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    tap({
      error: (e) => {
        if (e instanceof HttpErrorResponse && e.status === 401) sesion.cerrar();
      },
    }),
  );
};
