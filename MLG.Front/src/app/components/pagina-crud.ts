import { ComponentType } from '@angular/cdk/portal';
import { Directive, inject, OnInit, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';

import { mensajeDeError } from '../services/errores';
import { Confirmar, DatosConfirmar } from './confirmar';

/** Lo común a las páginas de CRUD: cargar la lista, abrir el formulario y eliminar. */
@Directive()
export abstract class PaginaCrud<T> implements OnInit {
  protected readonly dialog = inject(MatDialog);
  private readonly avisos = inject(MatSnackBar);

  /** null mientras carga la primera vez. */
  protected readonly registros = signal<T[] | null>(null);
  protected readonly error = signal('');

  protected abstract listar(): Observable<T[]>;

  ngOnInit() {
    this.cargar();
  }

  protected cargar() {
    this.listar().subscribe({
      next: (registros) => {
        this.registros.set(registros);
        this.error.set('');
      },
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  /** El formulario se cierra con el aviso que se debe mostrar, o sin nada si se canceló. */
  protected abrirFormulario(formulario: ComponentType<unknown>, registro?: T) {
    this.dialog
      .open(formulario, { data: registro, width: '32rem', disableClose: true })
      .afterClosed()
      .subscribe((aviso?: string) => {
        if (aviso) this.avisar(aviso);
        this.cargar();
      });
  }

  protected confirmarEliminar(datos: DatosConfirmar, eliminar: Observable<void>, aviso: string) {
    this.dialog
      .open(Confirmar, { data: datos, width: '26rem' })
      .afterClosed()
      .subscribe((aceptado?: boolean) => {
        if (!aceptado) return;
        eliminar.subscribe({
          next: () => {
            this.avisar(aviso);
            this.cargar();
          },
          error: (e) => this.avisar(mensajeDeError(e)),
        });
      });
  }

  private avisar(mensaje: string) {
    this.avisos.open(mensaje, 'Cerrar', { duration: 5000 });
  }
}
