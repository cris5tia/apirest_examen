import { Request, Response, NextFunction } from "express";

/* Middleware global para registrar todas las peticiones HTTP */
export const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const timestamp = new Date().toISOString();
    const method = req.method;
    const url = req.url;
    
    /* Registrar en consola: fecha, método HTTP y ruta */
    console.log(`[${timestamp}] ${method} ${url}`);
    
    next();
};