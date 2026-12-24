using Microsoft.EntityFrameworkCore;
using MLG.Business;
using MLG.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<MlgDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("MLG")));
builder.Services.AddScoped<TiendaService>();

builder.Services.AddControllers();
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

app.UseAuthorization();

app.MapControllers();

app.Run();
