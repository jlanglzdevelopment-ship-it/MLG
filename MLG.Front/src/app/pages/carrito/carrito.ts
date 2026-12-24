import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { Encabezado } from '../../components/encabezado';
import { Esqueleto } from '../../components/esqueleto';
import { Estado } from '../../components/estado';
import { ArticulosService } from '../../services/articulos.service';
import { CarritoService } from '../../services/carrito.service';
import { mensajeDeError } from '../../services/errores';
import { Articulo } from '../../services/modelos';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-carrito',
  imports: [
    CurrencyPipe,
    Encabezado,
    Esqueleto,
    Estado,
    MatButtonModule,
    MatIconModule,
    RouterLink,
  ],
  templateUrl: './carrito.html',
  styles: `
    .linea {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem 1rem;
      padding: 1rem;
    }

    .linea + .linea {
      border-top: 1px solid var(--mat-sys-outline-variant);
    }

    .nombre {
      flex: 1 1 10rem;
      overflow-wrap: anywhere;
    }

    .cantidad {
      display: flex;
      overflow: hidden;
      border: 1px solid var(--mat-sys-outline);
      border-radius: var(--mat-sys-corner-full);

      &:focus-within {
        border-color: var(--mat-sys-primary);
        box-shadow: var(--halo);
      }

      button,
      input {
        height: 34px;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
      }

      button {
        display: grid;
        place-items: center;
        width: 34px;
        padding: 0;
        cursor: pointer;

        &:is(:hover, :focus-visible):enabled {
          outline: none;
          background: var(--resalte);
        }

        &:disabled {
          opacity: 0.35;
          cursor: default;
        }
      }

      mat-icon {
        width: 18px;
        height: 18px;
        font-size: 18px;
      }

      input {
        width: 2.75rem;
        outline: none;
        font-weight: 600;
        text-align: center;
        appearance: textfield;

        &::-webkit-inner-spin-button {
          appearance: none;
        }
      }
    }

    .importe {
      min-width: 6rem;
      text-align: right;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .resumen {
      position: sticky;
      top: 76px;
    }

    h2 {
      margin: 0 0 1rem;
      font-size: 1.0625rem;
      font-weight: 600;
    }

    .total {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: 1rem 0 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid var(--mat-sys-outline-variant);
      font-weight: 600;

      .precio {
        font-size: 1.375rem;
      }
    }
  `,
})
export class Carrito {
  private readonly servicio = inject(ArticulosService);
  protected readonly carrito = inject(CarritoService);
  protected readonly sesion = inject(SesionService);

  private readonly articulos = signal<Articulo[] | null>(null);
  protected readonly error = signal('');
  protected readonly confirmando = signal(false);
  protected readonly comprado = signal(false);

  /** Cada línea con los datos vigentes de su artículo; null mientras cargan. */
  protected readonly lineas = computed(() => {
    const articulos = this.articulos();
    return (
      articulos &&
      this.carrito.articulos().map((linea) => ({
        ...linea,
        articulo: articulos.find((a) => a.id === linea.articuloId),
      }))
    );
  });
  protected readonly total = computed(() =>
    (this.lineas() ?? []).reduce((suma, l) => suma + l.cantidad * (l.articulo?.precio ?? 0), 0),
  );
  protected readonly comprable = computed(() =>
    (this.lineas() ?? []).every((l) => l.articulo && l.cantidad <= l.articulo.stock),
  );

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.error.set('');
    this.cargarArticulos();
  }

  /** Ajusta la cantidad pedida a un entero entre 1 y el stock. */
  protected cambiar(articulo: Articulo, pedida: number, campo: HTMLInputElement) {
    const cantidad = Math.max(1, Math.min(Math.trunc(pedida) || 1, articulo.stock));
    campo.value = String(cantidad);
    this.carrito.cambiar(articulo.id, cantidad);
  }

  protected confirmar() {
    this.confirmando.set(true);
    this.error.set('');
    this.carrito.confirmar().subscribe({
      next: () => this.comprado.set(true),
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.confirmando.set(false);
        // El rechazo suele deberse a que cambió el stock: se muestra el vigente.
        this.cargarArticulos();
      },
    });
  }

  private cargarArticulos() {
    this.servicio.listarEnVenta().subscribe({
      next: (articulos) => this.articulos.set(articulos),
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }
}
