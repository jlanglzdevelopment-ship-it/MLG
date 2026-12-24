import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { Observable } from 'rxjs';

import { mensajeDeError } from '../../services/errores';
import { Tienda } from '../../services/modelos';
import { TiendasService } from '../../services/tiendas.service';
import { textoObligatorio } from '../../services/validadores';

@Component({
  selector: 'app-tienda-form',
  imports: [MatButtonModule, MatDialogModule, MatInputModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="guardar()">
      <h2 mat-dialog-title>{{ tienda ? 'Editar tienda' : 'Agregar tienda' }}</h2>
      <mat-dialog-content class="d-flex flex-column gap-3 pt-2">
        <mat-form-field>
          <mat-label>Sucursal</mat-label>
          <input matInput formControlName="sucursal" maxlength="100" />
          <mat-error>Escribe el nombre de la sucursal.</mat-error>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Dirección</mat-label>
          <input matInput formControlName="direccion" maxlength="250" />
          <mat-error>Escribe la dirección.</mat-error>
        </mat-form-field>
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-stroked-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Guardar tienda</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class TiendaForm {
  private readonly tiendas = inject(TiendasService);
  private readonly dialogo = inject(MatDialogRef);
  protected readonly tienda = inject<Tienda | undefined>(MAT_DIALOG_DATA);

  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    sucursal: [this.tienda?.sucursal ?? '', textoObligatorio(100)],
    direccion: [this.tienda?.direccion ?? '', textoObligatorio(250)],
  });

  protected guardar() {
    if (this.form.invalid || this.guardando()) return;

    this.guardando.set(true);
    const datos = this.form.getRawValue();
    const peticion: Observable<unknown> = this.tienda
      ? this.tiendas.actualizar(this.tienda.id, datos)
      : this.tiendas.crear(datos);
    peticion.subscribe({
      next: () => this.dialogo.close('Tienda guardada'),
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.guardando.set(false);
      },
    });
  }
}
