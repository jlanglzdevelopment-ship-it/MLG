namespace MLG.Business;

/// <summary>La operación incumple una regla de negocio; el mensaje se muestra al usuario.</summary>
public class ReglaNegocioException(string mensaje) : Exception(mensaje);
