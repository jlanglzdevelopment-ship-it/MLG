/** Lee un dato guardado en el navegador; null si no existe o está dañado. */
export function leerGuardado<T>(clave: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(clave) ?? 'null');
  } catch {
    return null;
  }
}
