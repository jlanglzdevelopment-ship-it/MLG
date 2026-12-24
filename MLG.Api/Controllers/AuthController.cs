using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MLG.Business;

namespace MLG.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AuthService auth, TokenService tokens) : ControllerBase
{
    [HttpPost("login")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<SesionDto>> Login(LoginDto datos) =>
        await auth.ValidarLoginAsync(datos) is { } usuario
            ? tokens.CrearSesion(usuario)
            : Unauthorized(new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "No se pudo iniciar sesión",
                Detail = "El correo o la contraseña no son correctos."
            });

    /// <summary>Cambia el correo o la contraseña del cliente con sesión.</summary>
    [Authorize(Roles = Roles.Cliente)]
    [HttpPut("acceso")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CambiarAcceso(CambiarAccesoDto datos) =>
        await auth.CambiarAccesoAsync(User.ClienteId(), datos) ? NoContent() : Unauthorized();
}
