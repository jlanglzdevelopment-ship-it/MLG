using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MLG.Data;
using MLG.Entities;

namespace MLG.Business;

public class AuthService(MlgDbContext db, IPasswordHasher<Cliente> hasher, ClienteService clientes)
{
    /// <returns>El cliente, o null si el correo o la contraseña no son correctos.</returns>
    public async Task<ClienteDto?> ValidarLoginAsync(LoginDto datos)
    {
        var correo = ClienteService.NormalizarCorreo(datos.Correo);
        var cliente = await db.Clientes.FirstOrDefaultAsync(c => c.Correo == correo);
        if (cliente is null || !ContrasenaCorrecta(cliente, datos.Contrasena)) return null;

        return new ClienteDto(cliente.Id, cliente.Nombre, cliente.Apellidos, cliente.Direccion, cliente.Correo);
    }

    /// <returns>false si el cliente no existe.</returns>
    public async Task<bool> CambiarAccesoAsync(int clienteId, CambiarAccesoDto datos)
    {
        var cliente = await db.Clientes.FindAsync(clienteId);
        if (cliente is null) return false;
        if (!ContrasenaCorrecta(cliente, datos.ContrasenaActual))
            throw new ReglaNegocioException("La contraseña actual no es correcta.");

        var correo = ClienteService.NormalizarCorreo(datos.Correo);
        await clientes.ValidarCorreoLibreAsync(correo, clienteId);

        cliente.Correo = correo;
        if (datos.ContrasenaNueva is not null)
            cliente.PasswordHash = hasher.HashPassword(cliente, datos.ContrasenaNueva);
        await db.SaveChangesAsync();
        return true;
    }

    private bool ContrasenaCorrecta(Cliente cliente, string contrasena) =>
        hasher.VerifyHashedPassword(cliente, cliente.PasswordHash, contrasena) != PasswordVerificationResult.Failed;
}
