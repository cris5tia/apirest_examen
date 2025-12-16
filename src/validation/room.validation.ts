import { z } from "zod";

/* validar datos para crear una sala */
export const createRoomSchema = z.object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    capacity: z.number().positive("La capacidad debe ser mayor a 0"),
});

/* validar datos para actualizar una sala  */
export const updateRoomSchema = z.object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").optional(),
    capacity: z.number().positive("La capacidad debe ser mayor a 0").optional(),
});


export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;