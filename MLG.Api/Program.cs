using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using MLG.Api;
using MLG.Business;
using MLG.Data;
using MLG.Entities;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<MlgDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("MLG")));
builder.Services.AddScoped<TiendaService>();
builder.Services.AddScoped<ArticuloService>();
builder.Services.AddScoped<ClienteService>();
builder.Services.AddSingleton<IPasswordHasher<Cliente>, PasswordHasher<Cliente>>();
builder.Services.AddSingleton(new ImagenService(
    Path.Combine(builder.Environment.ContentRootPath, "wwwroot", "imagenes")));

builder.Services.AddControllers(options => options.Filters.Add<ReglaNegocioFilter>());
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Crea la base si no existe y aplica las migraciones pendientes.
using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<MlgDbContext>().Database.Migrate();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseStaticFiles();

app.UseAuthorization();

app.MapControllers();

app.Run();
