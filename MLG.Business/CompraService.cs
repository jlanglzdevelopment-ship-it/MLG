using Microsoft.EntityFrameworkCore;
using MLG.Data;
using MLG.Entities;

namespace MLG.Business;

public class CompraService(MlgDbContext db)
{
    /// <summary>Descuenta el stock y registra la compra. Se compra todo el carrito o nada.</summary>
    /// <returns>false si el cliente no existe.</returns>
    public async Task<bool> ConfirmarAsync(int clienteId, ConfirmarCompraDto datos)
    {
        if (!await db.Clientes.AnyAsync(c => c.Id == clienteId)) return false;

        // Un artículo repetido se suma. El orden fijo evita bloqueos entre compras simultáneas.
        var cantidades = datos.Articulos
            .GroupBy(a => a.ArticuloId)
            .OrderBy(g => g.Key)
            .ToDictionary(g => g.Key, g => g.Sum(a => a.Cantidad));

        // Si algo falla antes del Commit, la transacción se revierte completa.
        await using var transaccion = await db.Database.BeginTransactionAsync();
        var fecha = DateTime.UtcNow;
        var rechazados = new List<int>();

        foreach (var (articuloId, cantidad) in cantidades)
        {
            // Solo se vende lo que ofrece al menos una tienda.
            // Valida y descuenta en un solo UPDATE: dos compras a la vez no pueden vender la misma pieza.
            var descontados = await db.Articulos
                .Where(a => a.Id == articuloId && a.Stock >= cantidad && a.Tiendas.Any())
                .ExecuteUpdateAsync(s => s.SetProperty(a => a.Stock, a => a.Stock - cantidad));

            if (descontados == 0)
            {
                rechazados.Add(articuloId);
                continue;
            }

            // El UPDATE ya bloqueó el artículo: su precio no puede cambiar hasta el Commit.
            var precio = await db.Articulos.Where(a => a.Id == articuloId).Select(a => a.Precio).SingleAsync();
            db.ClienteArticulo.Add(new ClienteArticulo
            {
                ClienteId = clienteId,
                ArticuloId = articuloId,
                Cantidad = cantidad,
                PrecioUnitario = precio,
                Fecha = fecha
            });
        }

        if (rechazados.Count > 0)
        {
            await transaccion.RollbackAsync();
            throw new ReglaNegocioException(await ExplicarRechazoAsync(rechazados));
        }

        await db.SaveChangesAsync();
        await transaccion.CommitAsync();
        return true;
    }

    private async Task<string> ExplicarRechazoAsync(List<int> articuloIds)
    {
        var sinStock = await db.Articulos
            .Where(a => articuloIds.Contains(a.Id) && a.Tiendas.Any())
            .OrderBy(a => a.Descripcion)
            .Select(a => $"{a.Descripcion} (disponibles: {a.Stock})")
            .ToListAsync();

        return sinStock.Count < articuloIds.Count
            ? "Alguno de los artículos del carrito ya no está a la venta."
            : $"No hay stock suficiente de: {string.Join(", ", sinStock)}.";
    }
}
