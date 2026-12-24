import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { SesionService } from './sesion.service';

/** CRUD: solo el administrador. La API valida lo mismo; esto evita mostrar páginas que fallarían. */
export const soloAdmin: CanActivateFn = (_ruta, estado) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  if (sesion.esAdmin()) return true;
  return sesion.actual()
    ? router.parseUrl(sesion.inicio())
    : router.createUrlTree(['/login'], { queryParams: { volver: estado.url } });
};

/** Catálogo y carrito: clientes y visitantes; el administrador no compra. */
export const noAdmin: CanActivateFn = () => {
  const sesion = inject(SesionService);
  return !sesion.esAdmin() || inject(Router).parseUrl(sesion.inicio());
};

/** Login: quien ya entró va a su página de inicio. */
export const sinSesion: CanActivateFn = () => {
  const sesion = inject(SesionService);
  return !sesion.actual() || inject(Router).parseUrl(sesion.inicio());
};
