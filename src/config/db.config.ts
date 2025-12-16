import mysql2 from "mysql2/promise";

export const pool = mysql2.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "coworking_db",
    port: parseInt(process.env.DB_PORT || "3306"),
});