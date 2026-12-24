namespace MLG.Business;

/// <summary>Artículo comprado por el cliente.</summary>
public record CompraDto(
    int Id,
    int ArticuloId,
    string Codigo,
    string Descripcion,
    int Cantidad,
    DateTime Fecha);
