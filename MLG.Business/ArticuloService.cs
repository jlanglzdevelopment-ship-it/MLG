using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using MLG.Data;
using MLG.Entities;

namespace MLG.Business;

public class ArticuloService(MlgDbContext db, ImagenService imagenes)
{
    private static readonly Expression<Func<Articulo, ArticuloDto>> ADto = a => new ArticuloDto(
        a.Id, a.Codigo, a.Descripcion, a.Precio, a.Imagen, a.Stock,
        a.Tiendas
            .OrderBy(x => x.Tienda.Sucursal)
            .Select(x => new ArticuloTiendaDto(x.TiendaId, x.Tienda.Sucursal, x.Fecha))
            .ToList());

    public Task<List<ArticuloDto>> ListarAsync() =>
        db.Articulos.OrderBy(a => a.Descripcion).Select(ADto).ToListAsync();

    public Task<ArticuloDto?> ObtenerAsync(int id) =>
        db.Articulos.Where(a => a.Id == id).Select(ADto).FirstOrDefaultAsync();

    public async Task<ArticuloDto> CrearAsync(GuardarArticuloDto datos)
    {
        var articulo = new Articulo { Stock = datos.Stock };
        await AplicarAsync(articulo, datos.Codigo, datos.Descripcion, datos.Precio, datos.TiendaIds);
        db.Articulos.Add(articulo);
        await db.SaveChangesAsync();
        return (await ObtenerAsync(articulo.Id))!;
    }

    /// <returns>false si el artículo no existe.</returns>
    public async Task<bool> ActualizarAsync(int id, EditarArticuloDto datos)
    {
        // Si algo falla antes del Commit, tampoco cambia el stock.
        await using var transaccion = await db.Database.BeginTransactionAsync();
        var articulo = await db.Articulos.Include(a => a.Tiendas).FirstOrDefaultAsync(a => a.Id == id);
        if (articulo is null) return false;

        if (datos.Stock != datos.StockAnterior) await CambiarStockAsync(id, datos);
        await AplicarAsync(articulo, datos.Codigo, datos.Descripcion, datos.Precio, datos.TiendaIds);
        await db.SaveChangesAsync();
        await transaccion.CommitAsync();
        return true;
    }

    /// <returns>false si el artículo no existe.</returns>
    public async Task<bool> EliminarAsync(int id)
    {
        var articulo = await db.Articulos.FindAsync(id);
        if (articulo is null) return false;
        if (await db.ClienteArticulo.AnyAsync(x => x.ArticuloId == id))
            throw new ReglaNegocioException("No se puede eliminar un artículo que ya tiene compras.");

        db.Articulos.Remove(articulo);
        await db.SaveChangesAsync();
        imagenes.Eliminar(articulo.Imagen);
        return true;
    }

    /// <summary>Guarda la imagen del artículo y borra la anterior.</summary>
    /// <returns>Ruta de la imagen, o null si el artículo no existe.</returns>
    public async Task<string?> CambiarImagenAsync(int id, Stream contenido, string nombreOriginal)
    {
        var articulo = await db.Articulos.FindAsync(id);
        if (articulo is null) return null;

        var anterior = articulo.Imagen;
        articulo.Imagen = await imagenes.GuardarAsync(contenido, nombreOriginal);
        await db.SaveChangesAsync();
        imagenes.Eliminar(anterior);
        return articulo.Imagen;
    }

    /// <summary>Compara y cambia el stock en un solo UPDATE, para no borrar el descuento de una compra simultánea.</summary>
    private async Task CambiarStockAsync(int id, EditarArticuloDto datos)
    {
        var cambiados = await db.Articulos
            .Where(a => a.Id == id && a.Stock == datos.StockAnterior)
            .ExecuteUpdateAsync(s => s.SetProperty(a => a.Stock, datos.Stock));
        if (cambiados > 0) return;

        var actual = await db.Articulos.Where(a => a.Id == id).Select(a => a.Stock).FirstOrDefaultAsync();
        throw new ReglaNegocioException(
            $"El stock cambió mientras editabas: ahora hay {actual}. Cancela y vuelve a abrir el artículo.");
    }

    private async Task AplicarAsync(
        Articulo articulo, string codigo, string descripcion, decimal precio, List<int> tiendas)
    {
        if (await db.Articulos.AnyAsync(a => a.Codigo == codigo && a.Id != articulo.Id))
            throw new ReglaNegocioException($"Ya existe un artículo con el código {codigo}.");

        var tiendaIds = tiendas.Distinct().ToList();
        if (await db.Tiendas.CountAsync(t => tiendaIds.Contains(t.Id)) != tiendaIds.Count)
            throw new ReglaNegocioException("Alguna de las tiendas seleccionadas no existe.");

        articulo.Codigo = codigo;
        articulo.Descripcion = descripcion;
        articulo.Precio = precio;

        // Las tiendas que siguen asignadas conservan su fecha original.
        articulo.Tiendas.RemoveAll(x => !tiendaIds.Contains(x.TiendaId));
        var nuevas = tiendaIds.Except(articulo.Tiendas.Select(x => x.TiendaId)).ToList();
        articulo.Tiendas.AddRange(nuevas.Select(id => new ArticuloTienda { TiendaId = id, Fecha = DateTime.UtcNow }));
    }
}
