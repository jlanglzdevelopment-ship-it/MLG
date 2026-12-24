namespace MLG.Business;

/// <summary>Guarda las imágenes en una carpeta local; la base solo conserva la ruta.</summary>
public class ImagenService(string carpeta)
{
    private const string RutaPublica = "/imagenes/";
    private const long TamanoMaximo = 5 * 1024 * 1024;
    private static readonly string[] Extensiones = [".jpg", ".jpeg", ".png", ".webp"];

    /// <returns>Ruta pública de la imagen guardada.</returns>
    public async Task<string> GuardarAsync(Stream contenido, string nombreOriginal)
    {
        var extension = Path.GetExtension(nombreOriginal).ToLowerInvariant();
        if (!Extensiones.Contains(extension))
            throw new ReglaNegocioException("La imagen debe ser JPG, PNG o WEBP.");
        if (contenido.Length is 0 or > TamanoMaximo)
            throw new ReglaNegocioException("La imagen no puede estar vacía ni pesar más de 5 MB.");

        // Nombre propio: evita choques y no confía en el nombre que envía el usuario.
        var nombre = $"{Guid.NewGuid()}{extension}";
        Directory.CreateDirectory(carpeta);
        await using var archivo = File.Create(Path.Combine(carpeta, nombre));
        await contenido.CopyToAsync(archivo);
        return RutaPublica + nombre;
    }

    public void Eliminar(string? ruta)
    {
        if (ruta is not null) File.Delete(Path.Combine(carpeta, Path.GetFileName(ruta)));
    }
}
