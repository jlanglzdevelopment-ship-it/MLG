import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Lo que se muestra cuando no hay contenido: lista vacía, error de carga o compra terminada. */
@Component({
  selector: 'app-estado',
  imports: [MatIconModule],
  template: `
    <mat-icon [class]="tipo()" aria-hidden="true">{{ icono() }}</mat-icon>
    <div>
      <p class="titulo">{{ titulo() }}</p>
      @if (mensaje()) {
        <p class="mensaje">{{ mensaje() }}</p>
      }
    </div>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.125rem;
      padding: 3.5rem 1.5rem;
      text-align: center;
    }

    mat-icon {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: var(--resalte);
      color: var(--mat-sys-on-surface-variant);
    }

    .error {
      background: color-mix(in srgb, var(--mat-sys-error) 10%, transparent);
      color: var(--mat-sys-error);
    }

    .exito {
      background: #e3f5ea;
      color: #17693a;
    }

    p {
      max-width: 26rem;
      margin: 0;
    }

    .titulo {
      font-size: 1.0625rem;
      font-weight: 600;
    }

    .mensaje {
      margin-top: 0.25rem;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class Estado {
  readonly icono = input.required<string>();
  readonly titulo = input.required<string>();
  readonly mensaje = input<string>();
  readonly tipo = input<'neutro' | 'error' | 'exito'>('neutro');
}
