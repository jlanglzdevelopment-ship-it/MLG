namespace MLG.Entities;

/// <summary>Administrador del sitio. Va aparte de los clientes, que son quienes compran.</summary>
public class Usuario
{
    public int Id { get; set; }
    public string Correo { get; set; } = "";
    public string PasswordHash { get; set; } = "";
}
