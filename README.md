# Tiendas MLG

Examen técnico para la posición de Desarrollador .NET en Master Loyalty Group: un pequeño e-commerce con CRUD de
tiendas, artículos y clientes, login de administrador y de cliente, y carrito de compra.

**Tecnologías:** ASP.NET Core 8, Entity Framework Core 8, SQL Server, JWT, Swagger, Angular 21, Angular Material y
Bootstrap 5.

## Cómo se comunican los servicios

Son dos procesos y una base de datos:

```mermaid
flowchart TB
    subgraph NAV["Navegador"]
        APP["Aplicación Angular<br/>login, catálogo, carrito y CRUD"]
        LS[("localStorage<br/>JWT y carrito")]
        APP <--> LS
    end

    subgraph FRONT["Proceso 1: MLG.Front, puerto 4200"]
        NG["Servidor de desarrollo de Angular<br/>entrega la aplicación y hace de proxy"]
    end

    subgraph BACK["Proceso 2: API .NET 8, puerto 5204"]
        API["MLG.Api<br/>endpoints, JWT, roles y Swagger"]
        BUS["MLG.Business<br/>reglas de negocio"]
        DAT["MLG.Data<br/>Entity Framework Core y migraciones"]
        API --> BUS --> DAT
    end

    SQL[("SQL Server<br/>base MLG")]
    IMG[("Carpeta wwwroot/imagenes<br/>fotos de los artículos")]

    APP -->|"HTTP"| NG
    NG -->|"proxy de /api y /imagenes"| API
    DAT -->|"SQL"| SQL
    BUS -->|"guarda y borra"| IMG
```

`MLG.Entities` no aparece porque no se comunica con nadie: son las clases que comparten `MLG.Business` y `MLG.Data`.

Así viaja una compra, de la sesión al stock:

```mermaid
sequenceDiagram
    actor C as Cliente
    participant F as Front (Angular)
    participant A as API (.NET)
    participant B as SQL Server

    C->>F: Agrega artículos
    Note over F: El carrito se guarda en el navegador
    C->>F: Inicia sesión
    F->>A: POST /api/auth/login
    A->>B: Busca el correo
    A-->>F: JWT con id y rol, válido 2 horas
    C->>F: Confirma la compra
    F->>A: POST /api/compras con el JWT
    Note over A: Valida el JWT y el rol cliente
    A->>B: Descuenta el stock, si alcanza
    alt Hay stock de todo
        A->>B: Registra la compra con su precio
        A-->>F: 204
        F-->>C: Compra confirmada
    else Falta stock de algún artículo
        A->>B: Deshace todo
        A-->>F: 409 con los artículos que faltan
        F-->>C: Muestra el motivo y conserva el carrito
    end
```

## Requisitos

| Herramienta | Versión |
|---|---|
| SDK de .NET | 8.0.404 o una 8.0 posterior |
| Node.js | 20.19 o posterior de la 20, 22.12 o posterior de la 22, o 24 en adelante |
| SQL Server | LocalDB (Windows) o cualquier otra instancia |

## Cómo ejecutarlo

Son dos procesos, cada uno en su terminal, desde la raíz del proyecto.

**1. API**

```powershell
dotnet run --project MLG.Api --launch-profile http
```

La base de datos `MLG` se crea sola al arrancar; no hay que ejecutar ningún script. Swagger queda en
<http://localhost:5204/swagger>.

**2. Front**

```powershell
npm --prefix MLG.Front ci
npm --prefix MLG.Front start
```

La aplicación queda en <http://localhost:4200> y abre en el login. El administrador se crea solo al arrancar la API:

| Correo | Contraseña |
|---|---|
| `admin@mlg.com` | `admin` |

### Usar otro SQL Server

La conexión incluida usa LocalDB. Para usar otra instancia, define la cadena de conexión en la misma terminal antes de
arrancar la API. El usuario necesita permiso para crear bases:

```powershell
$env:ConnectionStrings__MLG = "Server=localhost;Database=MLG;Trusted_Connection=True;TrustServerCertificate=True"
```

Si LocalDB no arranca, puede deberse a que el disco usa sectores físicos de más de 4 KB, que SQL Server no admite. En
ese caso, usa una instancia en otro equipo o en un contenedor.

## Recorrido sugerido

La base empieza solo con el administrador.

1. Inicia sesión como administrador.
2. En **Tiendas**, agrega una tienda.
3. En **Artículos**, agrega un artículo con precio, stock, imagen y su tienda; sin tienda no sale en el catálogo.
4. En **Clientes**, agrega un cliente con correo y contraseña. Cierra sesión.
5. En el login, elige **Ver catálogo** y agrega el artículo al carrito.
6. En **Carrito**, inicia sesión con ese cliente y confirma la compra. Cierra sesión.
7. Entra otra vez como administrador: en **Clientes**, abre las compras del cliente; en **Artículos**, comprueba que
   bajó el stock.

## Qué pide el examen y dónde está

| Punto | Dónde |
|---|---|
| 1. Base de datos con sus relaciones | `MLG.Entities` y `MLG.Data` (migraciones) |
| 2. ASP.NET Core en 4 capas, con Angular | `MLG.Business`, `MLG.Data`, `MLG.Entities` y `MLG.Front`; `MLG.Api` es la entrada HTTP del front |
| 3. CRUD de tienda, artículo y cliente, con interfaz | `MLG.Api/Controllers` y `MLG.Front/src/app/pages` |
| 4. Login del cliente | `AuthService`, `TokenService` y la página `login` |
| 5. Carrito y compra relacionada con el cliente | `CompraService` y las páginas `catalogo` y `carrito` |

## Decisiones principales

- **Compra todo o nada:** si falta stock de un artículo, se rechaza el carrito completo y se indica cuál es. El stock
  se valida y se descuenta en una sola instrucción, para no vender dos veces la misma pieza.
- **Precio pagado:** se guarda con la compra; cambiar el artículo no altera el historial.
- **Permisos:** los CRUD son solo del administrador, que no compra. El catálogo y el carrito son públicos; confirmar la
  compra exige la sesión de un cliente. La API valida el rol, no solo el front.
- **Alta de clientes:** la hace el administrador en su CRUD; no hay registro público.
- **Sin repositorios ni interfaces por servicio:** no aportan en un proyecto de este tamaño.

El detalle está en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md), y lo que falta para un uso real, en
[docs/RIESGOS.MD](docs/RIESGOS.MD). Un punto a tener presente: .NET 8 terminó su soporte en noviembre de 2026; se usa
porque es la versión que pide la vacante.

## Pruebas

```powershell
dotnet test
```

Cubren login, administrador, cambio de acceso, compra y stock. Usan SQLite en memoria, así que no necesitan SQL
Server. El front no tiene pruebas automatizadas.

## Uso de Claude Code

Este proyecto se desarrolló de punta a punta con [Claude Code](https://claude.com/claude-code), el asistente de
programación de Anthropic.

- **El desarrollador** definió el alcance y las decisiones: tecnologías, creación automática de la base, reglas de la compra,
  permisos, manejo de imágenes y qué dejar fuera para no complicar la solución.
- **Claude Code** propuso la arquitectura y escribió el código, las pruebas y la documentación, pieza por pieza, con el
  visto bueno del desarrollador para avanzar a cada una.

Tiempo invertido: unas 3.5 horas de trabajo activo en 3 sesiones de Claude Code.

[CLAUDE.md](CLAUDE.md) contiene las instrucciones que siguió el asistente, y
[docs/REQUERIMIENTO.md](docs/REQUERIMIENTO.md) separa lo que pide el examen de lo que se decidió.
