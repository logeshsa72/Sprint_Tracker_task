import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

interface NestValidationResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
  errors?: string[];
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: string[] = [];

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();

      if (typeof body === 'string') {
        message = body;
      } else {
        const asObj = body as NestValidationResponse;
        if (Array.isArray(asObj.errors)) {
          // our ValidationPipe exceptionFactory already shapes this correctly
          message = typeof asObj.message === 'string' ? asObj.message : 'Validation failed';
          errors = asObj.errors;
        } else if (Array.isArray(asObj.message)) {
          // fallback: raw class-validator errors arrived as an array of constraint messages
          message = 'Validation failed';
          errors = asObj.message;
        } else {
          message = asObj.message ?? exception.message;
        }
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    response.status(statusCode).json({
      statusCode,
      message,
      errors,
    });
  }
}
