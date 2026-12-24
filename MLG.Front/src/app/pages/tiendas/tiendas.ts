import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

import { Accion, Acciones } from '../../components/acciones';
import { Encabezado } from '../../components/encabezado';
import { Esqueleto } from '../../components/esqueleto';
import { Estado } from '../../components/estado';
import { PaginaCrud } from '../../components/pagina-crud';
import { Tienda } from '../../services/modelos';
import { TiendasService } from '../../services/tiendas.service';
import { TiendaForm } from './tienda-form';

@Component({
  selector: 'app-tiendas',
  imports: [
    Acciones,
    MatButtonModule,
    MatIconModule,
    Encabezado,
    Esqueleto,
    Estado,
    MatTableModule,
  ],
  templateUrl: './tiendas.html',
})
export class Tiendas extends PaginaCrud<Tienda> {
  private readonly tiendas = inject(TiendasService);
  protected readonly columnas = ['sucursal', 'direccion', 'acciones'];
  protected readonly acciones: Accion<Tienda>[] = [
    { nombre: 'Editar', icono: 'edit', ejecutar: (t) => this.editar(t) },
    { nombre: 'Eliminar', icono: 'delete', ejecutar: (t) => this.eliminar(t), peligro: true },
  ];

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
