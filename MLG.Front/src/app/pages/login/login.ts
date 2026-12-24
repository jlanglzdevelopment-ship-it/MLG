import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';

import { mensajeDeError } from '../../services/errores';
import { SesionService } from '../../services/sesion.service';

@Component({
  selector: 'app-login',
  imports: [MatButtonModule, MatIconModule, MatInputModule, ReactiveFormsModule, RouterLink],
  template: `
    <form
      class="panel entrada d-flex flex-column gap-3 p-4"
      [formGroup]="form"
      (ngSubmit)="entrar()"
    >
      <div class="text-center mb-2">
        <mat-icon class="logo" aria-hidden="true">storefront</mat-icon>
        <h1>Iniciar sesión</h1>
        <p class="secundario mt-1 mb-0">Entra con tu correo y tu contraseña.</p>
      </div>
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
      <button mat-flat-button type="submit" [disabled]="entrando()">
        {{ entrando() ? 'Entrando…' : 'Iniciar sesión' }}
      </button>
      <a mat-button routerLink="/catalogo">Ver catálogo</a>
    </form>
  `,
  styles: `
    form {
      max-width: 25rem;
      margin: clamp(0rem, 6vh, 4rem) auto 0;
    }

    h1 {
      font-size: 1.5rem;
    }

    .logo {
      display: inline-grid;
      place-items: center;
      width: 48px;
      height: 48px;
      margin-bottom: 1rem;
      border-radius: 14px;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
      font-size: 28px;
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
