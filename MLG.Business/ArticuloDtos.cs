using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace MLG.Business;

public record ArticuloDto(
    int Id,
    string Codigo,
    string Descripcion,
    decimal Precio,
    string? Imagen,
    int Stock,
    List<ArticuloTiendaDto> Tiendas);

/// <summary>Tienda que ofrece el artículo y fecha en que se le asignó.</summary>
public record ArticuloTiendaDto(int TiendaId, string Sucursal, DateTime Fecha);

/// <summary>Datos para crear un artículo. La imagen se sube aparte.</summary>
public record GuardarArticuloDto(
    [Required, MaxLength(50)] string Codigo,
    [Required, MaxLength(250)] string Descripcion,
    [property: JsonRequired][Range(0, 9_999_999.99)] decimal Precio,
    [property: JsonRequired][Range(0, int.MaxValue)] int Stock,
    [Required] List<int> TiendaIds);

/// <summary>Datos para editar un artículo. StockAnterior es el que vio quien edita: si ya cambió, no se sobrescribe.</summary>
public record EditarArticuloDto(
    [Required, MaxLength(50)] string Codigo,
    [Required, MaxLength(250)] string Descripcion,
    [property: JsonRequired][Range(0, 9_999_999.99)] decimal Precio,
    [property: JsonRequired][Range(0, int.MaxValue)] int Stock,
    [property: JsonRequired] int StockAnterior,
    [Required] List<int> TiendaIds);
