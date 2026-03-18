export interface AppError {
    statusCode: number;
    message: string;
    errors?: string[]; // Optional array of error details
} 