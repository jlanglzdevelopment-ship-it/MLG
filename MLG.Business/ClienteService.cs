using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MLG.Data;
using MLG.Entities;

namespace MLG.Business;

public class ClienteService(MlgDbContext db, IPasswordHasher<Cliente> hasher)
{
    public Task<List<ClienteDto>> ListarAsync() =>
        db.Clientes
            .OrderBy(c => c.Apellidos).ThenBy(c => c.Nombre)
            .Select(c => new ClienteDto(c.Id, c.Nombre, c.Apellidos, c.Direccion, c.Correo))
            .ToListAsync();

    public Task<ClienteDto?> ObtenerAsync(int id) =>
        db.Clientes
            .Where(c => c.Id == id)
            .Select(c => new ClienteDto(c.Id, c.Nombre, c.Apellidos, c.Direccion, c.Correo))
            .FirstOrDefaultAsync();

    /// <returns>Compras del cliente, de la más reciente a la más antigua, o null si no existe.</returns>
    public async Task<List<CompraDto>?> ListarComprasAsync(int id)
    {
        if (!await db.Clientes.AnyAsync(c => c.Id == id)) return null;

        return await db.ClienteArticulo
            .Where(x => x.ClienteId == id)
            .OrderByDescending(x => x.Fecha)
            .Select(x => new CompraDto(
                x.Id, x.ArticuloId, x.Articulo.Codigo, x.Articulo.Descripcion,
                x.Cantidad, x.PrecioUnitario, x.Fecha))
            .ToListAsync();
    }

    public async Task<ClienteDto> CrearAsync(CrearClienteDto datos)
    {
        var correo = NormalizarCorreo(datos.Correo);
        await ValidarCorreoLibreAsync(correo, id: 0);

        var cliente = new Cliente
        {
            Nombre = datos.Nombre,
            Apellidos = datos.Apellidos,
            Direccion = datos.Direccion,
            Correo = correo
        };
        cliente.PasswordHash = hasher.HashPassword(cliente, datos.Contrasena);
        db.Clientes.Add(cliente);
        await db.SaveChangesAsync();
        return new ClienteDto(cliente.Id, cliente.Nombre, cliente.Apellidos, cliente.Direccion, cliente.Correo);
    }

    /// <returns>false si el cliente no existe.</returns>
    public async Task<bool> ActualizarAsync(int id, EditarClienteDto datos)
    {
        var cliente = await db.Clientes.FindAsync(id);
        if (cliente is null) return false;

        cliente.Nombre = datos.Nombre;
        cliente.Apellidos = datos.Apellidos;
        cliente.Direccion = datos.Direccion;
        await db.SaveChangesAsync();
        return true;
    }

    /// <returns>false si el cliente no existe.</returns>
    public async Task<bool> EliminarAsync(int id)
    {
        var cliente = await db.Clientes.FindAsync(id);
        if (cliente is null) return false;
        if (await db.ClienteArticulo.AnyAsync(x => x.ClienteId == id))
            throw new ReglaNegocioException("No se puede eliminar un cliente que ya tiene compras.");

        db.Clientes.Remove(cliente);
        await db.SaveChangesAsync();
        return true;
    }

    internal static string NormalizarCorreo(string correo) => correo.Trim().ToLowerInvariant();

    internal async Task ValidarCorreoLibreAsync(string correo, int id)
    {
        if (await db.Clientes.AnyAsync(c => c.Correo == correo && c.Id != id))
            throw new ReglaNegocioException("Ya existe un cliente con ese correo.");
        if (await db.Usuarios.AnyAsync(u => u.Correo == correo))
            throw new ReglaNegocioException("Ese correo está reservado.");
    }
}
