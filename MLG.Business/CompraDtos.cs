using System.ComponentModel.DataAnnotations;

namespace MLG.Business;

/// <summary>Carrito que confirma el cliente.</summary>
public record ConfirmarCompraDto([Required, MinLength(1), MaxLength(100)] List<ArticuloCarritoDto> Articulos);

public record ArticuloCarritoDto(int ArticuloId, [Range(1, 10_000)] int Cantidad);

/// <summary>Artículo comprado por el cliente.</summary>
public record CompraDto(
    int Id,
    int ArticuloId,
    string Codigo,
    string Descripcion,
    int Cantidad,
    decimal PrecioUnitario,
    DateTime Fecha);
