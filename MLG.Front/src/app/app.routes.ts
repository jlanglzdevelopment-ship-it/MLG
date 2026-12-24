import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'articulos' },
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
  { path: '**', redirectTo: 'articulos' },
];
