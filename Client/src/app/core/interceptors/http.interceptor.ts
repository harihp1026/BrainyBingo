import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, tap } from "rxjs";
import { environment } from "src/environment.prod";

//Notes:
//req: HttpRequest<any> contains all the details of the outgoing HTTP request, such as URL, headers, body, etc. (Sealed courier package)
//next: HttpHandler is a function that takes an HttpRequest and returns an Observable of HttpEvent. It represents the next interceptor in the chain or the final HTTP handler that sends the request to the server. (Next courier in line) You must forward the request 
//const modifiedRequest = req.clone(...) creates a copy of the original request and allows you to modify it (e.g., add headers) without changing the original request object. This is important because HttpRequest objects are immutable in Angular. (Creating a new courier package with modifications)
//return next.handle(modifiedRequest) sends/forwards the modified request to the next interceptor or the final HTTP handler. It returns an Observable that emits the HTTP events (like response) related to that request. (Sending the modified courier package to the next courier in line)
//Observable<HttpEvent<any>> represents a stream of HTTP events that can occur during the lifecycle of an HTTP request, such as the request being sent, the response being received, etc. (Tracking the courier package's journey and events)
//pipe(tap(...)) allows you to perform side effects (like logging) on the HTTP events emitted by the Observable without modifying the events themselves. (Observing the courier package's journey and logging it without altering the package)

@Injectable()
export class AppHttpInterceptor implements HttpInterceptor {
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        // Clone the request to add the new header
        const modifiedRequest = req.clone({
            setHeaders: {
                'Content-Type': 'application/json'
                //JWT will be added in the future here
            }
        });

        if(!environment.production){
            console.log('[HTTP REQUEST]', modifiedRequest);
        }
        return next.handle(modifiedRequest).pipe(
            tap({
                next: event => {
                    if(!environment.production){
                        console.log('[HTTP RESPONSE]', event);
                    }
                }
            })
        );
    }
}