import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';

import { PaginaCrud } from '../../components/pagina-crud';
import { Tienda } from '../../services/modelos';
import { TiendasService } from '../../services/tiendas.service';
import { TiendaForm } from './tienda-form';

@Component({
  selector: 'app-tiendas',
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule],
  templateUrl: './tiendas.html',
})
export class Tiendas extends PaginaCrud<Tienda> {
  private readonly tiendas = inject(TiendasService);
  protected readonly columnas = ['sucursal', 'direccion', 'acciones'];

  protected listar() {
    return this.tiendas.listar();
  }

  protected editar(tienda?: Tienda) {
    this.abrirFormulario(TiendaForm, tienda);
  }

  protected eliminar(tienda: Tienda) {
    this.confirmarEliminar(
      {
        titulo: `Eliminar ${tienda.sucursal}`,
        mensaje: 'Sus artículos se conservan, pero dejarán de estar asignados a esta tienda.',
        accion: 'Eliminar tienda',
      },
      this.tiendas.eliminar(tienda.id),
      'Tienda eliminada',
    );
  }
}
