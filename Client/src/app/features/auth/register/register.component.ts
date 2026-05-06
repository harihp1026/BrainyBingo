/**
 * RegisterComponent
 * 
 * Self-contained user registration form component with comprehensive form validation,
 * password strength meter, progress tracking, and async email verification.
 * 
 * Key Features:
 * • 5-field reactive form: name, email, password, confirmPassword, roleId
 * • Multiple validator types:
 *   - Sync validators: required, minLength, maxLength, email
 *   - Async validators: emailTaken (checks backend if email already registered)
 *   - Cross-field validators: passwordMatch (confirms password == confirmPassword)
 * • Password strength meter (4-level: Weak/Fair/Good/Strong)
 * • Real-time form progress tracking (0-100% as form fills)
 * • Password visibility toggles for both password fields
 * • Toast notifications for success and error messages
 * • Loading state management during API submission
 * • Async email validator with pending state spinner
 * • Material Design styling with gradient header
 * • Responsive layout for mobile/tablet/desktop
 * 
 * Form Flow:
 * 1. User enters fields one by one
 * 2. Real-time validation checks format and requirements
 * 3. Async email validator checks if already registered (on blur)
 * 4. Progress bar updates as more fields are completed
 * 5. Password strength meter shows security level
 * 6. Submit button disabled until all fields valid
 * 7. On submit: calls authService.registerUser() with all form data
 * 8. Shows loading spinner and "Creating Account..." text
 * 9. On success: shows notification, redirects to OTP verification
 * 10. On error: shows error notification and form remains for retry
 */
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { passwordMatchValidator } from '../validators/password-match.validator';
import { emailTakenValidator } from '../validators/email-taken.validator';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

  /** Reactive FormGroup containing all registration form controls */
  registerForm!: FormGroup;
  
  /** Flag indicating if user attempted to submit - used to show validation errors */
  isSubmitted: boolean = false;
  
  /** Flag indicating if form submission is in progress - disables button, shows spinner */
  isSubmitting: boolean = false;
  
  /** Flag controlling password field visibility (true=hidden, false=visible) */
  hidePassword: boolean = true;
  
  /** Flag controlling confirm password field visibility (true=hidden, false=visible) */
  hideConfirmPassword: boolean = true;
  
  /** Password strength level (0=none, 1=weak, 2=fair, 3=good, 4=strong) */
  passwordStrength: number = 0;
  
  /** Form completion percentage (0-100%) - updated as user fills fields */
  formProgress: number = 0;

  /**
   * Constructor for RegisterComponent
   * 
   * @param fb - FormBuilder service for creating reactive forms
   * @param authService - Service for registration API and email validation
   * @param router - Router for navigation to OTP verification page
   * @param snackBar - Material SnackBar for toast notifications
   */
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  /**
   * Angular lifecycle hook - runs after component initialization
   * 
   * Calls initializeForm() to create reactive form structure,
   * then setupFormProgressTracking() to subscribe to form changes.
   * 
   * @returns void
   */
  ngOnInit(): void {
    this.initializeForm();
    this.setupFormProgressTracking();
  }

  /**
   * Initialize reactive form with all fields and validators
   * 
   * Creates FormGroup with 5 form controls:
   * • name: [required] - Full name field
   * • email: [required, email, asyncValidator emailTaken] - unique email required
   * • password: [required, minLength(8), maxLength(16)] - strong password required
   * • confirmPassword: [required] - must match password
   * • roleId: [required] - teacher or student role
   * 
   * Each field configured with appropriate validators:
   * Sync validators checked immediately as user types
   * Async validators checked on blur for email availability
   * Cross-field validators (passwordMatch) check entire form
   * 
   * Form Configuration Details:
   * • email.updateOn: 'blur' - only check email availability when user leaves field
   * • Form-level validator: passwordMatchValidator checks password vs confirmPassword
   * 
   * Validation Rules:
   * • name: Any string (required)
   * • email: Valid email format (required, not already taken)
   * • password: 8-16 chars with mixed case and symbols recommended (required)
   * • confirmPassword: Must exactly match password field
   * • roleId: Must select teacher (1) or student (2)
   * 
   * @returns void
   */
  private initializeForm(): void {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', {
        validators: [Validators.required, Validators.email],
        asyncValidators: [emailTakenValidator(this.authService)], // Check backend if email exists
        updateOn: 'blur' // Only check on blur to avoid constant API calls
      }],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(16)]],
      confirmPassword: ['', Validators.required],
      roleId: [null, Validators.required]
    },
      {
        validators: passwordMatchValidator // Cross-field validator for password match
      });
  }

  /**
   * Setup form progress tracking with real-time updates
   * 
   * Subscribes to two observables:
   * • statusChanges - emitted when form validation state changes
   * • valueChanges - emitted when any form field value changes
   * 
   * Both trigger updateFormProgress() to recalculate completion percentage.
   * Progress bar updates in real-time as user fills form fields.
   * 
   * Progress Calculation:
   * Checks each field: name, email, password, confirmPassword, roleId
   * Counts how many are valid and have a value
   * Calculates: (completedFields / 5) * 100 = percentage
   * Example: 3/5 fields complete = 60% full
   * 
   * Initial call: updateFormProgress() calculates starting percentage
   * 
   * @returns void
   */
  private setupFormProgressTracking(): void {
    this.registerForm.statusChanges.subscribe(() => {
      this.updateFormProgress(); // Recalculate when validation changes
    });

    this.registerForm.valueChanges.subscribe(() => {
      this.updateFormProgress(); // Recalculate when values change
    });

    this.updateFormProgress(); // Calculate initial progress
  }

  /**
   * Calculate and update form completion percentage
   * 
   * Called whenever form changes (field values or validation state).
   * Iterates through all 5 required fields and counts:
   * • Field is valid (no validation errors)
   * • Field has a value (not empty)
   * 
   * Formula: (fields_completed / 5_total_fields) * 100 = percentage
   * 
   * Examples:
   * • 0 fields complete: 0%
   * • 2 fields complete: 40%
   * • 3 fields complete: 60%
   * • 5 fields complete: 100%
   * 
   * Result stored in formProgress property and bound to progress bar width.
   * Provides visual feedback to user about form completion status.
   * 
   * @returns void
   */
  private updateFormProgress(): void {
    const fields = ['name', 'email', 'password', 'confirmPassword', 'roleId'];
    let completedFields = 0;

    fields.forEach(field => {
      const control = this.registerForm.get(field);
      if (control && control.valid && control.value) {
        completedFields++; // Count as completed if valid and has value
      }
    });

    this.formProgress = Math.round((completedFields / fields.length) * 100);
  }

  /**
   * Calculate password strength and update strength indicator
   * 
   * Called whenever user types in password field.
   * Analyzes password against 4 strength criteria:
   * 1. Length >= 8 characters (basic requirement)
   * 2. Contains uppercase letter (A-Z)
   * 3. Contains lowercase letter (a-z)
   * 4. Contains digit or special character (0-9 or !@#$%^&*...)
   * 
   * Strength Levels:
   * • 0 = no password typed yet
   * • 1 = meets 1 criteria (Weak)
   * • 2 = meets 2 criteria (Fair)
   * • 3 = meets 3 criteria (Good)
   * • 4 = meets all 4 criteria (Strong)
   * 
   * Result stored in passwordStrength property for display.
   * Template uses strength level for progress bar color and text.
   * 
   * @returns void
   */
  updatePasswordStrength(): void {
    const password = this.password?.value || '';
    
    if (!password) {
      this.passwordStrength = 0; // No password typed
      return;
    }

    let strength = 0;
    
    if (password.length >= 8) strength++; // Criteria 1: length
    if (/[A-Z]/.test(password)) strength++; // Criteria 2: uppercase
    if (/[a-z]/.test(password)) strength++; // Criteria 3: lowercase
    if (/[0-9!@#$%^&*()_+\-=\[\]{};:'",.<>?/\\|`~]/.test(password)) strength++; // Criteria 4: digit/special

    this.passwordStrength = strength;
  }

  /**
   * Get human-readable password strength text
   * 
   * Called by template to display strength level below password field.
   * Returns localized text based on passwordStrength number:
   * • 1 = "Weak" (red)
   * • 2 = "Fair" (orange)
   * • 3 = "Good" (yellow)
   * • 4 = "Strong" (green)
   * • 0 = "" (empty, no password typed)
   * 
   * @returns string - Strength level text: Weak, Fair, Good, Strong, or empty
   */
  getPasswordStrengthText(): string {
    switch (this.passwordStrength) {
      case 1:
        return 'Weak';
      case 2:
        return 'Fair';
      case 3:
        return 'Good';
      case 4:
        return 'Strong';
      default:
        return '';
    }
  }

  /**
   * Toggle password field visibility between text and password input types
   * 
   * Called when user clicks eye/eye-off icon on either password field.
   * Toggles between:
   * • type="password" (hidden dots)
   * • type="text" (visible characters)
   * 
   * Parameters:
   * • isPassword=true: Toggle password field visibility
   * • isPassword=false: Toggle confirmPassword field visibility
   * 
   * Each field tracked separately so one can be visible while other is hidden.
   * 
   * @param isPassword - true to toggle password field, false to toggle confirmPassword
   * @returns void
   */
  togglePasswordVisibility(isPassword: boolean): void {
    if (isPassword) {
      this.hidePassword = !this.hidePassword; // Toggle password visibility
    } else {
      this.hideConfirmPassword = !this.hideConfirmPassword; // Toggle confirmPassword visibility
    }
  }

  /**
   * Determine if form control should display validation error
   * 
   * Used by template to conditionally show validation error messages.
   * Shows error only if:
   * • Field has validation error, AND
   * • Field was touched by user (blur event), OR
   * • User attempted to submit form (isSubmitted=true)
   * 
   * This prevents showing errors too early while user is still typing.
   * Errors only appear after user loses focus (blur) or tries submitting.
   * 
   * @param controlName - Name of form control to check
   * @returns boolean - true if error should be displayed
   */
  shouldShowError(controlName: string): boolean {
    const control = this.registerForm.get(controlName);
    if (!control) {
      return false; // Control doesn't exist
    }
    return control.invalid && (control.touched || this.isSubmitted);
  }

  /**
   * Handle registration form submission and account creation
   * 
   * Called when user clicks Register button.
   * 
   * Step 1: Mark form as submitted (to show validation errors on all fields)
   * Step 2: Check if entire form is valid (all fields pass validation)
   * Step 3: If invalid, mark all fields as touched and show error notification
   * Step 4: If valid, set isSubmitting=true (shows loading spinner)
   * Step 5: Call authService.registerUser() with form data
   * Step 6: On success:
   *   - Show success notification
   *   - Save email to localStorage for OTP verification
   *   - Wait 2 seconds
   *   - Navigate to /feature/verify-otp page with email param
   * Step 7: On error:
   *   - Log error to console
   *   - Set isSubmitting=false (hide loading spinner)
   *   - Extract error message from response
   *   - Show error notification
   *   - Form remains displayed for user to retry
   * 
   * Error Handling Priority:
   * 1. API error message from response.error.message
   * 2. Generic error message from err.message
   * 3. Default message "Registration failed. Please try again."
   * 
   * @returns void
   */
  onSubmit(): void {
    this.isSubmitted = true; // Mark form as submitted
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched(); // Show all validation errors
      this.showErrorNotification('Please fill in all required fields correctly');
      return; // Stop if form invalid
    }

    this.isSubmitting = true; // Show loading spinner
    const formValue = this.registerForm.value; // Extract form data
    console.log('Registration Form Data:', formValue);

    this.authService.registerUser(formValue).subscribe({
      next: (response) => {
        console.log('User registered successfully', response);
        this.isSubmitting = false; // Hide loading spinner
        
        this.showSuccessNotification('Account created successfully! Redirecting to OTP verification...');
        
        localStorage.setItem('email', formValue.email); // Save for OTP verification
        
        // Wait 2 seconds then navigate
        setTimeout(() => {
          this.router.navigate(['/feature/verify-otp'], {
            queryParams: { email: formValue.email } // Pass email as URL param
          });
        }, 2000);
      },
      error: (err) => {
        console.error('Registration Failed', err);
        this.isSubmitting = false; // Hide loading spinner
        
        const errorMessage = err?.error?.message || 'Registration failed. Please try again.';
        this.showErrorNotification(errorMessage);
        // Form remains for retry
      }
    });
  }

  /**
   * Show success notification using Material SnackBar
   * 
   * Displays green success message that auto-dismisses after 5 seconds.
   * Positioned at top-right of screen for visibility without blocking content.
   * 
   * Used for:
   * • Account created successfully
   * • Account verification complete
   * • Other positive user actions
   * 
   * @param message - Success message text to display
   * @returns void
   */
  private showSuccessNotification(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000, // Auto-dismiss after 5 seconds
      panelClass: ['success-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  /**
   * Show error notification using Material SnackBar
   * 
   * Displays red error message that auto-dismisses after 5 seconds.
   * Positioned at top-right of screen for visibility without blocking content.
   * 
   * Used for:
   * • Validation errors
   * • API/network errors
   * • Registration failures
   * • Form submission errors
   * 
   * @param message - Error message text to display
   * @returns void
   */
  private showErrorNotification(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000, // Auto-dismiss after 5 seconds
      panelClass: ['error-snackbar'],
      horizontalPosition: 'end',
      verticalPosition: 'top'
    });
  }

  /**
   * Get email form control - shorthand getter for template
   * 
   * Used in template to access email field for error checking:
   * email?.touched, email?.pending, email?.hasError('email'), etc.
   * 
   * Avoids repetitive registerForm.get('email') calls in template.
   * Type cast to FormControl to provide proper typing.
   * 
   * @returns FormControl - email form control
   */
  get email() {
    return this.registerForm.get('email');
  }

  /**
   * Get name form control - shorthand getter for template
   * 
   * @returns FormControl - name form control
   */
  get name() {
    return this.registerForm.get('name');
  }

  /**
   * Get password form control - shorthand getter for template
   * 
   * @returns FormControl - password form control
   */
  get password() {
    return this.registerForm.get('password');
  }

  /**
   * Get confirmPassword form control - shorthand getter for template
   * 
   * @returns FormControl - confirmPassword form control
   */
  get confirmPassword() {
    return this.registerForm.get('confirmPassword');
  }

  /**
   * Get roleId form control - shorthand getter for template
   * 
   * @returns FormControl - roleId form control
   */
  get roleId() {
    return this.registerForm.get('roleId');
  }
}
