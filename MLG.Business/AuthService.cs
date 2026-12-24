using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MLG.Data;
using MLG.Entities;

namespace MLG.Business;

public class AuthService(
    MlgDbContext db,
    IPasswordHasher<Cliente> hasher,
    IPasswordHasher<Usuario> hasherAdmin,
    ClienteService clientes)
{
    private const string CorreoAdmin = "admin@mlg.com";
    private const string ContrasenaAdmin = "admin";

    /// <summary>Crea el único administrador si aún no existe.</summary>
    public async Task CrearAdminAsync()
    {
        if (await db.Usuarios.AnyAsync(u => u.Correo == CorreoAdmin)) return;

        var admin = new Usuario { Correo = CorreoAdmin };
        admin.PasswordHash = hasherAdmin.HashPassword(admin, ContrasenaAdmin);
        db.Usuarios.Add(admin);
        await db.SaveChangesAsync();
    }

    /// <returns>El administrador o el cliente, o null si el correo o la contraseña no son correctos.</returns>
    public async Task<UsuarioSesionDto?> ValidarLoginAsync(LoginDto datos)
    {
        var correo = ClienteService.NormalizarCorreo(datos.Correo);
        if (await db.Usuarios.FirstOrDefaultAsync(u => u.Correo == correo) is { } admin)
            return hasherAdmin.VerifyHashedPassword(admin, admin.PasswordHash, datos.Contrasena)
                != PasswordVerificationResult.Failed
                    ? new UsuarioSesionDto(admin.Id, "Administrador", Roles.Admin)
                    : null;

        var cliente = await db.Clientes.FirstOrDefaultAsync(c => c.Correo == correo);
        if (cliente is null || !ContrasenaCorrecta(cliente, datos.Contrasena)) return null;

        return new UsuarioSesionDto(cliente.Id, cliente.Nombre, Roles.Cliente);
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
