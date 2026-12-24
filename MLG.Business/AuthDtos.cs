using System.ComponentModel.DataAnnotations;

namespace MLG.Business;

public record LoginDto([Required] string Correo, [Required] string Contrasena);

public static class Roles
{
    public const string Admin = "admin";
    public const string Cliente = "cliente";
}

/// <summary>Quién inició sesión. El id es de Usuarios o de Clientes, según el rol.</summary>
public record UsuarioSesionDto(int Id, string Nombre, string Rol);

/// <summary>Cambio de correo o contraseña. Si no se envía contraseña nueva, se conserva la actual.</summary>
public record CambiarAccesoDto(
    [Required] string ContrasenaActual,
    [Required, EmailAddress, MaxLength(256)] string Correo,
    [MinLength(8), MaxLength(100)] string? ContrasenaNueva = null);
