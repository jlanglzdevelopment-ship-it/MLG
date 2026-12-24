using Microsoft.EntityFrameworkCore;
using MLG.Business;

namespace MLG.Tests;

public class CompraServiceTests : IDisposable
{
    private readonly BaseDePrueba _base = new();

    public void Dispose() => _base.Dispose();

    [Fact]
    public async Task Comprar_descuenta_el_stock_y_registra_la_compra()
    {
        var cliente = await _base.CrearClienteAsync();
        var articulo = await _base.CrearArticuloAsync("A", stock: 5);

        await ComprarAsync(cliente.Id, (articulo, 2));

        Assert.Equal(3, await StockAsync(articulo));
        var compra = await _base.Db.ClienteArticulo.SingleAsync();
        Assert.Equal((cliente.Id, articulo, 2), (compra.ClienteId, compra.ArticuloId, compra.Cantidad));
    }

    [Fact]
    public async Task La_compra_conserva_el_precio_aunque_el_articulo_cambie()
    {
        var cliente = await _base.CrearClienteAsync();
        var articulo = await _base.CrearArticuloAsync("A", stock: 5);

        await ComprarAsync(cliente.Id, (articulo, 1));
        await _base.Db.Articulos.ExecuteUpdateAsync(s => s.SetProperty(a => a.Precio, 99.99m));
        await ComprarAsync(cliente.Id, (articulo, 1));

        var compras = await _base.Clientes.ListarComprasAsync(cliente.Id);
        Assert.Equal([10m, 99.99m], compras!.OrderBy(c => c.Id).Select(c => c.PrecioUnitario));
    }

    [Fact]
    public async Task Se_puede_comprar_todo_el_stock()
    {
        var cliente = await _base.CrearClienteAsync();
        var articulo = await _base.CrearArticuloAsync("A", stock: 5);

        await ComprarAsync(cliente.Id, (articulo, 5));

        Assert.Equal(0, await StockAsync(articulo));
    }

    [Fact]
    public async Task Si_falta_stock_de_un_articulo_no_se_compra_nada()
    {
        var cliente = await _base.CrearClienteAsync();
        var suficiente = await _base.CrearArticuloAsync("A", stock: 5);
        var escaso = await _base.CrearArticuloAsync("B", stock: 1);

        var error = await Assert.ThrowsAsync<ReglaNegocioException>(() =>
            ComprarAsync(cliente.Id, (suficiente, 2), (escaso, 2)));

        Assert.Contains("Artículo B (disponibles: 1)", error.Message);
        Assert.DoesNotContain("Artículo A", error.Message);
        Assert.Equal(5, await StockAsync(suficiente));
        Assert.Equal(1, await StockAsync(escaso));
        Assert.Empty(await _base.Db.ClienteArticulo.ToListAsync());
    }

    [Fact]
    public async Task Un_articulo_repetido_en_el_carrito_se_suma()
    {
        var cliente = await _base.CrearClienteAsync();
        var articulo = await _base.CrearArticuloAsync("A", stock: 5);

        await Assert.ThrowsAsync<ReglaNegocioException>(() =>
            ComprarAsync(cliente.Id, (articulo, 3), (articulo, 3)));

        Assert.Equal(5, await StockAsync(articulo));
    }

    [Fact]
    public async Task No_se_puede_comprar_un_articulo_que_no_existe()
    {
        var cliente = await _base.CrearClienteAsync();
        var articulo = await _base.CrearArticuloAsync("A", stock: 5);

        await Assert.ThrowsAsync<ReglaNegocioException>(() =>
            ComprarAsync(cliente.Id, (articulo, 1), (articulo + 1, 1)));

        Assert.Equal(5, await StockAsync(articulo));
    }

    [Fact]
    public async Task No_se_puede_comprar_un_articulo_sin_tienda()
    {
        var cliente = await _base.CrearClienteAsync();
        var articulo = await _base.CrearArticuloAsync("A", stock: 5, enTienda: false);

        var error = await Assert.ThrowsAsync<ReglaNegocioException>(() => ComprarAsync(cliente.Id, (articulo, 1)));

        Assert.Contains("ya no está a la venta", error.Message);
        Assert.Equal(5, await StockAsync(articulo));
    }

    private Task<bool> ComprarAsync(int clienteId, params (int ArticuloId, int Cantidad)[] carrito) =>
        _base.Compras.ConfirmarAsync(clienteId, new ConfirmarCompraDto(
            carrito.Select(x => new ArticuloCarritoDto(x.ArticuloId, x.Cantidad)).ToList()));

    // Consulta directa a la base, sin pasar por las entidades ya cargadas.
    private Task<int> StockAsync(int id) =>
        _base.Db.Articulos.Where(a => a.Id == id).Select(a => a.Stock).SingleAsync();
}
