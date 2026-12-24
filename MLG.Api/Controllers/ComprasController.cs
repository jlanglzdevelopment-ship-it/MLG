using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MLG.Business;

namespace MLG.Api.Controllers;

[ApiController]
[Authorize(Roles = Roles.Cliente)]
[Route("api/compras")]
public class ComprasController(CompraService compras) : ControllerBase
{
    /// <summary>Confirma el carrito del cliente con sesión: descuenta el stock y registra la compra.</summary>
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status403Forbidden)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Confirmar(ConfirmarCompraDto datos) =>
        await compras.ConfirmarAsync(User.ClienteId(), datos) ? NoContent() : Unauthorized();
}
