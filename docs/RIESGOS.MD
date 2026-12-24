# Riesgos y limitaciones

Lo que el proyecto no resuelve hoy, para darle seguimiento. Es un examen técnico: varios puntos son
simplificaciones aceptadas, pero habría que atenderlos antes de usarlo en producción.

**Estado:** *Abierto* (por decidir o corregir) · *Aceptado* (simplificación consciente para el examen).

## Seguridad

| # | Riesgo | Consecuencia | Qué hacer | Estado |
|---|---|---|---|---|
| 1 | Los CRUD son públicos | Cualquiera puede crear, editar o eliminar tiendas, artículos y clientes, y ver correos, direcciones y compras | Agregar un rol administrador | Aceptado |
| 2 | No hay límite de intentos de login | Se pueden probar contraseñas sin freno | Limitar intentos por correo e IP (`AddRateLimiter`) | Abierto |
| 3 | Cambiar la contraseña no cierra las sesiones abiertas | Un token robado sirve hasta que venza (2 horas) | Guardar una versión de sesión en el cliente y validarla | Abierto |
| 4 | No se confirma el correo al dar de alta un cliente | Se puede crear una cuenta con un correo ajeno | Confirmar por correo | Aceptado |
| 5 | El alta de clientes avisa si un correo ya existe | Permite averiguar quién tiene cuenta | Se resuelve con el riesgo 1 | Aceptado |
| 6 | La clave JWT de desarrollo está en el repositorio | Si se usa en otro entorno, cualquiera puede falsificar sesiones | Configurar `Jwt:Clave` propia; fuera de desarrollo la API no arranca sin ella | Aceptado |
| 7 | La imagen se valida por extensión, no por contenido | Se puede guardar un archivo que no es imagen | Revisar la firma del archivo | Abierto |
| 8 | Subir imágenes no requiere sesión | Alguien puede llenar el disco (hasta 5 MB por artículo) | Se resuelve con el riesgo 1 | Aceptado |
| 17 | Las herramientas de compilación de Angular tienen vulnerabilidades reportadas por `npm audit` (18: 13 moderadas y 5 altas) | Afectan al equipo de desarrollo; las dependencias que llegan al navegador tienen 0 | Actualizar Angular CLI cuando publique la corrección; `npm audit fix` no las resuelve | Abierto |
| 18 | El front guarda el JWT en `localStorage` | Un script malicioso en la página podría leerlo | Usar una cookie `HttpOnly` | Aceptado |
| 19 | El cambio de correo y contraseña existe en la API, pero no tiene pantalla | El cliente solo puede cambiarlos desde Swagger | Agregar la pantalla | Abierto |

## Datos

| # | Riesgo | Consecuencia | Qué hacer | Estado |
|---|---|---|---|---|
| 10 | Editar un artículo escribe el stock completo | Si alguien compra mientras se edita, el descuento se pierde | Control de concurrencia (`rowversion`) o ajustar el stock por diferencia | Abierto |
| 11 | Dos altas simultáneas con el mismo correo o código | La base lo impide, pero una recibe un error 500 en lugar del mensaje | Traducir el error de índice único a 409 | Abierto |
| 16 | El precio puede cambiar mientras el artículo está en el carrito | Se cobra el precio vigente al confirmar, que puede no ser el que vio el cliente | Enviar el precio visto y avisar si cambió | Abierto |
| 20 | Si se pierde la respuesta al confirmar, el carrito no se vacía | El cliente puede confirmar otra vez y comprar doble | Enviar un identificador único por compra y rechazar el repetido | Abierto |

## Operación

| # | Riesgo | Consecuencia | Qué hacer | Estado |
|---|---|---|---|---|
| 12 | .NET 8 terminó su soporte en noviembre de 2026 | No recibe parches de seguridad | Migrar a .NET 10; se eligió el 8 porque lo pide la vacante | Aceptado |
| 13 | La API aplica las migraciones al arrancar | Con varias instancias pueden chocar, y la API necesita permisos para cambiar el esquema | Aplicarlas en el despliegue | Aceptado |
| 14 | Las imágenes viven en el disco de la API | Se pierden al cambiar de servidor y no se comparten entre instancias | Usar almacenamiento externo; la base ya guarda solo la ruta | Aceptado |

## Seguimiento

Al corregir un riesgo, quitarlo de la tabla sin renumerar los demás y anotarlo en el mensaje del commit.
