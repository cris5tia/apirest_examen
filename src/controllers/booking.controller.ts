import { Request, Response } from "express";
import { bookingService } from "../services/booking.service";
import { createBookingSchema } from "../validation/booking.validation";
import { ZodError } from "zod";

/* GET */
export const getBookings = async (req: Request, res: Response) => {
    try {
        const bookings = await bookingService.getAll();
        return res.json(bookings);
    } catch (error: any) {
        return res.status(500).json({ message: "Error al obtener reservas", error: error.message });
    }
};

/* Obtener una reserva por ID */
export const getBookingById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const booking = await bookingService.getById(id);

        if (!booking) {
            return res.status(404).json({ message: "Reserva no encontrada" });
        }

        return res.json(booking);
    } catch (error: any) {
        return res.status(500).json({ message: "Error al obtener reserva", error: error.message });
    }
};

/* Obtener todas las reservas de una sala específica */
export const getBookingsByRoomId = async (req: Request, res: Response) => {
    try {
        const roomId = parseInt(req.params.id);
        const bookings = await bookingService.getByRoomId(roomId);
        return res.json(bookings);
    } catch (error: any) {
        return res.status(500).json({ message: "Error al obtener reservas", error: error.message });
    }
};

/*  Crear una nueva reserva con validaciones */
export const createBooking = async (req: Request, res: Response) => {
    try {
        const validated = createBookingSchema.parse(req.body);
        const booking = await bookingService.create(validated);

        return res.status(201).json({
            message: "Reserva creada correctamente",
            booking,
        });
    } catch (error) {
        if (error instanceof ZodError) {
            const firstError = error.issues[0];
            return res.status(400).json({ 
                message: firstError.message
            });
        }
        return res.status(400).json({ message: (error as Error).message });
    }
};

/* Eliminar una reserva por ID */
export const deleteBooking = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const deleted = await bookingService.delete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Reserva no encontrada" });
        }

        return res.json({ message: "Reserva eliminada correctamente" });
    } catch (error: any) {
        return res.status(500).json({ message: "Error al eliminar reserva", error: error.message });
    }
};