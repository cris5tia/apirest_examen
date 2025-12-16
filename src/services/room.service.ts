import { pool } from "../config/db.config";
import { Room } from "../models/room";
import { CreateRoomInput, UpdateRoomInput } from "../validation/room.validation";

/* //  Logica de las salas */
class RoomService {
    
    async getAll(): Promise<Room[]> {
        const connection = await pool.getConnection();
        /*Obtener todas las salas */
        const [rooms] = await connection.query("SELECT * FROM rooms");
        connection.release();
        return rooms as Room[];
    }

    async getById(id: number): Promise<Room | undefined> {
        const connection = await pool.getConnection();
        const [rooms] = await connection.query(
            "SELECT * FROM rooms WHERE id = ?",
            [id]
        );
        connection.release();
        return (rooms as Room[])[0];
    }

    /* Crear una nueva sala validando que el nombre sea único */
    async create(data: CreateRoomInput): Promise<Room> {
        const connection = await pool.getConnection();
        
        const [existing] = await connection.query(
            "SELECT id FROM rooms WHERE name = ?",
            [data.name]
        );

        if ((existing as any[]).length > 0) {
            connection.release();
            throw new Error("Ya existe una sala con ese nombre");
        }

        const [result] = await connection.query(
            "INSERT INTO rooms(name, capacity) VALUES (?, ?)",
            [data.name, data.capacity]
        );
        
        connection.release();
        
        const insertId = (result as any).insertId;
        return { id: insertId, ...data };
    }
    /* Actualizar una sala */
    async update(id: number, data: UpdateRoomInput): Promise<Room | undefined> {
        const connection = await pool.getConnection();
        
        /* Verifica si la sala existe */
        const room = await this.getById(id);
        if (!room) {
            connection.release();
            return undefined;
        }

        if (data.name) {
            const [existing] = await connection.query(
                "SELECT id FROM rooms WHERE name = ? AND id != ?",
                [data.name, id]
            );

            if ((existing as any[]).length > 0) {
                connection.release();
                throw new Error("Ya existe una sala con ese nombre");
            }
        }

       
        const updates: string[] = [];
        const values: any[] = [];

        if (data.name) {
            updates.push("name = ?");
            values.push(data.name);
        }
        if (data.capacity) {
            updates.push("capacity = ?");
            values.push(data.capacity);
        }

        if (updates.length > 0) {
            values.push(id);
            await connection.query(
                `UPDATE rooms SET ${updates.join(", ")} WHERE id = ?`,
                values
            );
        }

        connection.release();
        return this.getById(id);
    }

    /* Eliminar una sala por ID */
    async delete(id: number): Promise<boolean> {
        const connection = await pool.getConnection();
        
        /* Verifica si la sala existe */
        const room = await this.getById(id);
        if (!room) {
            connection.release();
            return false;
        }

        await connection.query("DELETE FROM rooms WHERE id = ?", [id]);
        connection.release();
        return true;
    }
}

export const roomService = new RoomService();