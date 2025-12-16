import { z } from "zod";

/* validar datos para crear un usuario */
export const createUserSchema = z.object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    email: z.string().email("Formato de email inválido"),
});

/* validar datos para actualizar un usuario */
export const updateUserSchema = z.object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").optional(),
    email: z.string().email("Formato de email inválido").optional(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;