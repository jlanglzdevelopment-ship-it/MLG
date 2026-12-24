using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using MLG.Business;

namespace MLG.Api;

/// <summary>Emite el JWT que identifica al cliente.</summary>
public class TokenService(string clave)
{
    private static readonly TimeSpan Duracion = TimeSpan.FromHours(2);

    public SymmetricSecurityKey Llave { get; } = new(Encoding.UTF8.GetBytes(clave));

    public SesionDto CrearSesion(ClienteDto cliente)
    {
        var expira = DateTime.UtcNow.Add(Duracion);
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity([new Claim(JwtRegisteredClaimNames.Sub, cliente.Id.ToString())]),
            Expires = expira,
            SigningCredentials = new SigningCredentials(Llave, SecurityAlgorithms.HmacSha256)
        });
        return new SesionDto(token, expira, cliente);
    }
}

public record SesionDto(string Token, DateTime Expira, ClienteDto Cliente);

public static class ClaimsPrincipalExtensions
{
    /// <summary>Id del cliente con sesión; usar solo en acciones con [Authorize].</summary>
    public static int ClienteId(this ClaimsPrincipal usuario) =>
        int.Parse(usuario.FindFirstValue(JwtRegisteredClaimNames.Sub)!);
}
