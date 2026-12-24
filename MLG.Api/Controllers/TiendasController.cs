using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MLG.Business;

namespace MLG.Api.Controllers;

[ApiController]
[Authorize(Roles = Roles.Admin)]
[Route("api/tiendas")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class TiendasController(TiendaService tiendas) : ControllerBase
{
    [HttpGet]
    public Task<List<TiendaDto>> Listar() => tiendas.ListarAsync();

    [HttpGet("{id:int}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TiendaDto>> Obtener(int id) =>
        await tiendas.ObtenerAsync(id) is { } tienda ? tienda : NotFound();

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<TiendaDto>> Crear(GuardarTiendaDto datos)
    {
        var tienda = await tiendas.CrearAsync(datos);
        return CreatedAtAction(nameof(Obtener), new { id = tienda.Id }, tienda);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Actualizar(int id, GuardarTiendaDto datos) =>
        await tiendas.ActualizarAsync(id, datos) ? NoContent() : NotFound();

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Eliminar(int id) =>
        await tiendas.EliminarAsync(id) ? NoContent() : NotFound();
}
