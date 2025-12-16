export interface Booking {
    id: number;
    user_id: number;
    room_id: number;
    date: string; /* YYYY-MM-DD */
    start_time: string; /* HH:mm */
    end_time: string; /* HH:mm */
    created_at?: Date;
}