using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using MLG.Business;

namespace MLG.Api;

/// <summary>Convierte una regla de negocio incumplida o un duplicado en un 409 con su mensaje en "detail".</summary>
public class ReglaNegocioFilter : IExceptionFilter
{
    // Errores de SQL Server por valor repetido.
    private const int IndiceUnico = 2601;
    private const int LlaveUnica = 2627;

    public void OnException(ExceptionContext context)
    {
        var mensaje = context.Exception switch
        {
            ReglaNegocioException ex => ex.Message,
            // Los servicios ya validan duplicados; aquí llegan los que se guardan al mismo tiempo.
            DbUpdateException { InnerException: SqlException { Number: IndiceUnico or LlaveUnica } } =>
                "Alguien guardó los mismos datos al mismo tiempo. Recarga la página y revisa.",
            _ => null
        };
        if (mensaje is null) return;

        context.Result = new ConflictObjectResult(new ProblemDetails
        {
            Status = StatusCodes.Status409Conflict,
            Title = "No se pudo completar la operación",
            Detail = mensaje
        });
        context.ExceptionHandled = true;
    }
}
