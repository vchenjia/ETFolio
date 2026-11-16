export class AppError extends Error {
    statusCode: number;
    constructor(message: string, statusCode: number) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
    }
}

export class ValidationError extends AppError {
    constructor(message: string) {
        super(message, 400);
    }
}

export class NotFoundError extends AppError {
    constructor(message: string) {
        super(message, 404);
    }
}

export class InsufficientFundsError extends AppError {
    constructor(message: string) {
        super(message, 422);
    }
}

export class InsufficientSharesError extends AppError {
    constructor(message: string) { 
        super(message, 422)
    }
}