using MLG.Business;

namespace MLG.Tests;

public class AuthServiceTests : IDisposable
{
    private readonly BaseDePrueba _base = new();

    public void Dispose() => _base.Dispose();

    [Fact]
    public async Task Login_con_datos_correctos_devuelve_al_cliente()
    {
        var cliente = await _base.CrearClienteAsync();

        // El correo no distingue mayúsculas.
        var resultado = await _base.Auth.ValidarLoginAsync(new LoginDto("ANA@test.com", "contrasena-1"));

        Assert.Equal(new UsuarioSesionDto(cliente.Id, "Ana", Roles.Cliente), resultado);
    }

    [Theory]
    [InlineData("ana@test.com", "otra-contrasena")]
    [InlineData("ana@test.com", "CONTRASENA-1")]
    [InlineData("nadie@test.com", "contrasena-1")]
    public async Task Login_con_datos_incorrectos_devuelve_null(string correo, string contrasena)
    {
        await _base.CrearClienteAsync();

        Assert.Null(await _base.Auth.ValidarLoginAsync(new LoginDto(correo, contrasena)));
    }

    [Fact]
    public async Task El_administrador_entra_con_su_rol()
    {
        await _base.Auth.CrearAdminAsync();

        var resultado = await _base.Auth.ValidarLoginAsync(new LoginDto("admin@mlg.com", "admin"));

        Assert.Equal(Roles.Admin, resultado?.Rol);
        Assert.Null(await _base.Auth.ValidarLoginAsync(new LoginDto("admin@mlg.com", "otra")));
    }

    [Fact]
    public async Task El_administrador_se_crea_una_sola_vez()
    {
        await _base.Auth.CrearAdminAsync();
        await _base.Auth.CrearAdminAsync();

        Assert.Single(_base.Db.Usuarios);
    }

    [Fact]
    public async Task Un_cliente_no_puede_usar_el_correo_del_administrador()
    {
        await _base.Auth.CrearAdminAsync();
        var cliente = await _base.CrearClienteAsync();

        await Assert.ThrowsAsync<ReglaNegocioException>(() => _base.CrearClienteAsync("Admin@mlg.com"));
        await Assert.ThrowsAsync<ReglaNegocioException>(() => _base.Auth.CambiarAccesoAsync(cliente.Id,
            new CambiarAccesoDto("contrasena-1", "admin@mlg.com")));
    }

    [Fact]
    public async Task La_contrasena_no_se_guarda_en_texto_plano()
    {
        await _base.CrearClienteAsync();

        Assert.DoesNotContain("contrasena-1", _base.Db.Clientes.Single().PasswordHash);
    }

    [Fact]
    public async Task No_se_puede_registrar_un_correo_repetido()
    {
        await _base.CrearClienteAsync("ana@test.com");

        await Assert.ThrowsAsync<ReglaNegocioException>(() => _base.CrearClienteAsync("Ana@Test.com"));
    }

    [Fact]
    public async Task Cambiar_la_contrasena_invalida_la_anterior()
    {
        var cliente = await _base.CrearClienteAsync();

        await _base.Auth.CambiarAccesoAsync(cliente.Id,
            new CambiarAccesoDto("contrasena-1", "ana@test.com", "contrasena-2"));

        Assert.Null(await _base.Auth.ValidarLoginAsync(new LoginDto("ana@test.com", "contrasena-1")));
        Assert.NotNull(await _base.Auth.ValidarLoginAsync(new LoginDto("ana@test.com", "contrasena-2")));
    }

    [Fact]
    public async Task Cambiar_el_acceso_exige_la_contrasena_actual()
    {
        var cliente = await _base.CrearClienteAsync();

        await Assert.ThrowsAsync<ReglaNegocioException>(() => _base.Auth.CambiarAccesoAsync(cliente.Id,
            new CambiarAccesoDto("equivocada", "nuevo@test.com", "contrasena-2")));

        Assert.NotNull(await _base.Auth.ValidarLoginAsync(new LoginDto("ana@test.com", "contrasena-1")));
    }
}
