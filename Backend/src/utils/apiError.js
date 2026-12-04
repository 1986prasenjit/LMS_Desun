class ApiError extends Error {
    constructor(
        statusCode,
        success,
        stack,
        message = "Something went wrong",
        errors = []
    ) {
        super(message)
        this.statusCode = statusCode;
        this.message = message;
        this.success = success;
        this.errors = errors;

        if (stack) {
            this.stack = stack
        } else {
            Error.captureStackTrace(this, this.constructor)
        }
    }
    toJSON() {
        return {
            success: this.success,
            statusCode: this.statusCode,
            message: this.message,
            errors: this.errors,
        };
    }
}
export {ApiError};