import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'catalogo' },
  {
    path: 'catalogo',
    title: 'Catálogo',
    loadComponent: () => import('./pages/catalogo/catalogo').then((m) => m.Catalogo),
  },
  {
    path: 'carrito',
    title: 'Carrito',
    loadComponent: () => import('./pages/carrito/carrito').then((m) => m.Carrito),
  },
  {
    path: 'login',
    title: 'Iniciar sesión',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'tiendas',
    title: 'Tiendas',
    loadComponent: () => import('./pages/tiendas/tiendas').then((m) => m.Tiendas),
  },
  {
    path: 'articulos',
    title: 'Artículos',
    loadComponent: () => import('./pages/articulos/articulos').then((m) => m.Articulos),
  },
  {
    path: 'clientes',
    title: 'Clientes',
    loadComponent: () => import('./pages/clientes/clientes').then((m) => m.Clientes),
  },
  { path: '**', redirectTo: 'catalogo' },
];
