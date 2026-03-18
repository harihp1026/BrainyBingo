import { Injectable } from "@angular/core";
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";
import { AppError } from "../models/app-error.model";


@Injectable()
export class AppHttpErrorInterceptor implements HttpInterceptor {
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                // Handle the error here (e.g., log it, show a notification, etc.)
                let appError: AppError = {
                    statusCode: error.status,
                    message: error.message,
                };

                if(error.error instanceof ErrorEvent){
                    // Client-side error
                    appError.message = 'Network error: Please check your internet connection.';
                }
                else{
                    // Server-side error
                    switch (error.status){
                        case 400:
                            appError.message = 'Bad Request: The server could not understand the request. Please verify your input.';
                            appError.errors = error.error?.errors || [];
                            break;
                        case 401:
                            appError.message = 'Unauthorized: Access is denied due to invalid credentials or Please login again';
                            break;

                        case 403:
                            appError.message = 'Forbidden: You do not have permission to access this resource.';
                            break;

                        case 404:
                            appError.message = 'Not Found: The requested resource was not found.';
                            break;

                        case 500:
                            appError.message = 'Internal Server Error: An unexpected error occurred on the server. Please try again later.';
                            break;

                    }
                }
                console.error('HTTP Error:', appError);

                // Return an observable with a user-facing error message
                return throwError(() => appError);
            })
        );
    }
}