import { Request, Response, NextFunction } from "express";

/* Middleware global para manejo de errores */
export const errorMiddleware = (
    error: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    console.error("Error capturado:", error);

    // Usar el código de estado del error o 500 por defecto
    const statusCode = error.statusCode || 500;
    const message = error.message || "Error interno del servidor";

    return res.status(statusCode).json({
        error: true,
        message,
        // Incluir stack trace solo en desarrollo
        ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
    });
};