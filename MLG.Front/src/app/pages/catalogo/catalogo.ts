import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { Encabezado } from '../../components/encabezado';
import { Estado } from '../../components/estado';
import { ArticulosService } from '../../services/articulos.service';
import { CarritoService } from '../../services/carrito.service';
import { mensajeDeError } from '../../services/errores';
import { Articulo } from '../../services/modelos';

@Component({
  selector: 'app-catalogo',
  imports: [CurrencyPipe, MatButtonModule, MatIconModule, Encabezado, Estado],
  templateUrl: './catalogo.html',
  styles: `
    article {
      transition:
        border-color 200ms ease,
        box-shadow 200ms ease,
        transform 200ms ease;

      &:hover {
        border-color: var(--mat-sys-outline);
        box-shadow: var(--mat-sys-level2);
        transform: translateY(-2px);
      }

      &:hover img {
        transform: scale(1.04);
      }
    }

    .foto {
      position: relative;
      display: grid;
      place-items: center;
      overflow: hidden;
      aspect-ratio: 3 / 2;
      background: var(--resalte);
      color: var(--mat-sys-on-surface-variant);

      img {
        width: 100%;
        height: 100%;
        background: var(--mat-sys-surface);
        object-fit: contain;
        transition: transform 300ms ease;
      }

      .insignia {
        position: absolute;
        top: 0.75rem;
        left: 0.75rem;
        background: var(--mat-sys-surface);
      }

      .en-carrito {
        right: 0.75rem;
        left: auto;
        background: var(--mat-sys-secondary-container);
        color: var(--mat-sys-on-secondary-container);
      }
    }

    .sin-stock :is(img, mat-icon) {
      opacity: 0.5;
    }

    h2 {
      margin: 0 0 0.25rem;
      font-size: 1rem;
      font-weight: 600;
      line-height: 1.35;
      overflow-wrap: anywhere;
    }

    .foto-hueso {
      height: auto;
      aspect-ratio: 3 / 2;
      border-radius: 0;
    }

    .boton {
      height: 36px;
      border-radius: var(--mat-sys-corner-full);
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
  /** Artículo recién agregado; su botón lo confirma por un momento. */
  protected readonly agregado = signal<number | null>(null);
  private espera?: ReturnType<typeof setTimeout>;

  constructor() {
    this.cargar();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.espera));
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
    this.agregado.set(articulo.id);
    clearTimeout(this.espera);
    this.espera = setTimeout(() => this.agregado.set(null), 1500);
    this.avisos
      .open(`${articulo.descripcion}: agregado al carrito`, 'Ver carrito', { duration: 4000 })
      .onAction()
      .subscribe(() => this.router.navigateByUrl('/carrito'));
  }
}
