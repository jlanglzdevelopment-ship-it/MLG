import { HttpErrorResponse } from '@angular/common/http';

/** Traduce un error de la API a un mensaje para el usuario. */
export function mensajeDeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    // Las reglas de negocio llegan con su mensaje en "detail".
    if (typeof error.error?.detail === 'string') return error.error.detail;
    if (error.status === 400) return 'Hay datos que no son válidos. Revísalos e intenta de nuevo.';
    if (error.status === 401) return 'Tu sesión terminó. Inicia sesión de nuevo.';
    if (error.status === 403) return 'Tu cuenta no tiene permiso para hacer esto.';
    if (error.status === 404) return 'Ese registro ya no existe. Recarga la página.';
  }
  return 'No hay respuesta de la API. Comprueba que esté en ejecución e intenta de nuevo.';
}
