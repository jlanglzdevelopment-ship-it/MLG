import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';

import { Esqueleto } from '../../components/esqueleto';
import { Estado } from '../../components/estado';
import { ClientesService } from '../../services/clientes.service';
import { mensajeDeError } from '../../services/errores';
import { Cliente, Compra } from '../../services/modelos';

/** Relación cliente - artículo: lo que ha comprado el cliente. */
@Component({
  selector: 'app-compras-cliente',
  imports: [
    CurrencyPipe,
    DatePipe,
    Esqueleto,
    Estado,
    MatButtonModule,
    MatDialogModule,
    MatTableModule,
  ],
  template: `
    <h2 mat-dialog-title>Compras de {{ cliente.nombre }} {{ cliente.apellidos }}</h2>
    <mat-dialog-content>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      } @else if (compras(); as lista) {
        @if (lista.length === 0) {
          <app-estado icono="receipt_long" titulo="Este cliente aún no ha comprado nada" />
        } @else {
          <div class="panel">
            <table mat-table [dataSource]="lista">
              <ng-container matColumnDef="fecha">
                <th mat-header-cell *matHeaderCellDef>Fecha</th>
                <td mat-cell *matCellDef="let compra">
                  {{ compra.fecha | date: 'dd/MM/y, HH:mm' }}
                </td>
                <td mat-footer-cell *matFooterCellDef class="fw-semibold">Total</td>
              </ng-container>
              <ng-container matColumnDef="articulo">
                <th mat-header-cell *matHeaderCellDef>Artículo</th>
                <td mat-cell *matCellDef="let compra">{{ compra.descripcion }}</td>
                <td mat-footer-cell *matFooterCellDef></td>
              </ng-container>
              <ng-container matColumnDef="cantidad">
                <th mat-header-cell *matHeaderCellDef class="numero">Cantidad</th>
                <td mat-cell *matCellDef="let compra" class="numero">{{ compra.cantidad }}</td>
                <td mat-footer-cell *matFooterCellDef></td>
              </ng-container>
              <ng-container matColumnDef="importe">
                <th mat-header-cell *matHeaderCellDef class="numero">Importe</th>
                <td mat-cell *matCellDef="let compra" class="numero">
                  {{ compra.cantidad * compra.precioUnitario | currency }}
                </td>
                <td mat-footer-cell *matFooterCellDef class="numero">
                  <span class="precio">{{ total() | currency }}</span>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="columnas"></tr>
              <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
              <tr mat-footer-row *matFooterRowDef="columnas"></tr>
            </table>
          </div>
        }
      } @else {
        <app-esqueleto class="panel" [filas]="3" />
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button mat-dialog-close>Cerrar</button>
    </mat-dialog-actions>
  `,
})
export class ComprasCliente {
  protected readonly cliente = inject<Cliente>(MAT_DIALOG_DATA);
  protected readonly columnas = ['fecha', 'articulo', 'cantidad', 'importe'];
  protected readonly compras = signal<Compra[] | null>(null);
  protected readonly error = signal('');
  protected readonly total = computed(() =>
    (this.compras() ?? []).reduce((suma, c) => suma + c.cantidad * c.precioUnitario, 0),
  );

  constructor() {
    inject(ClientesService)
      .listarCompras(this.cliente.id)
      .subscribe({
        next: (compras) => this.compras.set(compras),
        error: (e) => this.error.set(mensajeDeError(e)),
      });
  }
}
