import { z } from "zod";


const dateSchema = z.string().regex( 
    /^\d{4}-\d{2}-\d{2}$/, 
    "El formato de fecha debe ser YYYY-MM-DD"
);


const timeSchema = z.string().regex(
    /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 
    "El formato de hora debe ser HH:mm"
);

/* validacion para reserva */
export const createBookingSchema = z.object({
    userId: z.number().positive("El userId debe ser mayor a 0"),
    roomId: z.number().positive("El roomId debe ser mayor a 0"),
    date: dateSchema,
    startTime: timeSchema,
    endTime: timeSchema,
});


export type CreateBookingInput = z.infer<typeof createBookingSchema>;