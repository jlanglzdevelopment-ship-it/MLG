namespace MLG.Entities;

public class Tienda
{
    public int Id { get; set; }
    public string Sucursal { get; set; } = "";
    public string Direccion { get; set; } = "";

    public List<ArticuloTienda> Articulos { get; set; } = [];
}
