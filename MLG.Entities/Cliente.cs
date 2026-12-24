namespace MLG.Entities;

public class Cliente
{
    public int Id { get; set; }
    public string Nombre { get; set; } = "";
    public string Apellidos { get; set; } = "";
    public string Direccion { get; set; } = "";
    public string Correo { get; set; } = "";
    public string PasswordHash { get; set; } = "";

    public List<ClienteArticulo> Compras { get; set; } = [];
}
