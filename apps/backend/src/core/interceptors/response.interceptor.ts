import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { catchError, map, Observable, throwError } from 'rxjs';

type Response<T> = {
  code: number;
  data: T;
  text: string;
};

type ResponseError = {
  code: number;
  kind: string;
  text: string;

  details?: any;
};

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data: T) => {
        const http = context.switchToHttp();
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        const code: number = http.getResponse().statusCode;
        return {
          code,
          data,
          text: code >= 400 ? 'failure' : 'success',
        };
      }),
      catchError((err: Error) => {
        return throwError(() => {
          const respErr: ResponseError = {
            code: 500,
            kind: err.name,
            text: err.message,
          };
          if (err instanceof HttpException) {
            respErr.code = err.getStatus();
            const response = err.getResponse() as {
              message?: string | string[];
            };
            if (response.message) {
              respErr.details = response.message;
            }
          }
          throw new HttpException(respErr, respErr.code);
        });
      }),
    );
  }
}
