import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';

import { mensajeDeError } from '../../services/errores';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-login',
  imports: [MatButtonModule, MatInputModule, ReactiveFormsModule, RouterLink],
  template: `
    <form class="panel d-flex flex-column gap-3 p-4" [formGroup]="form" (ngSubmit)="entrar()">
      <h1>Iniciar sesión</h1>
      <mat-form-field>
        <mat-label>Correo</mat-label>
        <input matInput type="email" formControlName="correo" autocomplete="username" />
        <mat-error>Escribe un correo válido, como ana&#64;ejemplo.com.</mat-error>
      </mat-form-field>
      <mat-form-field>
        <mat-label>Contraseña</mat-label>
        <input
          matInput
          type="password"
          formControlName="contrasena"
          autocomplete="current-password"
        />
        <mat-error>Escribe tu contraseña.</mat-error>
      </mat-form-field>
      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }
      <button mat-flat-button type="submit" [disabled]="entrando()">Iniciar sesión</button>
      <a mat-button routerLink="/catalogo">Ver catálogo</a>
    </form>
  `,
  styles: `
    form {
      max-width: 26rem;
      margin: 0 auto;
    }
  `,
})
export class Login {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  /** Página a la que regresa el cliente después de entrar (?volver=/carrito). */
  readonly volver = input<string>();

  protected readonly entrando = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    correo: ['', [Validators.required, Validators.email]],
    contrasena: ['', Validators.required],
  });

  protected entrar() {
    if (this.form.invalid || this.entrando()) return;

    this.entrando.set(true);
    const { correo, contrasena } = this.form.getRawValue();
    this.sesion.iniciar(correo, contrasena).subscribe({
      next: () => {
        const inicio = this.sesion.inicio();
        this.router.navigateByUrl(this.sesion.esAdmin() ? inicio : (this.volver() ?? inicio));
      },
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.entrando.set(false);
      },
    });
  }
}
