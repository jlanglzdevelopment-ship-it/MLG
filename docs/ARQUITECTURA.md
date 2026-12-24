# Arquitectura

Criterio: es un proyecto sencillo; se usa lo mínimo que cumple el examen.

## Estructura

```text
MLG/
├── README.md              Cómo ejecutarlo, diagramas, decisiones y papel de Claude Code
├── MLG.sln
├── global.json            Fija el SDK de .NET 8
├── nuget.config           Solo nuget.org como origen de paquetes
├── .gitignore
├── CLAUDE.md              Guía para Claude Code
├── docs/                  Requerimiento, arquitectura, decisiones (ADR) y riesgos
│
├── MLG.Entities/          Usuario, Cliente, Tienda, Articulo, ArticuloTienda, ClienteArticulo
├── MLG.Data/              MlgDbContext y Migrations/
├── MLG.Business/          Un servicio por tema y sus DTOs
├── MLG.Api/               Controllers y Program.cs
├── MLG.Front/             Angular
│   ├── proxy.conf.json    Envía /api e /imagenes a la API en desarrollo
│   └── src/app/
│       ├── components/    Base de las páginas CRUD, confirmación, acciones, encabezado, estados y esqueleto
│       ├── pages/         tiendas, articulos, clientes, login, catalogo, carrito
│       └── services/      Llamadas a la API, sesión y carrito
│
└── MLG.Tests/             Pruebas de compra, edición de stock y login
```

## Capas

```text
Front ──HTTP──> Api ──> Business ──> Data ──> SQL Server
```

| Capa del examen | Proyecto | Responsabilidad |
|---|---|---|
| Entities | `MLG.Entities` | Entidades; no depende de ningún otro proyecto |
| Data | `MLG.Data` | `DbContext`, relaciones y migraciones |
| Business | `MLG.Business` | Reglas de negocio; usa el `DbContext` directamente y devuelve DTOs |
| Front | `MLG.Front` y `MLG.Api` | Angular y su entrada HTTP |

`MLG.Api` es un proyecto aparte porque Angular no puede llamar a C# directamente. Es delgada: recibe la
petición, llama a Business y responde. También configura JWT, Swagger y la ejecución de las migraciones.

## Decisiones de diseño

- **Sin repositorios:** el `DbContext` de Entity Framework ya cumple esa función.
- **Sin interfaces por servicio:** cada una tendría una sola implementación.
- **DTOs en Business:** evitan que la API devuelva el hash de la contraseña.
- **Carrito en el navegador:** no tiene tabla propia. Al confirmarlo se envía completo a `POST /api/compras`. No
  se conserva entre equipos. Guarda solo ids y cantidades; el precio y el stock se consultan a la API. Cerrar sesión
  lo vacía.
- **Compra:** se compra todo el carrito o nada; si falta stock, la API dice de qué artículos. El stock se valida
  y se descuenta en un solo `UPDATE`, para que dos compras simultáneas no vendan la misma pieza.
- **Edición del stock:** `PUT /api/articulos/{id}` recibe también `stockAnterior`, el que vio quien edita. Si no lo
  cambió, el stock no se toca; si lo cambió y ya hubo otra modificación, la API responde 409 con el stock vigente.
- **Precio de la compra:** `ClienteArticulo` guarda el precio unitario vigente al confirmar; editar el artículo no
  altera las compras anteriores.
- **Relaciones:** `ArticuloTienda` usa como llave el par artículo-tienda; su fecha es la de asignación.
  `ClienteArticulo` tiene llave propia, cantidad y precio unitario, porque un cliente puede repetir una compra.
- **Restricciones en la base:** correo y código únicos, stock nunca negativo y cantidad mayor que cero. No se
  puede borrar un cliente o un artículo que tenga compras.
- **Imágenes en carpeta local:** `MLG.Api/wwwroot/imagenes`, servida por la API y fuera de git. Se suben con
  `PUT /api/articulos/{id}/imagen`; la base guarda solo la ruta.
- **Tiendas del artículo:** se envían en `tiendaIds` al crear o editar. Las que siguen asignadas conservan su
  fecha.
