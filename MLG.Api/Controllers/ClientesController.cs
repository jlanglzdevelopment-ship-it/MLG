using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MLG.Business;

namespace MLG.Api.Controllers;

[ApiController]
[Authorize(Roles = Roles.Admin)]
[Route("api/clientes")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class ClientesController(ClienteService clientes) : ControllerBase
{
    [HttpGet]
    public Task<List<ClienteDto>> Listar() => clientes.ListarAsync();

    [HttpGet("{id:int}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ClienteDto>> Obtener(int id) =>
        await clientes.ObtenerAsync(id) is { } cliente ? cliente : NotFound();

    /// <summary>Artículos que ha comprado el cliente.</summary>
    [HttpGet("{id:int}/compras")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<CompraDto>>> ListarCompras(int id) =>
        await clientes.ListarComprasAsync(id) is { } compras ? compras : NotFound();

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ClienteDto>> Crear(CrearClienteDto datos)
    {
        var cliente = await clientes.CrearAsync(datos);
        return CreatedAtAction(nameof(Obtener), new { id = cliente.Id }, cliente);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Actualizar(int id, EditarClienteDto datos) =>
        await clientes.ActualizarAsync(id, datos) ? NoContent() : NotFound();

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Eliminar(int id) =>
        await clientes.EliminarAsync(id) ? NoContent() : NotFound();
}
