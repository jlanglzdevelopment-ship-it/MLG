import { Routes } from '@angular/router';

import { noAdmin, sinSesion, soloAdmin } from './services/permisos';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'catalogo',
    title: 'Catálogo',
    canActivate: [noAdmin],
    loadComponent: () => import('./pages/catalogo/catalogo').then((m) => m.Catalogo),
  },
  {
    path: 'carrito',
    title: 'Carrito',
    canActivate: [noAdmin],
    loadComponent: () => import('./pages/carrito/carrito').then((m) => m.Carrito),
  },
  {
    path: 'login',
    title: 'Iniciar sesión',
    canActivate: [sinSesion],
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'tiendas',
    title: 'Tiendas',
    canActivate: [soloAdmin],
    loadComponent: () => import('./pages/tiendas/tiendas').then((m) => m.Tiendas),
  },
  {
    path: 'articulos',
    title: 'Artículos',
    canActivate: [soloAdmin],
    loadComponent: () => import('./pages/articulos/articulos').then((m) => m.Articulos),
  },
  {
    path: 'clientes',
    title: 'Clientes',
    canActivate: [soloAdmin],
    loadComponent: () => import('./pages/clientes/clientes').then((m) => m.Clientes),
  },
  { path: '**', redirectTo: 'login' },
];
