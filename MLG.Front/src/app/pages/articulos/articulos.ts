import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

import { Accion, Acciones } from '../../components/acciones';
import { Encabezado } from '../../components/encabezado';
import { Esqueleto } from '../../components/esqueleto';
import { Estado } from '../../components/estado';
import { PaginaCrud } from '../../components/pagina-crud';
import { ArticulosService } from '../../services/articulos.service';
import { Articulo } from '../../services/modelos';
import { ArticuloForm } from './articulo-form';

@Component({
  selector: 'app-articulos',
  imports: [
    Acciones,
    CurrencyPipe,
    MatButtonModule,
    MatIconModule,
    Encabezado,
    Esqueleto,
    Estado,
    MatTableModule,
  ],
  templateUrl: './articulos.html',
})
export class Articulos extends PaginaCrud<Articulo> {
  private readonly articulos = inject(ArticulosService);
  protected readonly columnas = ['imagen', 'articulo', 'precio', 'stock', 'tiendas', 'acciones'];
  protected readonly acciones: Accion<Articulo>[] = [
    { nombre: 'Editar', icono: 'edit', ejecutar: (a) => this.editar(a) },
    { nombre: 'Eliminar', icono: 'delete', ejecutar: (a) => this.eliminar(a), peligro: true },
  ];

  protected listar() {
    return this.articulos.listar();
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
