import { Component, inject, OnDestroy, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { firstValueFrom } from 'rxjs';

import { ArticulosService } from '../../services/articulos.service';
import { mensajeDeError } from '../../services/errores';
import { Articulo, GuardarArticulo } from '../../services/modelos';
import { TiendasService } from '../../services/tiendas.service';
import { textoObligatorio } from '../../services/validadores';

const TAMANO_MAXIMO = 5 * 1024 * 1024;

@Component({
  selector: 'app-articulo-form',
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
  ],
  templateUrl: './articulo-form.html',
  styles: `
    .vista-previa {
      display: grid;
      flex: none;
      place-items: center;
      width: 5rem;
      height: 5rem;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: 10px;
      background: var(--resalte);
      color: var(--mat-sys-on-surface-variant);
      object-fit: cover;
    }
  `,
})
export class ArticuloForm implements OnDestroy {
  private readonly articulos = inject(ArticulosService);
  private readonly dialogo = inject(MatDialogRef);
  protected readonly articulo = inject<Articulo | undefined>(MAT_DIALOG_DATA);

  protected readonly tiendas = toSignal(inject(TiendasService).listar(), { initialValue: [] });
  protected readonly guardando = signal(false);
  protected readonly error = signal('');
  protected readonly vistaPrevia = signal(this.articulo?.imagen ?? null);

  /** Al crear se llena en cuanto la API guarda el artículo, por si después falla la imagen. */
  private id = this.articulo?.id;
  /** Stock guardado que conoce el formulario; se actualiza al guardar, por si después falla la imagen. */
  private stockAnterior = this.articulo?.stock ?? 0;
  private imagen?: File;

  protected readonly form = inject(NonNullableFormBuilder).group({
    codigo: [this.articulo?.codigo ?? '', textoObligatorio(50)],
    descripcion: [this.articulo?.descripcion ?? '', textoObligatorio(250)],
    precio: new FormControl<number | null>(this.articulo?.precio ?? null, [
      Validators.required,
      Validators.min(0),
      Validators.max(9_999_999.99),
      Validators.pattern(/^\d+(\.\d{1,2})?$/),
    ]),
    stock: new FormControl<number | null>(this.articulo?.stock ?? null, [
      Validators.required,
      Validators.min(0),
      Validators.max(2_147_483_647),
      Validators.pattern(/^\d+$/),
    ]),
    tiendaIds: [this.articulo?.tiendas.map((t) => t.tiendaId) ?? []],
  });

  ngOnDestroy() {
    this.liberarVistaPrevia();
  }

  protected elegirImagen(selector: HTMLInputElement) {
    const archivo = selector.files?.[0];
    selector.value = '';
    if (!archivo) return;
    if (!/\.(jpe?g|png|webp)$/i.test(archivo.name) || archivo.size > TAMANO_MAXIMO) {
      this.error.set('La imagen debe ser JPG, PNG o WEBP y pesar hasta 5 MB.');
      return;
    }

    this.error.set('');
    this.liberarVistaPrevia();
    this.imagen = archivo;
    this.vistaPrevia.set(URL.createObjectURL(archivo));
  }

  protected async guardar() {
    if (this.form.invalid || this.guardando()) return;

    this.guardando.set(true);
    this.error.set('');
    const datos = this.form.getRawValue() as GuardarArticulo;
    try {
      if (this.id) {
        const { stockAnterior } = this;
        await firstValueFrom(this.articulos.actualizar(this.id, { ...datos, stockAnterior }));
      } else this.id = (await firstValueFrom(this.articulos.crear(datos))).id;
      this.stockAnterior = datos.stock;

      if (this.imagen) await firstValueFrom(this.articulos.cambiarImagen(this.id, this.imagen));
      this.dialogo.close('Artículo guardado');
    } catch (e) {
      this.error.set(mensajeDeError(e));
      this.guardando.set(false);
    }
  }

  private liberarVistaPrevia() {
    const actual = this.vistaPrevia();
    if (actual?.startsWith('blob:')) URL.revokeObjectURL(actual);
  }
}
