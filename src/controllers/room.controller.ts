import { Request, Response } from "express";
import { roomService } from "../services/room.service";
import { createRoomSchema, updateRoomSchema } from "../validation/room.validation";
import { ZodError } from "zod";

/* Obtener todas las salas */
export const getRooms = async (req: Request, res: Response) => {
    try {
        const rooms = await roomService.getAll();
        return res.json(rooms);
    } catch (error: any) {
        return res.status(500).json({ message: "Error al obtener salas", error: error.message });
    }
};

/* Obtener una sala por ID */
export const getRoomById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const room = await roomService.getById(id);

        if (!room) {
            return res.status(404).json({ message: "Sala no encontrada" });
        }

        return res.json(room);
    } catch (error: any) {
        return res.status(500).json({ message: "Error al obtener sala", error: error.message });
    }
};

/* Crear una nueva sala con validaciones */
export const createRoom = async (req: Request, res: Response) => {
    try {
        /* Validar datos con Zod (name min 2, capacity > 0) */
        const validated = createRoomSchema.parse(req.body);
        const room = await roomService.create(validated);

        return res.status(201).json({
            message: "Sala creada correctamente",
            room,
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

// Actualizar una sala existente
export const updateRoom = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        // Validar datos opcionales con Zod
        const validated = updateRoomSchema.parse(req.body);

        const updated = await roomService.update(id, validated);

        if (!updated) {
            return res.status(404).json({ message: "Sala no encontrada" });
        }

        return res.json({
            message: "Sala actualizada correctamente",
            room: updated,
        });
    } catch (error) {
        // Manejar errores de validación de Zod
        if (error instanceof ZodError) {
            const firstError = error.issues[0];
            return res.status(400).json({ 
                message: firstError.message
            });
        }
        // Manejar error de nombre duplicado
        return res.status(400).json({ message: (error as Error).message });
    }
};

// Eliminar una sala por ID
export const deleteRoom = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const deleted = await roomService.delete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Sala no encontrada" });
        }

        return res.json({ message: "Sala eliminada correctamente" });
    } catch (error: any) {
        return res.status(500).json({ message: "Error al eliminar sala", error: error.message });
    }
};