using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;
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
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<CompraService>();
builder.Services.AddSingleton<IPasswordHasher<Cliente>, PasswordHasher<Cliente>>();
builder.Services.AddSingleton<IPasswordHasher<Usuario>, PasswordHasher<Usuario>>();
builder.Services.AddSingleton(new ImagenService(
    Path.Combine(builder.Environment.ContentRootPath, "wwwroot", "imagenes")));

var tokens = new TokenService(builder.Configuration["Jwt:Clave"]
    ?? throw new InvalidOperationException("Falta configurar Jwt:Clave (mínimo 32 caracteres)."));
builder.Services.AddSingleton(tokens);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.MapInboundClaims = false;
    options.TokenValidationParameters.RoleClaimType = TokenService.ClaimRol;
    options.TokenValidationParameters.IssuerSigningKey = tokens.Llave;
    // La misma API emite y valida el token: basta con la firma y la vigencia.
    options.TokenValidationParameters.ValidateIssuer = false;
    options.TokenValidationParameters.ValidateAudience = false;
});

builder.Services.AddControllers(options => options.Filters.Add<ReglaNegocioFilter>());
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    // Botón "Authorize" para probar con el token que entrega el login.
    var esquema = new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
    };
    options.AddSecurityDefinition("Bearer", esquema);
    options.AddSecurityRequirement(new OpenApiSecurityRequirement { [esquema] = [] });
});

var app = builder.Build();

// Crea la base si no existe y aplica las migraciones pendientes; después asegura el administrador.
using (var scope = app.Services.CreateScope())
{
    scope.ServiceProvider.GetRequiredService<MlgDbContext>().Database.Migrate();
    await scope.ServiceProvider.GetRequiredService<AuthService>().CrearAdminAsync();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
