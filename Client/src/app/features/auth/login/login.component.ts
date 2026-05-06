import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LoginService } from '../../../core/services/login.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  // Form and UI State
  loginForm!: FormGroup;
  hidePassword: boolean = true;
  showFormError: boolean = false;
  isLoading: boolean = false;
  formError: string = '';

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService, 
    private authService: AuthService, 
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  /**
   * Initialize the reactive form with form controls and validators
   * Email: Required, valid email format
   * Password: Required, minimum 6 characters
   * Remember Me: Optional checkbox for session persistence
   */
  private initializeForm(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  /**
   * Toggle password field visibility between text and password input type
   */
  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  /**
   * Extract and process login error from API response
   * Shows toast notification and inline error message
   */
  private handleLoginError(error: any): void {
    const errorMessage = error?.error?.message || 
                        error?.message || 
                        'Login failed. Please try again.';
    this.formError = errorMessage;
    this.showFormError = true;
    this.showErrorNotification(errorMessage);
  }

  /**
   * Display error notification using Material SnackBar
   * Auto-dismisses after 5 seconds
   */
  private showErrorNotification(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
      panelClass: ['error-snackbar'],
      verticalPosition: 'top',
      horizontalPosition: 'right'
    });
  }

  /**
   * Get email form control for template binding
   */
  get email(): FormControl {
    return this.loginForm.get('email') as FormControl;
  }

  /**
   * Get password form control for template binding
   */
  get password(): FormControl {
    return this.loginForm.get('password') as FormControl;
  }

  /**
   * Handle login form submission
   * Validates form, shows loading state, calls login service
   * On success: stores token and navigates to home
   * On error: displays error message and notification
   */
  onSubmit(): void {
    // Reset error state
    this.showFormError = false;
    this.formError = '';

    if (!this.loginForm?.valid) {
      this.formError = 'Please fill in all required fields correctly';
      this.showFormError = true;
      return;
    }

    this.isLoading = true;

    const loginPayload = {
      email: this.loginForm.value.email,
      password: this.loginForm.value.password
    };

    this.loginService.login(loginPayload).subscribe({
      next: (res) => {
        this.isLoading = false;
        console.log('Login Successful', res);
        
        const token = res?.Token;
        if (token) {
          // Store remember me preference if checked
          if (this.loginForm.value.rememberMe) {
            localStorage.setItem('rememberMe', 'true');
          }
          
          this.authService.login(token);
          this.router.navigate(['/home']);
          this.showErrorNotification('Login successful!');
        } else {
          this.handleLoginError({
            message: 'No token received from server. Please check server configuration.'
          });
        }
      },
      error: (err) => {
        console.error('Login Failed', err);
        this.isLoading = false;
        this.handleLoginError(err);
      }
    });
  }
}
