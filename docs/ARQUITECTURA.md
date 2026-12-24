# Arquitectura

Criterio: es un proyecto sencillo; se usa lo mínimo que cumple el examen.

## Estructura

```text
MLG/
├── README.md              Cómo ejecutarlo, decisiones y papel de Claude Code
├── MLG.sln
├── global.json            Fija el SDK de .NET 8
├── nuget.config           Solo nuget.org como origen de paquetes
├── .gitignore
├── CLAUDE.md              Guía para Claude Code
├── docs/                  Requerimiento, arquitectura y riesgos
│
├── MLG.Entities/          Cliente, Tienda, Articulo, ArticuloTienda, ClienteArticulo
├── MLG.Data/              MlgDbContext y Migrations/
├── MLG.Business/          Un servicio por tema y sus DTOs
├── MLG.Api/               Controllers y Program.cs
├── MLG.Front/             Angular
│   ├── proxy.conf.json    Envía /api e /imagenes a la API en desarrollo
│   └── src/app/
│       ├── components/    Base de las páginas CRUD y diálogo de confirmación
│       ├── pages/         tiendas, articulos, clientes, login, catalogo, carrito
│       └── services/      Llamadas a la API, sesión y carrito
│
└── MLG.Tests/             Pruebas de compra, stock y login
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
- **Contraseña del cliente:** se guarda con el `PasswordHasher` de ASP.NET Core Identity, sin usar el resto de
  Identity.
- **Sesión:** el login devuelve un JWT que dura 2 horas y solo lleva el id del cliente. El front lo guarda en
  el navegador, lo envía con un interceptor y cierra la sesión si la API responde 401.
- **Sin registro público:** el examen solo pide el login. El cliente se da de alta en el CRUD de Clientes, con su
  correo y contraseña.
- **Correo y contraseña:** no están en el CRUD público, porque cualquiera podría apropiarse de una cuenta. Los
  cambia el propio cliente en `PUT /api/auth/acceso`, con su sesión y su contraseña actual.
- **Clave del JWT:** `appsettings.Development.json` trae una pública, solo para desarrollo. Fuera de ese entorno
  hay que configurar `Jwt:Clave`; sin ella la API no arranca.
- **Pruebas:** usan SQLite en memoria para ejecutarse sin SQL Server.
- **Compras del cliente:** `GET /api/clientes/{id}/compras` muestra la relación cliente - artículo.
- **Errores:** 400 para datos inválidos, 404 si no existe y 409 si se incumple una regla de negocio
  (`ReglaNegocioException`), con el mensaje para el usuario en `detail`.
- **Fechas:** se guardan en UTC.
- **Bootstrap 5 y Angular Material:** Material pone los componentes (tablas, formularios, diálogos). De Bootstrap se
  cargan solo la rejilla y las utilidades; sus estilos base chocan con los de Material.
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
9. [ ] **Front, compra:** login, catálogo y carrito.
10. [ ] **Entrega:** README y prueba completa desde cero.
