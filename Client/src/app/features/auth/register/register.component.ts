import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { passwordMatchValidator } from '../validators/password-match.validator';
import { emailTakenValidator } from '../validators/email-taken.validator';
import { AuthService } from '../auth.service';
//import { FeaturesService } from '../services/features.service';
//import { Role } from '../models/role.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup;
  isSubmitted = false;

  constructor(private fb: FormBuilder, private authService: AuthService) { }

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', {
        validators: [Validators.required, Validators.email],
        asyncValidators: [emailTakenValidator(this.authService)],
        updateOn: 'blur'
      }],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(16)]],
      confirmPassword: ['', Validators.required],
      roleId: [null, Validators.required]
    },
      {
        validators: passwordMatchValidator
      });
  }

  shouldShowError(controlName: string): boolean{
    const control = this.registerForm.get(controlName);
    if(!control){
      return false;
    }
    return control.invalid && (control.touched || this.isSubmitted);
  }



  onSubmit(): void {
    this.isSubmitted = true;
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    const formValue = this.registerForm.value;
    console.log('Registration Form Data:', formValue);

    this.authService.registerUser(formValue).subscribe({
      next: () => {
        console.log('User registered successfully');
        localStorage.setItem('email', formValue.email);
        //Navigate to OTP verification page
        // this.router.navigate(['/feature/verify-otp'],{
        //   queryParams:{email: formValue.email}
        // });
      },
      error: err => {
        console.error('Registration Failed', err);
      }
    });
  }

  get email(){
    return this.registerForm.get('email');
  }

  // below lines will be used in later part, as of now using getControl method
  //for ex: getControl('password') should be converted into password?.hasError('minlength')
  get name(){
    return this.registerForm.get('name');
  }

  get password(){
    return this.registerForm.get('password');
  }

  get confirmPassword(){
    return this.registerForm.get('confirmPassword');
  }

  get roleId(){
    return this.registerForm.get('roleId');
  }

  // get f(){
  //   return this.registerForm.controls;
  // }
  //roles: Role[] = [];

  // constructor(private fb: FormBuilder, private featuresService: FeaturesService, private router: Router) { }

  // ngOnInit(): void {
  //   this.registrationForm = this.fb.group({
  //     username: ['', [Validators.required]],
  //     email: ['', [Validators.required, Validators.email]],
  //     passwordhash: ['',
  //       [
  //         Validators.required,
  //         Validators.minLength(8),
  //         Validators.pattern('^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*]).+$')
  //       ]
  //     ],
  //     confirmPassword: ['', [Validators.required]],
  //     roleId: ['', Validators.required]
  //   }, { validator: this.passwordMatch });

  //   this.loadRoles();

  // this.featuresService.testApi().subscribe({
  //     next: res => {
  //       console.log('Test API Response:', res);
  //     },
  //     error: err => {
  //       console.error('Error calling Test API:', err);
  //     }
  //   });
  // }

  // loadRoles(): void {
  //   this.featuresService.getRoles().subscribe({
  //     next: res => {
  //       this.roles = res.filter(r => r.roleId !== 1);
  //       console.log(this.roles);
  //     },
  //     error: err => console.error('Error fetching Roles', err)
  //   });
  // }

  // passwordMatch(group: AbstractControl): { [key: string]: any } | null {
  //   const pass = group.get('passwordhash')?.value;
  //   const confirm = group.get('confirmPassword')?.value;
  //   return pass === confirm ? null : { mismatch: true };
  // }

  // cancel(): void {
  //   this.router.navigate(['/login']); // Adjust path if needed
  // }

  // onSubmit(): void {
  //   if (this.registrationForm.valid) {
  //     console.log(this.registrationForm.value);
  //     //Take out the value of confirmPassword (we don't want to send it to the backend)
  //     //Store all the remaining fields (name, email, password, roleId) inside a new object called userData
  //     const { confirmPassword, ...userData } = this.registrationForm.value; //... is a spread operator.
  //     this.featuresService.registerUser(userData).subscribe({
  //       next: res => {
  //         console.log('User registered successfully:', res);

  //         localStorage.setItem('email',userData.email);

  //         this.router.navigate(['/feature/verify-otp']);
  //       },
  //       error: err => {
  //         console.error('Registration Failed', err);
  //       }
  //     });
  //   }

  //The below code is commented because we are exposing email id in verification of OTP, instead using localstorage
  // this.router.navigate(['/feature/verify-otp'],{
  //   queryParams:{email: this.registrationForm.value.email}
  // });
}
