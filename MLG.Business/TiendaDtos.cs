using System.ComponentModel.DataAnnotations;

namespace MLG.Business;

public record TiendaDto(int Id, string Sucursal, string Direccion);

/// <summary>Datos para crear o editar una tienda.</summary>
public record GuardarTiendaDto(
    [Required, MaxLength(100)] string Sucursal,
    [Required, MaxLength(250)] string Direccion);
