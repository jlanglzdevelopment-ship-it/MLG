namespace MLG.Entities;

public class Articulo
{
    public int Id { get; set; }
    public string Codigo { get; set; } = "";
    public string Descripcion { get; set; } = "";
    public decimal Precio { get; set; }

    /// <summary>Ruta de la imagen; el archivo no se guarda en la base.</summary>
    public string? Imagen { get; set; }

    public int Stock { get; set; }

    public List<ArticuloTienda> Tiendas { get; set; } = [];
    public List<ClienteArticulo> Compras { get; set; } = [];
}
