import { pool } from "../config/db.config";
import { Booking } from "../models/booking";
import { CreateBookingInput } from "../validation/booking.validation";
import { userService } from "./user.service";
import { roomService } from "./room.service";

/* Logica de las reservas */
class BookingService {
    
    async getAll(): Promise<Booking[]> {
        const connection = await pool.getConnection();
        /* Listar todas las reservas */
        const [bookings] = await connection.query("SELECT * FROM bookings");
        connection.release();
        return bookings as Booking[];
    }

    async getById(id: number): Promise<Booking | undefined> {
        const connection = await pool.getConnection();
        const [bookings] = await connection.query(
            /* Consultar una reserva por su ID */
            "SELECT * FROM bookings WHERE id = ?",
            [id]
        );
        connection.release();
        return (bookings as Booking[])[0];
    }

    async getByRoomId(roomId: number): Promise<Booking[]> {
        const connection = await pool.getConnection();
        const [bookings] = await connection.query(
            /* Listar las reservas de una sala en específico */
            "SELECT * FROM bookings WHERE room_id = ?",
            [roomId]
        );
        connection.release();
        return bookings as Booking[];
    }

    /* Crear una reserva cumpliendo con los requisitos */
    async create(data: CreateBookingInput): Promise<Booking> {
        const connection = await pool.getConnection();

        const dateFormatted = data.date;

        try {
            const user = await userService.getById(data.userId);
            if (!user) {
                throw new Error("El usuario no existe");
            }

            const room = await roomService.getById(data.roomId);
            if (!room) {
                throw new Error("La sala no existe");
            }

            if (data.endTime <= data.startTime) {
                throw new Error("La hora de fin debe ser mayor a la hora de inicio");
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const bookingDate = new Date(dateFormatted);
            
            if (bookingDate < today) {
                throw new Error("No se pueden crear reservas en fechas pasadas");
            }

            const [overlapping] = await connection.query(
                `SELECT id FROM bookings 
                WHERE room_id = ? 
                AND date = ? 
                AND (
                    (start_time < ? AND end_time > ?) OR
                    (start_time < ? AND end_time > ?) OR
                    (start_time >= ? AND end_time <= ?)
                )`,
                [
                    data.roomId,
                    dateFormatted,
                    data.endTime, data.startTime,
                    data.startTime, data.endTime,
                    data.startTime, data.endTime
                ]
            );

            if ((overlapping as any[]).length > 0) {
                throw new Error("La sala ya tiene una reserva en ese horario");
            }

            const [userBookings] = await connection.query(
                "SELECT COUNT(*) as count FROM bookings WHERE user_id = ? AND date = ?",
                [data.userId, dateFormatted]
            );

            const count = (userBookings as any[])[0].count;
            if (count >= 2) {
                throw new Error("El usuario ya tiene 2 reservas para ese día");
            }

            const [result] = await connection.query(
                "INSERT INTO bookings(user_id, room_id, date, start_time, end_time) VALUES (?, ?, ?, ?, ?)",
                [data.userId, data.roomId, dateFormatted, data.startTime, data.endTime]
            );

            connection.release();

            const insertId = (result as any).insertId;
            return {
                id: insertId,
                user_id: data.userId,
                room_id: data.roomId,
                date: dateFormatted,
                start_time: data.startTime,
                end_time: data.endTime,
            };
        } catch (error) {
            connection.release();
            throw error;
        }
    }

    /* Eliminar una reserva por ID */
    async delete(id: number): Promise<boolean> {
        const connection = await pool.getConnection();

       /* validar si la reserva existe */
        const booking = await this.getById(id);
        if (!booking) {
            connection.release();
            return false;
        }

        await connection.query("DELETE FROM bookings WHERE id = ?", [id]);
        connection.release();
        return true;
    }
}


export const bookingService = new BookingService();