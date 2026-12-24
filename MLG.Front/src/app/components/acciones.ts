import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface Accion<T> {
  nombre: string;
  icono: string;
  ejecutar: (registro: T) => void;
  /** Se muestra en rojo. */
  peligro?: boolean;
}

/** Acciones de una fila: botones en escritorio y un menú en móvil, para no alargar la fila. */
@Component({
  selector: 'app-acciones',
  imports: [MatButtonModule, MatIconModule, MatMenuModule, MatTooltipModule],
  template: `
    <div class="d-none d-sm-block">
      @for (accion of acciones(); track accion.nombre) {
        <button
          mat-icon-button
          [class.peligro]="accion.peligro"
          [matTooltip]="accion.nombre"
          [attr.aria-label]="accion.nombre + ': ' + de()"
          (click)="accion.ejecutar(registro())"
        >
          <mat-icon>{{ accion.icono }}</mat-icon>
        </button>
      }
    </div>
    <button
      mat-icon-button
      class="d-sm-none"
      [matMenuTriggerFor]="menu"
      [attr.aria-label]="'Acciones: ' + de()"
    >
      <mat-icon>more_vert</mat-icon>
    </button>
    <mat-menu #menu xPosition="before">
      @for (accion of acciones(); track accion.nombre) {
        <button
          mat-menu-item
          [class.peligro]="accion.peligro"
          (click)="accion.ejecutar(registro())"
        >
          <mat-icon>{{ accion.icono }}</mat-icon>
          {{ accion.nombre }}
        </button>
      }
    </mat-menu>
  `,
})
export class Acciones<T> {
  readonly acciones = input.required<Accion<T>[]>();
  readonly registro = input.required<T>();
  /** Nombre del registro, para los lectores de pantalla. */
  readonly de = input.required<string>();
}