- **Artículo sin tienda:** no se vende. El catálogo no lo muestra y la compra lo rechaza; el administrador sí lo ve en
  su CRUD.
- **Administrador:** es el único registro de `Usuarios`, tabla aparte de `Clientes` porque no compra. Se crea al arrancar
  la API (`AuthService.CrearAdminAsync`) y ningún cliente puede usar su correo.
- **Permisos:** la API los valida por rol. Los CRUD exigen `admin`, salvo la consulta de artículos, que es pública porque la
  usa el catálogo. La compra y el cambio de acceso exigen `cliente`: los ids de `Usuarios` y `Clientes` son
  independientes y un token de administrador no debe operar como el cliente con su mismo id. En el front, los guards de
  `permisos.ts` solo evitan mostrar páginas que la API rechazaría.
- **Contraseñas:** se guardan con el `PasswordHasher` de ASP.NET Core Identity, sin usar el resto de
  Identity.
- **Sesión:** el login devuelve un JWT que dura 2 horas y solo lleva el id y el rol. El front lo guarda en
  el navegador, lo envía con un interceptor y cierra la sesión si la API responde 401.
- **Sin registro público:** el examen solo pide el login. El administrador da de alta al cliente en el CRUD de
  Clientes, con su correo y contraseña.
- **Correo y contraseña:** no se editan en el CRUD, para que nadie más se apropie de una cuenta. Los cambia el propio
  cliente en `PUT /api/auth/acceso`, con su sesión y su contraseña actual.
- **Clave del JWT:** `appsettings.Development.json` trae una pública, solo para desarrollo. Fuera de ese entorno
  hay que configurar `Jwt:Clave`; sin ella la API no arranca.
- **Pruebas:** usan SQLite en memoria para ejecutarse sin SQL Server.
- **Compras del cliente:** `GET /api/clientes/{id}/compras` muestra la relación cliente - artículo.
- **Errores:** 400 para datos inválidos, 404 si no existe y 409 si se incumple una regla de negocio
  (`ReglaNegocioException`), con el mensaje para el usuario en `detail`. También es 409 un duplicado que solo detecta
  el índice único de la base, por dos altas simultáneas.
- **Fechas:** se guardan en UTC.
- **Bootstrap 5 y Angular Material:** Material pone los componentes (tablas, formularios, diálogos). De Bootstrap se
  cargan solo la rejilla y las utilidades; sus estilos base chocan con los de Material.
- **Aspecto:** Zard UI es solo la referencia visual; no es una dependencia, porque pide Tailwind. Su estilo (bordes finos,
  esquinas de 10 y 14 px, halo al enfocar) se logra con el tema de Material, en `MLG.Front/src/styles.scss`.
- **Sin CORS:** en desarrollo, el proxy de Angular hace que el front y la API compartan origen.
- **Nombres:** proyectos en inglés, como las capas del examen; entidades en español, como sus tablas.

## Orden de construcción

Cada pieza se termina, se prueba y se documenta antes de pasar a la siguiente.

1. [x] **Base:** git, `.gitignore`, `global.json`, `nuget.config`, solución y proyectos vacíos que compilan.
2. [x] **Base de datos:** entidades, `DbContext` y migración inicial; la base se crea al arrancar la API.
3. [x] **CRUD de Tienda:** servicio, controlador y Swagger.
4. [x] **CRUD de Artículo**, con su relación con tienda.
5. [x] **CRUD de Cliente**, con su relación cliente - artículo.
6. [x] **Autenticación:** login y JWT, con sus pruebas.
7. [x] **Compra:** validación y descuento de stock, con sus pruebas.
8. [x] **Front, CRUD:** proyecto Angular y páginas de tiendas, artículos y clientes.
9. [x] **Front, compra:** login, catálogo y carrito.
10. [x] **Entrega:** README y prueba completa desde cero.
11. [x] **Administrador:** usuario, permisos por rol y login como página inicial.
12. [x] **Aspecto del front:** tema, estructura de página, CRUD y compra.
13. [x] **Auditoría:** recorrido del README desde cero, consistencia de los documentos y cierre de riesgos.
14. [x] **Cierre:** medio de entrega y última revisión del repositorio.
