using Microsoft.EntityFrameworkCore;
using MLG.Data;
using MLG.Entities;

namespace MLG.Business;

public class TiendaService(MlgDbContext db)
{
    public Task<List<TiendaDto>> ListarAsync() =>
        db.Tiendas
            .OrderBy(t => t.Sucursal)
            .Select(t => new TiendaDto(t.Id, t.Sucursal, t.Direccion))
            .ToListAsync();

    public Task<TiendaDto?> ObtenerAsync(int id) =>
        db.Tiendas
            .Where(t => t.Id == id)
            .Select(t => new TiendaDto(t.Id, t.Sucursal, t.Direccion))
            .FirstOrDefaultAsync();

    public async Task<TiendaDto> CrearAsync(GuardarTiendaDto datos)
    {
        var tienda = new Tienda { Sucursal = datos.Sucursal, Direccion = datos.Direccion };
        db.Tiendas.Add(tienda);
        await db.SaveChangesAsync();
        return new TiendaDto(tienda.Id, tienda.Sucursal, tienda.Direccion);
    }

    /// <returns>false si la tienda no existe.</returns>
    public async Task<bool> ActualizarAsync(int id, GuardarTiendaDto datos)
    {
        var tienda = await db.Tiendas.FindAsync(id);
        if (tienda is null) return false;

        tienda.Sucursal = datos.Sucursal;
        tienda.Direccion = datos.Direccion;
        await db.SaveChangesAsync();
        return true;
    }

    /// <summary>Elimina la tienda y sus asignaciones de artículos; los artículos se conservan.</summary>
    /// <returns>false si la tienda no existe.</returns>
    public async Task<bool> EliminarAsync(int id)
    {
        var tienda = await db.Tiendas.FindAsync(id);
        if (tienda is null) return false;

        db.Tiendas.Remove(tienda);
        await db.SaveChangesAsync();
        return true;
    }
}
