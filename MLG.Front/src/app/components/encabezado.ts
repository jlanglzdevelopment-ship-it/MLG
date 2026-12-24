import { Component, input } from '@angular/core';

/** Encabezado de página: título, descripción y, como contenido, su acción principal. */
@Component({
  selector: 'app-encabezado',
  template: `
    <div>
      <h1>{{ titulo() }}</h1>
      @if (descripcion()) {
        <p>{{ descripcion() }}</p>
      }
    </div>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    p {
      margin: 0.25rem 0 0;
      color: var(--mat-sys-on-surface-variant);
      font-size: 0.9375rem;
    }
  `,
})
export class Encabezado {
  readonly titulo = input.required<string>();
  readonly descripcion = input<string>();
}
