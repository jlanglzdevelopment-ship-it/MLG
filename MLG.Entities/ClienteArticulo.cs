namespace MLG.Entities;

/// <summary>Compra de un artículo por un cliente.</summary>
public class ClienteArticulo
{
    // Llave propia: un cliente puede comprar el mismo artículo varias veces.
    public int Id { get; set; }

    public int ClienteId { get; set; }
    public Cliente Cliente { get; set; } = null!;

    public int ArticuloId { get; set; }
    public Articulo Articulo { get; set; } = null!;

    public int Cantidad { get; set; }

    /// <summary>Precio del artículo al comprarlo; no cambia si después se edita el artículo.</summary>
    public decimal PrecioUnitario { get; set; }

    /// <summary>Momento (UTC) de la compra.</summary>
    public DateTime Fecha { get; set; }
}
