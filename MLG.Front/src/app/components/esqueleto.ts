import { Component, computed, input } from '@angular/core';

/** Filas grises que ocupan el lugar de una lista mientras carga. */
@Component({
  selector: 'app-esqueleto',
  host: { role: 'status', 'aria-label': 'Cargando' },
  template: `
    @for (fila of lista(); track fila) {
      <div class="fila">
        <div class="textos">
          <span class="hueso"></span>
          <span class="hueso corto"></span>
        </div>
        <span class="hueso dato"></span>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .fila {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2rem;
      padding: 1rem;
    }

    .fila + .fila {
      border-top: 1px solid var(--mat-sys-outline-variant);
    }

    .textos {
      display: grid;
      flex: 0 1 16rem;
      gap: 0.5rem;
    }

    .corto {
      width: 45%;
    }

    .dato {
      width: 5rem;
    }
  `,
})
export class Esqueleto {
  readonly filas = input(5);
  protected readonly lista = computed(() => Array.from({ length: this.filas() }, (_, i) => i));
}
