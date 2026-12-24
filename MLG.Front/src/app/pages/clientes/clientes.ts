import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';

import { Accion, Acciones } from '../../components/acciones';
import { Encabezado } from '../../components/encabezado';
import { Esqueleto } from '../../components/esqueleto';
import { Estado } from '../../components/estado';
import { PaginaCrud } from '../../components/pagina-crud';
import { ClientesService } from '../../services/clientes.service';
import { Cliente } from '../../services/modelos';
import { ClienteForm } from './cliente-form';
import { ComprasCliente } from './compras-cliente';

@Component({
  selector: 'app-clientes',
  imports: [
    Acciones,
    MatButtonModule,
    MatIconModule,
    Encabezado,
    Esqueleto,
    Estado,
    MatTableModule,
  ],
  templateUrl: './clientes.html',
})
export class Clientes extends PaginaCrud<Cliente> {
  private readonly clientes = inject(ClientesService);
  protected readonly columnas = ['nombre', 'correo', 'direccion', 'acciones'];
  protected readonly acciones: Accion<Cliente>[] = [
    { nombre: 'Ver compras', icono: 'receipt_long', ejecutar: (c) => this.verCompras(c) },
    { nombre: 'Editar', icono: 'edit', ejecutar: (c) => this.editar(c) },
    { nombre: 'Eliminar', icono: 'delete', ejecutar: (c) => this.eliminar(c), peligro: true },
  ];

  protected listar() {
    return this.clientes.listar();
  }

  protected editar(cliente?: Cliente) {
    this.abrirFormulario(ClienteForm, cliente);
  }

  protected verCompras(cliente: Cliente) {
    this.dialog.open(ComprasCliente, { data: cliente, width: '44rem', maxWidth: '95vw' });
  }

  protected eliminar(cliente: Cliente) {
    this.confirmarEliminar(
      {
        titulo: `Eliminar a ${cliente.nombre} ${cliente.apellidos}`,
        mensaje: 'Ya no podrá iniciar sesión. No se puede deshacer.',
        accion: 'Eliminar cliente',
      },
      this.clientes.eliminar(cliente.id),
      'Cliente eliminado',
    );
  }
}
