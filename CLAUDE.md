# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Examen técnico para la vacante de Desarrollador Full Stack .NET en Master Loyalty Group: un pequeño
e-commerce con CRUD de tiendas, artículos y clientes, login de administrador y de cliente, y carrito.

El proyecto se desarrolla de punta a punta con Claude Code y eso se declara abiertamente: la documentación
que se entregue debe decirlo.

## Comandos

Desde la raíz:

```powershell
dotnet build
dotnet run --project MLG.Api --launch-profile http   # http://localhost:5204/swagger
dotnet test
dotnet test --filter "FullyQualifiedName~<nombre de la prueba>"   # una sola

# Front (con la API en ejecución)
npm --prefix MLG.Front install
npm --prefix MLG.Front start                          # http://localhost:4200
npm --prefix MLG.Front run build

# Cambio de esquema
dotnet tool restore
dotnet ef migrations add <Nombre> --project MLG.Data --startup-project MLG.Api
```

Las pruebas usan SQLite en memoria (`BaseDePrueba`); no necesitan SQL Server.
El avance por piezas está en `docs/ARQUITECTURA.md`.

## Qué documento usar

| Pregunta | Documento |
|---|---|
| ¿Cómo lo ejecuta y recorre quien lo evalúa? | `README.md` |
| ¿Qué pide el examen, qué se decidió y qué falta definir? | `docs/REQUERIMIENTO.md` |
| ¿Cómo se organiza el proyecto y qué pieza sigue? | `docs/ARQUITECTURA.md` |
| ¿Qué decisiones cambiaron y por qué? | `docs/ADR.md` |
| ¿Qué riesgos y limitaciones tiene, y en qué estado están? | `docs/RIESGOS.MD` |
| ¿Qué perfil y tecnologías busca la empresa? | `docs/VACANTE.md` |

## Arquitectura

`Front (Angular) → Api → Business → Data → SQL Server`, con `Entities` compartida. Es un proyecto sencillo:
sin repositorios ni interfaces por servicio.

Se construye pieza por pieza, en el orden de `docs/ARQUITECTURA.md`: terminar, probar y documentar una (y marcarla
ahí) antes de empezar la siguiente.

- La API aplica las migraciones al arrancar; un cambio de esquema siempre va en una migración.
- Los CRUD exigen el rol `admin`; solo la consulta de artículos es pública, por el catálogo. La compra exige el rol
  `cliente`: usar siempre `Roles` en `[Authorize]`, porque los ids de `Usuarios` y `Clientes` se repiten.
- El correo y la contraseña de un cliente solo los cambia él mismo (`PUT /api/auth/acceso`); no agregarlos al CRUD.

## Trampas

- **NuGet:** `nuget.config` limita el proyecto a nuget.org. Sin él se usan los feeds globales del equipo, que
  incluyen uno privado ajeno a este proyecto y hacen fallar la restauración.
- **LocalDB en este equipo:** el SSD declara sectores físicos de 16 KB y SQL Server admite hasta 4 KB; sin el
  ajuste `ForcedPhysicalSectorSizeInBytes` en el registro de Windows, LocalDB no arranca y la API tampoco.
- **Alcance:** solo lo que pide el examen más las decisiones de `docs/REQUERIMIENTO.md`. No agregar otras
  tecnologías de la vacante (Dapper, CQRS, Redis, Docker...) sin confirmarlo con el usuario.
- **No versionar ni entregar** los `.docx` y `.xlsx` de `docs/entrevista/`: son documentos del proceso de selección y
  pueden contener datos personales. `docs/VACANTE.md` es privado: está en `.gitignore`; confirmar antes de publicarlo.
- **SDK de .NET:** el equipo tiene instalado hasta el 11; sin un `global.json` que fije el 8, `dotnet` usa el
  más reciente.
- **Hash de contraseña:** ninguna respuesta de la API debe incluir el de clientes ni el del administrador.
