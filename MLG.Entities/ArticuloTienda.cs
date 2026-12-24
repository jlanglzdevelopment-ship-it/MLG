namespace MLG.Entities;

/// <summary>Artículo que se ofrece en una tienda.</summary>
public class ArticuloTienda
{
    public int ArticuloId { get; set; }
    public Articulo Articulo { get; set; } = null!;

    public int TiendaId { get; set; }
    public Tienda Tienda { get; set; } = null!;

    /// <summary>Momento (UTC) en que el artículo se asignó a la tienda.</summary>
    public DateTime Fecha { get; set; }
}
