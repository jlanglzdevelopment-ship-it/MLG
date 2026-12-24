using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MLG.Business;

namespace MLG.Api.Controllers;

[ApiController]
[Authorize(Roles = Roles.Admin)]
[Route("api/articulos")]
[ProducesResponseType(StatusCodes.Status401Unauthorized)]
[ProducesResponseType(StatusCodes.Status403Forbidden)]
public class ArticulosController(ArticuloService articulos) : ControllerBase
{
    /// <summary>Lista pública: la usa el catálogo, que no exige sesión.</summary>
    [AllowAnonymous]
    [HttpGet]
    public Task<List<ArticuloDto>> Listar() => articulos.ListarAsync();

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ArticuloDto>> Obtener(int id) =>
        await articulos.ObtenerAsync(id) is { } articulo ? articulo : NotFound();

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ArticuloDto>> Crear(GuardarArticuloDto datos)
    {
        var articulo = await articulos.CrearAsync(datos);
        return CreatedAtAction(nameof(Obtener), new { id = articulo.Id }, articulo);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Actualizar(int id, GuardarArticuloDto datos) =>
        await articulos.ActualizarAsync(id, datos) ? NoContent() : NotFound();

    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Eliminar(int id) =>
        await articulos.EliminarAsync(id) ? NoContent() : NotFound();

    /// <summary>Sube la imagen del artículo (JPG, PNG o WEBP, hasta 5 MB) y reemplaza la anterior.</summary>
    [HttpPut("{id:int}/imagen")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ImagenDto>> CambiarImagen(int id, IFormFile archivo)
    {
        await using var contenido = archivo.OpenReadStream();
        return await articulos.CambiarImagenAsync(id, contenido, archivo.FileName) is { } ruta
            ? new ImagenDto(ruta)
            : NotFound();
    }
}

public record ImagenDto(string Imagen);
