import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';

import { PaginaCrud } from '../../components/pagina-crud';
import { ClientesService } from '../../services/clientes.service';
import { Cliente } from '../../services/modelos';
import { ClienteForm } from './cliente-form';
import { ComprasCliente } from './compras-cliente';

@Component({
  selector: 'app-clientes',
  imports: [MatButtonModule, MatIconModule, MatProgressBarModule, MatTableModule],
  templateUrl: './clientes.html',
})
export class Clientes extends PaginaCrud<Cliente> {
  private readonly clientes = inject(ClientesService);
  protected readonly columnas = ['nombre', 'correo', 'direccion', 'acciones'];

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
