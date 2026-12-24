import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';

import { ArticulosService } from '../../services/articulos.service';
import { CarritoService } from '../../services/carrito.service';
import { mensajeDeError } from '../../services/errores';
import { Articulo } from '../../services/modelos';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-carrito',
  imports: [
    CurrencyPipe,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    RouterLink,
  ],
  templateUrl: './carrito.html',
  styles: `
    .linea {
      border-bottom: 1px solid var(--mat-sys-outline-variant);
    }

    .nombre {
      flex: 1 1 12rem;
      overflow-wrap: anywhere;
    }

    .cantidad {
      width: 7rem;
    }

    .importe {
      min-width: 6.5rem;
      text-align: right;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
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

  /** Ajusta lo escrito a un entero entre 1 y el stock. */
  protected cambiar(articulo: Articulo, campo: HTMLInputElement) {
    const cantidad = Math.max(1, Math.min(Math.trunc(campo.valueAsNumber) || 1, articulo.stock));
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
