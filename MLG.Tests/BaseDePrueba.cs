using Microsoft.AspNetCore.Identity;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using MLG.Business;
using MLG.Data;
using MLG.Entities;

namespace MLG.Tests;

/// <summary>Base SQLite en memoria, nueva para cada prueba; no necesita SQL Server.</summary>
public sealed class BaseDePrueba : IDisposable
{
    private readonly SqliteConnection _conexion = new("DataSource=:memory:");

    public MlgDbContext Db { get; }
    public ClienteService Clientes { get; }
    public AuthService Auth { get; }
    public CompraService Compras { get; }
    public ArticuloService Articulos { get; }

    public BaseDePrueba()
    {
        _conexion.Open();
        Db = new MlgDbContext(new DbContextOptionsBuilder<MlgDbContext>().UseSqlite(_conexion).Options);
        Db.Database.EnsureCreated();

        var hasher = new PasswordHasher<Cliente>();
        Clientes = new ClienteService(Db, hasher);
        Auth = new AuthService(Db, hasher, new PasswordHasher<Usuario>(), Clientes);
        Compras = new CompraService(Db);
        Articulos = new ArticuloService(Db, new ImagenService(Path.GetTempPath()));
    }

    public Task<ClienteDto> CrearClienteAsync(string correo = "ana@test.com", string contrasena = "contrasena-1") =>
        Clientes.CrearAsync(new CrearClienteDto("Ana", "Pérez", "Calle 1", correo, contrasena));

    public async Task<int> CrearArticuloAsync(string codigo, int stock, bool enTienda = true)
    {
        var articulo = new Articulo { Codigo = codigo, Descripcion = $"Artículo {codigo}", Precio = 10, Stock = stock };
        if (enTienda)
            articulo.Tiendas.Add(new ArticuloTienda { Tienda = new Tienda { Sucursal = "Centro", Direccion = "Calle 2" } });
        Db.Articulos.Add(articulo);
        await Db.SaveChangesAsync();
        return articulo.Id;
    }

    public void Dispose()
    {
        Db.Dispose();
        _conexion.Dispose();
    }
}
