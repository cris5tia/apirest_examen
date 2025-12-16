import dotenv from "dotenv";
dotenv.config();

import express from "express";
import { pool } from "./config/db.config";
import { loggerMiddleware } from "./middlewares/logger.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";

import userRouter from "./routes/user.routes";
import roomRouter from "./routes/room.routes";
import bookingRouter from "./routes/booking.routes";

const app = express();
const PORT = parseInt(process.env.APP_PORT || "3000");

/* Middleware global de logs */
app.use(loggerMiddleware);

/* Middleware para parsear JSON */
app.use(express.json());

/* Routes */
app.use("/users", userRouter);
app.use("/rooms", roomRouter);
app.use("/bookings", bookingRouter);

/* Middleware global para el manejo de errores */
app.use(errorMiddleware);

/* iniciar el servidor */
pool.getConnection()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Servidor iniciado en http://127.0.0.1:${PORT}`);
            console.log("Conexión a base de datos establecida");
        });
    })
    .catch((error) => {
        console.error("Error al conectarse a la base de datos:", error.message);
        process.exit(1);
    });
