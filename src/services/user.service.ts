import { pool } from "../config/db.config";
import { User } from "../models/user";
import { CreateUserInput, UpdateUserInput } from "../validation/user.validation";

/* Logica de los usuarios */
class UserService {
    
    async getAll(): Promise<User[]> {
        const connection = await pool.getConnection();
        /* Obtener todos los usuarios */
        const [users] = await connection.query("SELECT * FROM users");
        connection.release();
        return users as User[];
    }

    async getById(id: number): Promise<User | undefined> {
        const connection = await pool.getConnection();
        const [users] = await connection.query(
            /* Buscar un usuario por su ID */
            "SELECT * FROM users WHERE id = ?",
            [id]
        );
        connection.release();
        return (users as User[])[0];
    }

    /* // Crear un nuevo usuario */
    async create(data: CreateUserInput): Promise<User> {
        const connection = await pool.getConnection();
        
        
        const [existing] = await connection.query(
            /* Verificar si el email ya existe */
            "SELECT id FROM users WHERE email = ?",
            [data.email]
        );

        if ((existing as any[]).length > 0) {
            connection.release();
            throw new Error("El email ya está registrado");
        }

        const [result] = await connection.query(
            "INSERT INTO users(name, email) VALUES (?, ?)",
            [data.name, data.email]
        );
        
        connection.release();
        
        const insertId = (result as any).insertId;
        return { id: insertId, ...data };
    }

    /* Actualizar*/
    async update(id: number, data: UpdateUserInput): Promise<User | undefined> {
        const connection = await pool.getConnection();
        
        /* Verificar si el usuario existe */
        const user = await this.getById(id);
        if (!user) {
            connection.release();
            return undefined;
        }

        if (data.email) {
            const [existing] = await connection.query(
                "SELECT id FROM users WHERE email = ? AND id != ?",
                [data.email, id]
            );

            if ((existing as any[]).length > 0) {
                connection.release();
                throw new Error("El email ya está registrado");
            }
        }

        
        const updates: string[] = [];
        const values: any[] = [];

        if (data.name) {
            updates.push("name = ?");
            values.push(data.name);
        }
        if (data.email) {
            updates.push("email = ?");
            values.push(data.email);
        }

        
        if (updates.length > 0) {
            values.push(id);
            await connection.query(
                `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
                values
            );
        }

        connection.release();
        return this.getById(id);
    }

    /* Eliminar un usuario por ID */
    async delete(id: number): Promise<boolean> {
        const connection = await pool.getConnection();
        
        const user = await this.getById(id);
        if (!user) {
            connection.release();
            return false;
        }

        await connection.query("DELETE FROM users WHERE id = ?", [id]);
        connection.release();
        return true;
    }
}

export const userService = new UserService();