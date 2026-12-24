using Microsoft.EntityFrameworkCore;
using MLG.Business;

namespace MLG.Tests;

public class ArticuloServiceTests : IDisposable
{
    private readonly BaseDePrueba _base = new();

    public void Dispose() => _base.Dispose();

    [Fact]
    public async Task Editar_cambia_el_stock_si_nadie_mas_lo_movio()
    {
        var id = await _base.CrearArticuloAsync("A", stock: 10);

        await EditarAsync(id, stock: 15, stockAnterior: 10);

        Assert.Equal((15, "Nueva"), await LeerAsync(id));
    }

    [Fact]
    public async Task Editar_el_stock_se_rechaza_si_hubo_una_compra()
    {
        var id = await VenderCuatroDeDiezAsync();

        var error = await Assert.ThrowsAsync<ReglaNegocioException>(() =>
            EditarAsync(id, stock: 15, stockAnterior: 10));

        Assert.Contains("ahora hay 6", error.Message);
        Assert.Equal((6, "Artículo A"), await LeerAsync(id));
    }

    [Fact]
    public async Task Editar_otros_datos_conserva_el_descuento_de_una_compra()
    {
        var id = await VenderCuatroDeDiezAsync();

        await EditarAsync(id, stock: 10, stockAnterior: 10);

        Assert.Equal((6, "Nueva"), await LeerAsync(id));
    }

    [Fact]
    public async Task Si_falla_la_edicion_no_cambia_el_stock()
    {
        var id = await _base.CrearArticuloAsync("A", stock: 10);
        await _base.CrearArticuloAsync("B", stock: 1);

        await Assert.ThrowsAsync<ReglaNegocioException>(() =>
            EditarAsync(id, stock: 15, stockAnterior: 10, codigo: "B"));

        Assert.Equal((10, "Artículo A"), await LeerAsync(id));
    }

    private async Task<int> VenderCuatroDeDiezAsync()
    {
        var cliente = await _base.CrearClienteAsync();
        var id = await _base.CrearArticuloAsync("A", stock: 10);
        await _base.Compras.ConfirmarAsync(cliente.Id, new ConfirmarCompraDto([new ArticuloCarritoDto(id, 4)]));
        return id;
    }

    private Task<bool> EditarAsync(int id, int stock, int stockAnterior, string codigo = "A") =>
        _base.Articulos.ActualizarAsync(id, new EditarArticuloDto(codigo, "Nueva", 10, stock, stockAnterior, []));

    private async Task<(int, string)> LeerAsync(int id)
    {
        var articulo = await _base.Db.Articulos.AsNoTracking().SingleAsync(a => a.Id == id);
        return (articulo.Stock, articulo.Descripcion);
    }
}
