import { Injectable } from "@angular/core";
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";


@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                let errorMessage = 'Something went wrong';

                if (error.error instanceof ErrorEvent) {
                    // Client-side error / Network error
                    errorMessage = `Error: ${error.error.message}`;
                }
                else{
                    // Server-side error
                    switch(error.status){
                        case 400:
                            errorMessage = `Bad Request: ${error.error.message || error.message}`;
                            break;
                        case 401:
                            errorMessage = `Unauthorized: ${error.error.message || error.message}`;
                            break;
                        case 403:
                            errorMessage = `Forbidden / Access Denied: ${error.error.message || error.message}`;
                            break;
                        case 404:
                            errorMessage = `API Not Found: ${error.error.message || error.message}`;
                            break;
                        case 500:
                            errorMessage = `Internal Server Error: ${error.error.message || error.message}`;
                            break;
                    }
                }
                console.error('HttpInterceptor caught an error:', error);

                return throwError(() => new Error(errorMessage));
            })
        );
    }
}