# Requerimiento: Examen Desarrollador .NET (Master Loyalty Group)

Fuente: `entrevista/Examen_Desarrollador .NET.docx` (no se versiona). Las secciones 1 a 4 recogen lo que pide el documento.
Las secciones 5 y 6 son decisiones y observaciones propias; **no** forman parte del examen.

## 1. Entrega

- Se envía **por correo** (resaltado en amarillo en el original).
- Formato, cualquiera de estos: repositorio, liga externa o zip.
- El documento no indica fecha límite.

## 2. Stack y arquitectura

| Tema | Lo que pide |
|---|---|
| Backend | ASP.NET Core 3.1 o superior |
| Arquitectura | 4 capas: Business, Data, Entities, Front (en el original: "Bussiness,Data,Entitys,Front") |
| Frontend | Angular, "de preferencia" |
| Base de datos | Sin motor especificado |

## 3. Base de datos

Tres tablas con sus relaciones correspondientes. El enunciado permite "realizar los ajustes necesarios".

**Tablas**

| Clientes | Tienda | Artículos |
|---|---|---|
| Nombre | Sucursal | Código |
| Apellidos | Dirección | Descripción |
| Dirección | | Precio |
| | | Imagen |
| | | Stock |

**Relaciones**

| Artículo - Tienda | Cliente - Artículo |
|---|---|
| Artículo | Cliente |
| Tienda | Artículo |
| Fecha | Fecha |

## 4. Funcionalidad

- [x] **Base de datos** con las tablas y relaciones de la sección 3 (punto 1).
- [x] **Solución en 4 capas** en ASP.NET Core, con front de preferencia en Angular (punto 2).
- [x] **CRUD de Tienda** (punto 3).
- [x] **CRUD de Artículo**, con su relación con tienda (punto 3).
- [x] **CRUD de Cliente**, con su relación cliente - artículo (punto 3).
- [x] **Interfaz** para utilizar los CRUD (punto 3).
- [x] **Autenticación**: login del cliente (punto 4).
- [x] **Carrito** para que el cliente compre un artículo y la compra quede relacionada (punto 5).

## 5. Decisiones (propias, no vienen en el examen)

El alcance es lo que pide el examen. Estas decisiones cubren lo que deja abierto y lo alinean con los
conocimientos indispensables de la vacante (`VACANTE.md`, privado; no se entrega).

| Tema | Decisión |
|---|---|
| Versiones | .NET 8 y Angular 21 |
| Interfaz | Bootstrap 5 (rejilla y utilidades) y Angular Material (componentes) |
| Motor de base de datos | SQL Server |
| Acceso a datos | Entity Framework Core |
| Creación de la base | Automática: la API aplica las migraciones al arrancar |
| Tabla Clientes | Se agregan correo y hash de la contraseña, necesarios para el login |
| Autenticación | Login con correo y contraseña, que entrega un JWT. Sin registro público, porque el examen no lo pide: el administrador da de alta al cliente en el CRUD de Clientes |
| Administrador | Un solo usuario, `admin@mlg.com`, en la tabla `Usuarios`; se crea al arrancar la API |
| Permisos | Los CRUD exigen el rol administrador, que no compra. El catálogo y el carrito son públicos; confirmar la compra exige el JWT del cliente. El correo y la contraseña solo los cambia el propio cliente |
| Página inicial | El login, con un enlace para ver el catálogo sin sesión |
| Catálogo | Artículos de todas las tiendas en una lista. Un artículo sin tienda no se muestra ni se puede comprar |
| Imagen del artículo | Carpeta local de la API; en la base se guarda solo la ruta |
| Carrito | Al confirmarlo se registra la compra del cliente, con el precio pagado, y se descuenta el stock |
| Documentación de la API | Swagger/OpenAPI |
| Pruebas unitarias | Pocas, sobre compra, stock y login |
| Control de versiones | Git |
| Medio de entrega | Repositorio de GitHub, con el enlace enviado por correo |
| Forma de trabajo | Desarrollo de punta a punta con Claude Code, declarado con transparencia en la documentación |

## 6. Observaciones

**Huecos del enunciado que resuelve el diseño**

- **Llaves:** no se mencionan llaves primarias ni foráneas; se agregan.
- **Cantidad comprada:** la relación cliente - artículo solo tiene fecha; se agregan la cantidad y el precio pagado.
- **Stock insuficiente:** no se dice qué pasa si no alcanza al confirmar el carrito; se rechaza la compra completa.
- **Fecha en artículo - tienda:** no se explica qué representa; se usa la de asignación.
- **"Implementar una interfaz":** se lee como interfaz de usuario, aunque podría referirse a interfaces de C#.

**Entorno**

- Quien ejecute el proyecto necesita SQL Server y un usuario con permiso para crear bases.
- El equipo tiene varios SDK de .NET; `global.json` fija el 8.
- Angular 21 funciona con el Node instalado (20.19 o 22.14, administrados con nvm).
- Hay SQL Server LocalDB para desarrollo.
