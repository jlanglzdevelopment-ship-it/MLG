import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { ArticulosService } from '../../services/articulos.service';
import { CarritoService } from '../../services/carrito.service';
import { mensajeDeError } from '../../services/errores';
import { Articulo } from '../../services/modelos';

@Component({
  selector: 'app-catalogo',
  imports: [CurrencyPipe, MatButtonModule, MatIconModule, MatProgressBarModule],
  templateUrl: './catalogo.html',
  styles: `
    img,
    .sin-imagen {
      display: grid;
      place-items: center;
      width: 100%;
      aspect-ratio: 4 / 3;
      border-bottom: 1px solid var(--mat-sys-outline-variant);
      color: var(--mat-sys-on-surface-variant);
      object-fit: contain;
    }

    h2 {
      margin: 0;
      font-size: 1.0625rem;
      font-weight: 600;
      overflow-wrap: anywhere;
    }

    .detalle {
      margin: 0;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class Catalogo {
  private readonly servicio = inject(ArticulosService);
  private readonly avisos = inject(MatSnackBar);
  private readonly router = inject(Router);
  protected readonly carrito = inject(CarritoService);

  protected readonly articulos = signal<Articulo[] | null>(null);
  protected readonly error = signal('');

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.servicio.listarEnVenta().subscribe({
      next: (articulos) => {
        this.articulos.set(articulos);
        this.error.set('');
      },
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  protected tiendas(articulo: Articulo) {
    return articulo.tiendas.map((t) => t.sucursal).join(', ');
  }

  protected agregar(articulo: Articulo) {
    this.carrito.cambiar(articulo.id, this.carrito.cantidadDe(articulo.id) + 1);
    this.avisos
      .open(`${articulo.descripcion}: agregado al carrito`, 'Ver carrito', { duration: 4000 })
      .onAction()
      .subscribe(() => this.router.navigateByUrl('/carrito'));
  }
}
