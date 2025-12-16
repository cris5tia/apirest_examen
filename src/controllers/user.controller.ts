import { Request, Response } from "express";
import { userService } from "../services/user.service";
import { createUserSchema, updateUserSchema } from "../validation/user.validation";
import { ZodError } from "zod";

/* Obtener todos los usuarios */
export const getUsers = async (req: Request, res: Response) => {
    try {
        const users = await userService.getAll();
        return res.json(users);
    } catch (error: any) {
        return res.status(500).json({ message: "Error al obtener usuarios", error: error.message });
    }
};

/* Obtener un usuario por ID */
export const getUserById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const user = await userService.getById(id);

        if (!user) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        return res.json(user);
    } catch (error: any) {
        return res.status(500).json({ message: "Error al obtener usuario", error: error.message });
    }
};

/* Crear un nuevo usuario con validaciones */
export const createUser = async (req: Request, res: Response) => {
    try {
        // Validar datos con Zod (name min 2, email válido)
        const validated = createUserSchema.parse(req.body);
        const user = await userService.create(validated);

        return res.status(201).json({
            message: "Usuario creado correctamente",
            user,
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

/* Actualizar un usuario existente */
export const updateUser = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const validated = updateUserSchema.parse(req.body);

        const updated = await userService.update(id, validated);

        if (!updated) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        return res.json({
            message: "Usuario actualizado correctamente",
            user: updated,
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

/* Eliminar un usuario por ID */
export const deleteUser = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        const deleted = await userService.delete(id);

        if (!deleted) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        return res.json({ message: "Usuario eliminado correctamente" });
    } catch (error: any) {
        return res.status(500).json({ message: "Error al eliminar usuario", error: error.message });
    }
};