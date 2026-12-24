import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { Observable } from 'rxjs';

import { ClientesService } from '../../services/clientes.service';
import { mensajeDeError } from '../../services/errores';
import { Cliente } from '../../services/modelos';
import { textoObligatorio } from '../../services/validadores';

@Component({
  selector: 'app-cliente-form',
  imports: [MatButtonModule, MatDialogModule, MatInputModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="guardar()">
      <h2 mat-dialog-title>{{ cliente ? 'Editar cliente' : 'Agregar cliente' }}</h2>
      <mat-dialog-content class="d-flex flex-column gap-3 pt-2">
        <mat-form-field>
          <mat-label>Nombre</mat-label>
          <input matInput formControlName="nombre" maxlength="100" />
          <mat-error>Escribe el nombre.</mat-error>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Apellidos</mat-label>
          <input matInput formControlName="apellidos" maxlength="100" />
          <mat-error>Escribe los apellidos.</mat-error>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Dirección</mat-label>
          <input matInput formControlName="direccion" maxlength="250" />
          <mat-error>Escribe la dirección.</mat-error>
        </mat-form-field>
        @if (cliente) {
          <p class="m-0 secundario">
            El correo ({{ cliente.correo }}) y la contraseña solo los puede cambiar el cliente.
          </p>
        } @else {
          <mat-form-field>
            <mat-label>Correo</mat-label>
            <input
              matInput
              type="email"
              formControlName="correo"
              maxlength="256"
              autocomplete="off"
            />
            <mat-error>Escribe un correo válido, como ana&#64;ejemplo.com.</mat-error>
          </mat-form-field>
          <mat-form-field>
            <mat-label>Contraseña</mat-label>
            <input
              matInput
              type="password"
              formControlName="contrasena"
              maxlength="100"
              autocomplete="new-password"
            />
            <mat-hint>Mínimo 8 caracteres.</mat-hint>
            <mat-error>Escribe al menos 8 caracteres.</mat-error>
          </mat-form-field>
        }
        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-stroked-button type="button" mat-dialog-close>Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando()">Guardar cliente</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class ClienteForm {
  private readonly clientes = inject(ClientesService);
  private readonly dialogo = inject(MatDialogRef);
  protected readonly cliente = inject<Cliente | undefined>(MAT_DIALOG_DATA);

  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: [this.cliente?.nombre ?? '', textoObligatorio(100)],
    apellidos: [this.cliente?.apellidos ?? '', textoObligatorio(100)],
    direccion: [this.cliente?.direccion ?? '', textoObligatorio(250)],
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', [Validators.required, Validators.pattern(/\S/), Validators.minLength(8)]],
  });

  constructor() {
    if (this.cliente) {
      this.form.controls.correo.disable();
      this.form.controls.contrasena.disable();
    }
  }

  protected guardar() {
    if (this.form.invalid || this.guardando()) return;

    this.guardando.set(true);
    const { correo, contrasena, ...datos } = this.form.getRawValue();
    const peticion: Observable<unknown> = this.cliente
      ? this.clientes.actualizar(this.cliente.id, datos)
      : this.clientes.crear({ ...datos, correo, contrasena });
    peticion.subscribe({
      next: () => this.dialogo.close('Cliente guardado'),
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.guardando.set(false);
      },
    });
  }
}
