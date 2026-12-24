using System.ComponentModel.DataAnnotations;

namespace MLG.Business;

/// <summary>Cliente tal como lo devuelve la API; nunca incluye el hash de la contraseña.</summary>
public record ClienteDto(int Id, string Nombre, string Apellidos, string Direccion, string Correo);

public record CrearClienteDto(
    [Required, MaxLength(100)] string Nombre,
    [Required, MaxLength(100)] string Apellidos,
    [Required, MaxLength(250)] string Direccion,
    [Required, EmailAddress, MaxLength(256)] string Correo,
    [Required, MinLength(8), MaxLength(100)] string Contrasena);

/// <summary>El correo y la contraseña no se editan aquí: solo los cambia el propio cliente con su sesión.</summary>
public record EditarClienteDto(
    [Required, MaxLength(100)] string Nombre,
    [Required, MaxLength(100)] string Apellidos,
    [Required, MaxLength(250)] string Direccion);

