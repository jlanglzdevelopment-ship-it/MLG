import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CarritoService } from './services/carrito.service';
import { SesionService } from './services/sesion.service';

@Component({
  selector: 'app-root',
  imports: [MatButtonModule, MatTabsModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  protected readonly sesion = inject(SesionService);
  protected readonly carrito = inject(CarritoService);
  protected readonly secciones = computed(() =>
    this.sesion.esAdmin()
      ? [
          { ruta: '/tiendas', nombre: 'Tiendas' },
          { ruta: '/articulos', nombre: 'Artículos' },
          { ruta: '/clientes', nombre: 'Clientes' },
        ]
      : [
          { ruta: '/catalogo', nombre: 'Catálogo' },
          { ruta: '/carrito', nombre: 'Carrito' },
        ],
  );

  /** También vacía el carrito, para que no lo herede quien use después este navegador. */
  protected cerrarSesion() {
    this.sesion.cerrar();
    this.carrito.vaciar();
    this.router.navigateByUrl('/login');
  }
}
