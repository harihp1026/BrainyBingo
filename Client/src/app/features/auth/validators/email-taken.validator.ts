import { AbstractControl, AsyncValidatorFn, ValidationErrors } from "@angular/forms";
import { AuthService } from "../auth.service";
import { catchError, map, Observable, of } from "rxjs";

export function emailTakenValidator(authService: AuthService): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {

        //Guard clause
        if (!control.value) {
            return of(null);
        }

        // Guard 2 — don't check if email format is invalid ⭐ ADD THIS
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(control.value)) return of(null);

        return authService.checkEmailExists(control.value).pipe(
            map(response => {
                return response.exists ? { emailTaken: true } : null;
            }),
            catchError(() => of(null)) //fail open UX
        );
    };
}