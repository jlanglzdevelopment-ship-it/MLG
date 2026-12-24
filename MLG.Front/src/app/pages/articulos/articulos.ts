import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';

import { PaginaCrud } from '../../components/pagina-crud';
import { ArticulosService } from '../../services/articulos.service';
import { Articulo } from '../../services/modelos';
import { ArticuloForm } from './articulo-form';

@Component({
  selector: 'app-articulos',
  imports: [CurrencyPipe, MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule],
  templateUrl: './articulos.html',
  styles: `
    .miniatura {
      display: grid;
      place-items: center;
      width: 3.5rem;
      height: 3.5rem;
      margin: 0.5rem 0;
      border-radius: 4px;
      background: var(--mat-sys-background);
      color: var(--mat-sys-on-surface-variant);
      object-fit: cover;
    }
  `,
})
export class Articulos extends PaginaCrud<Articulo> {
  private readonly articulos = inject(ArticulosService);
  protected readonly columnas = ['imagen', 'articulo', 'precio', 'stock', 'tiendas', 'acciones'];

  protected listar() {
    return this.articulos.listar();
  }

  protected nombresTiendas(articulo: Articulo) {
    return articulo.tiendas.map((t) => t.sucursal).join(', ') || 'Sin tienda';
  }

  protected editar(articulo?: Articulo) {
    this.abrirFormulario(ArticuloForm, articulo);
  }

  protected eliminar(articulo: Articulo) {
    this.confirmarEliminar(
      {
        titulo: `Eliminar ${articulo.descripcion}`,
        mensaje: 'También se borra su imagen y se quita de las tiendas. No se puede deshacer.',
        accion: 'Eliminar artículo',
      },
      this.articulos.eliminar(articulo.id),
      'Artículo eliminado',
    );
  }
}
