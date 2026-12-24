using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using MLG.Business;

namespace MLG.Api;

/// <summary>Emite el JWT que identifica a quien inició sesión y su rol.</summary>
public class TokenService(string clave)
{
    public const string ClaimRol = "role";

    private static readonly TimeSpan Duracion = TimeSpan.FromHours(2);

    public SymmetricSecurityKey Llave { get; } = new(Encoding.UTF8.GetBytes(clave));

    public SesionDto CrearSesion(UsuarioSesionDto usuario)
    {
        var expira = DateTime.UtcNow.Add(Duracion);
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity([
                new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
                new Claim(ClaimRol, usuario.Rol)
            ]),
            Expires = expira,
            SigningCredentials = new SigningCredentials(Llave, SecurityAlgorithms.HmacSha256)
        });
        return new SesionDto(token, expira, usuario.Nombre, usuario.Rol);
    }
}

public record SesionDto(string Token, DateTime Expira, string Nombre, string Rol);

public static class ClaimsPrincipalExtensions
{
    /// <summary>Id del cliente con sesión; usar solo en acciones con el rol cliente.</summary>
    public static int ClienteId(this ClaimsPrincipal usuario) =>
        int.Parse(usuario.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
}
