using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using MLG.Entities;

namespace MLG.Data;

public class MlgDbContext(DbContextOptions<MlgDbContext> options) : DbContext(options)
{
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Tienda> Tiendas => Set<Tienda>();
    public DbSet<Articulo> Articulos => Set<Articulo>();
    public DbSet<ArticuloTienda> ArticuloTienda => Set<ArticuloTienda>();
    public DbSet<ClienteArticulo> ClienteArticulo => Set<ClienteArticulo>();

    // SQL Server no guarda la zona horaria; al leer se marca como UTC para que la API la envíe con "Z".
    protected override void ConfigureConventions(ModelConfigurationBuilder configurationBuilder) =>
        configurationBuilder.Properties<DateTime>().HaveConversion<FechaUtcConverter>();

    private class FechaUtcConverter() : ValueConverter<DateTime, DateTime>(
        fecha => fecha,
        fecha => DateTime.SpecifyKind(fecha, DateTimeKind.Utc));

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Cliente>(e =>
        {
            e.Property(c => c.Nombre).HasMaxLength(100);
            e.Property(c => c.Apellidos).HasMaxLength(100);
            e.Property(c => c.Direccion).HasMaxLength(250);
            e.Property(c => c.Correo).HasMaxLength(256);
            e.Property(c => c.PasswordHash).HasMaxLength(256);
            e.HasIndex(c => c.Correo).IsUnique();
        });

        modelBuilder.Entity<Usuario>(e =>
        {
            e.Property(u => u.Correo).HasMaxLength(256);
            e.Property(u => u.PasswordHash).HasMaxLength(256);
            e.HasIndex(u => u.Correo).IsUnique();
        });

        modelBuilder.Entity<Tienda>(e =>
        {
            e.Property(t => t.Sucursal).HasMaxLength(100);
            e.Property(t => t.Direccion).HasMaxLength(250);
        });

        modelBuilder.Entity<Articulo>(e =>
        {
            e.Property(a => a.Codigo).HasMaxLength(50);
            e.Property(a => a.Descripcion).HasMaxLength(250);
            e.Property(a => a.Precio).HasPrecision(18, 2);
            e.Property(a => a.Imagen).HasMaxLength(500);
            e.HasIndex(a => a.Codigo).IsUnique();
            e.ToTable(t => t.HasCheckConstraint("CK_Articulos_Stock", "[Stock] >= 0"));
        });

        modelBuilder.Entity<ArticuloTienda>().HasKey(x => new { x.ArticuloId, x.TiendaId });

        // Restrict: borrar un cliente o un artículo no debe borrar sus compras.
        modelBuilder.Entity<ClienteArticulo>(e =>
        {
            e.Property(x => x.PrecioUnitario).HasPrecision(18, 2);
            e.HasOne(x => x.Cliente).WithMany(c => c.Compras).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Articulo).WithMany(a => a.Compras).OnDelete(DeleteBehavior.Restrict);
            e.ToTable(t => t.HasCheckConstraint("CK_ClienteArticulo_Cantidad", "[Cantidad] > 0"));
        });
    }
}
