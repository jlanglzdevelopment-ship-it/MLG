using System.ComponentModel.DataAnnotations;

namespace MLG.Business;

public record LoginDto([Required] string Correo, [Required] string Contrasena);

/// <summary>Cambio de correo o contraseña. Si no se envía contraseña nueva, se conserva la actual.</summary>
public record CambiarAccesoDto(
    [Required] string ContrasenaActual,
    [Required, EmailAddress, MaxLength(256)] string Correo,
    [MinLength(8), MaxLength(100)] string? ContrasenaNueva = null);
