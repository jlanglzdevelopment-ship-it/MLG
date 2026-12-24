using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using MLG.Business;

namespace MLG.Api;

/// <summary>Convierte una regla de negocio incumplida en un 409 con su mensaje en "detail".</summary>
public class ReglaNegocioFilter : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        if (context.Exception is not ReglaNegocioException ex) return;

        context.Result = new ConflictObjectResult(new ProblemDetails
        {
            Status = StatusCodes.Status409Conflict,
            Title = "No se pudo completar la operación",
            Detail = ex.Message
        });
        context.ExceptionHandled = true;
    }
}
