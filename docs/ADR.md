# Decisiones de arquitectura

Decisiones que cambiaron, con su porqué. Lo vigente se describe en `ARQUITECTURA.md` y `REQUERIMIENTO.md`.

## ADR-1: los CRUD son solo del administrador

**Estatus:** aceptada · **Fecha:** 2026-12-23 · **Reemplaza a:** CRUD públicos

**Contexto.** Los CRUD se construyeron públicos porque el examen solo pide login del cliente. Eso permitía a cualquiera
editar o borrar registros, ver correos, direcciones y compras, y subir imágenes sin sesión.

**Decisión.** Hay un único administrador, en una tabla propia, y la API exige su rol en los CRUD. El catálogo y el carrito
siguen públicos.

**Alternativa descartada.** Marcar a un cliente como administrador: necesitaría apellidos y dirección ficticios, y habría que
ocultarlo y protegerlo en el CRUD de Clientes.

**Consecuencias.** Se cierran los riesgos 1, 5 y 8 de `RIESGOS.MD` y aparece el 21: la contraseña inicial es débil y conocida.
