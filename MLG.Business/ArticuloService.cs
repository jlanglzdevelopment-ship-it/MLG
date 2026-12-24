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
        var articulo = new Articulo();
        await AplicarAsync(articulo, datos);
        db.Articulos.Add(articulo);
        await db.SaveChangesAsync();
        return (await ObtenerAsync(articulo.Id))!;
    }

    /// <returns>false si el artículo no existe.</returns>
    public async Task<bool> ActualizarAsync(int id, GuardarArticuloDto datos)
    {
        var articulo = await db.Articulos.Include(a => a.Tiendas).FirstOrDefaultAsync(a => a.Id == id);
        if (articulo is null) return false;

        await AplicarAsync(articulo, datos);
        await db.SaveChangesAsync();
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

    private async Task AplicarAsync(Articulo articulo, GuardarArticuloDto datos)
    {
        if (await db.Articulos.AnyAsync(a => a.Codigo == datos.Codigo && a.Id != articulo.Id))
            throw new ReglaNegocioException($"Ya existe un artículo con el código {datos.Codigo}.");

        var tiendaIds = datos.TiendaIds.Distinct().ToList();
        if (await db.Tiendas.CountAsync(t => tiendaIds.Contains(t.Id)) != tiendaIds.Count)
            throw new ReglaNegocioException("Alguna de las tiendas seleccionadas no existe.");

        articulo.Codigo = datos.Codigo;
        articulo.Descripcion = datos.Descripcion;
        articulo.Precio = datos.Precio;
        articulo.Stock = datos.Stock;

        // Las tiendas que siguen asignadas conservan su fecha original.
        articulo.Tiendas.RemoveAll(x => !tiendaIds.Contains(x.TiendaId));
        var nuevas = tiendaIds.Except(articulo.Tiendas.Select(x => x.TiendaId)).ToList();
        articulo.Tiendas.AddRange(nuevas.Select(id => new ArticuloTienda { TiendaId = id, Fecha = DateTime.UtcNow }));
    }
}
