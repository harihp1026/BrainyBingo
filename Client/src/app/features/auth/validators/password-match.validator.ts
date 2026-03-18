import { AbstractControl, ValidationErrors } from "@angular/forms";

export function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    //guard clauses (important to avoid runtime errors)
    if (!password || !confirmPassword) {
        return null; //controls not yet initialized
    }

    //if confirmPassword has other validation errors, don't overwrite them
    if(confirmPassword.errors && !confirmPassword.errors['passwordMismatch']){
        return null;
    }

    //Main validation logic
    if(password.value !== confirmPassword.value){
        confirmPassword.setErrors({passwordMismatch: true});
    }
    else{
        confirmPassword.setErrors(null);
    }

    return null;
}