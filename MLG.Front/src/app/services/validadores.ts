import { Validators } from '@angular/forms';

/** Texto obligatorio, que no sea solo espacios, con el mismo largo máximo que la API. */
export const textoObligatorio = (maximo: number) => [
  Validators.required,
  Validators.pattern(/\S/),
  Validators.maxLength(maximo),
];
