import { Component, EventEmitter, Input, Output, SimpleChanges, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

/**
 * UserDetailComponent
 * 
 * Displays user information in two modes: View mode (read-only) and Edit mode (editable form).
 * Manages reactive form for editing user details (username, email).
 * Implements unsaved changes tracking via FormGroup.dirty property.
 * 
 * Lifecycle:
 * 1. Component loads in View mode showing user details read-only
 * 2. User can click Edit button to enter Edit mode
 * 3. In Edit mode, form fields become editable with validation
 * 4. User can Save changes (persists to backend) or Cancel (discards changes)
 * 5. Edit state changes are emitted to parent component for coordination
 * 6. When new user is selected from list, component resets to View mode
 * 
 * Features:
 * • Reactive Form with real-time validation (required, email, minLength)
 * • Unsaved changes detection via FormGroup.dirty property
 * • Material Dialog menu with Edit/Delete actions
 * • Change log tracking user selection history
 * • Form field icons and Material Design patterns
 * • ngOnChanges lifecycle hook to handle user switching
 * • Form re-population when user selection changes
 * 
 * Events:
 * @Output deleteUser - emitted when delete button clicked
 * @Output editStateChanged - emitted when entering/exiting edit mode (true/false)
 * @Output userSaved - emitted when user successfully saves changes
 */
@Component({
  selector: 'app-user-detail',
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.scss']
})
export class UserDetailComponent implements OnInit {
  /** @Input - User object passed from parent: {UserId, Username, Email, IsActive} */
  @Input() user: any;

  /** @Output - Event emitted when user clicks delete button - parent handles actual deletion */
  @Output() deleteUser = new EventEmitter<any>();
  
  /** @Output - Event emitted when entering/exiting edit mode (true=editing, false=viewing) */
  @Output() editStateChanged = new EventEmitter<boolean>();
  
  /** @Output - Event emitted when user successfully saves changes */
  @Output() userSaved = new EventEmitter<any>();

  /** Array of log messages tracking user selection history for debugging */
  changeLog: string[] = [];
  
  /** Flag controlling visibility of user detail section */
  showDetails: boolean = false;
  
  /** Flag indicating if component is in edit mode (true) or view mode (false) */
  isEditMode: boolean = false;
  
  /** Reactive FormGroup containing username and email form controls */
  editForm!: FormGroup;
  
  /** Stores original user object before editing - used to revert if user clicks Cancel */
  originalUser: any;

  /**
   * Constructor for UserDetailComponent
   * 
   * @param fb - FormBuilder service for creating reactive forms
   */
  constructor(private fb: FormBuilder) {}

  /**
   * Angular lifecycle hook - runs after component initialization
   * 
   * Called once when component is first created.
   * Sets up the reactive form structure for user editing.
   * 
   * @returns void
   */
  ngOnInit(): void {
    this.initializeForm();
  }

  /**
   * Angular lifecycle hook - runs when @Input properties change
   * 
   * Called automatically whenever parent component passes new user object.
   * Detects when user selection changes and resets component appropriately:
   * • Shows detail section (showDetails = true)
   * • Exits edit mode and returns to view mode
   * • Re-populates form with new user data
   * • Logs user selection change to changeLog array
   * 
   * This ensures that when user clicks another card in list, detail view refreshes.
   * Prevents edit form from showing previous user's data mixed with new user's data.
   * 
   * SimpleChanges Object Contents:
   * • changes['user'].previousValue - user object before change (or undefined on first)
   * • changes['user'].currentValue - new user object after change
   * • changes['user'].firstChange - boolean true on first time, false on subsequent
   * 
   * @param changes - Object containing all @Input properties and their old/new values
   * @returns void
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['user']) {
      const prev = changes['user'].previousValue; // Previous user (undefined on first)
      const curr = changes['user'].currentValue; // New user object
      const isFirst = changes['user'].firstChange; // True on first time only

      if(curr){
        this.showDetails = true; // Show the detail section
        // Reset to view mode when new user is selected
        this.isEditMode = false; // Exit edit mode
        this.populateForm(curr); // Load user data into form
      }
      else {
        this.showDetails = false; // Hide if no user
      }

      // Log the user selection change for debugging
      const prevName = prev?.Username ?? 'N/A';
      const currName = curr?.Username ?? 'N/A';

      this.changeLog.push(
        isFirst ? `Initial user set to ${currName}`
        : `User changed from ${prevName} to ${currName}`
      );

      console.log(this.changeLog);
    }
  }

  /**
   * Initialize reactive form for user editing
   * 
   * Creates FormGroup with two form controls:
   * • username: [required, minLength(3)] - accepts strings with 3+ characters
   * • email: [required, email] - validates proper email format
   * 
   * Both fields empty on initialization, populated by populateForm() when user selected.
   * Form starts pristine (no changes) - becomes dirty when user edits a field.
   * 
   * Validators used:
   * • Validators.required - field cannot be empty
   * • Validators.minLength(3) - username must have at least 3 characters
   * • Validators.email - email must be valid format (user@example.com)
   * 
   * @returns void
   */
  private initializeForm(): void {
    this.editForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  /**
   * Populate form with user data and mark as pristine
   * 
   * Called when user selection changes to load the selected user's data into form fields.
   * Uses patchValue() to populate form without triggering validation errors for empty fields.
   * Marks form as pristine (not dirty) so Save button is disabled until user edits something.
   * Stores copy of original user so Cancel button can revert to this state.
   * 
   * Flow:
   * 1. Store copy of original user object
   * 2. Load username and email into form controls
   * 3. Mark form as pristine (resets dirty flag)
   * 4. Now Save button will be disabled unless form becomes dirty
   * 
   * @param user - User object {UserId, Username, Email, IsActive}
   * @returns void
   */
  private populateForm(user: any): void {
    if (user) {
      this.originalUser = { ...user }; // Store for Cancel button revert
      this.editForm.patchValue({
        username: user.Username || '',
        email: user.Email || ''
      });
      this.editForm.markAsPristine(); // Form is now clean (no changes)
    }
  }

  /**
   * Enter edit mode - transition from view to editable form
   * 
   * Called when user clicks Edit button in view mode menu.
   * Enables form fields for editing and emits state change to parent.
   * Parent uses this event to enable unsaved changes protection and confirmation dialogs.
   * 
   * @returns void
   */
  onEdit(): void {
    this.isEditMode = true; // Switch to edit mode
    this.editStateChanged.emit(true); // Tell parent we're now editing
  }

  /**
   * Exit edit mode without saving - discard changes and return to view mode
   * 
   * Called when user clicks Cancel button in edit mode.
   * Reverts form to original user data and exits edit mode.
   * Emits state change to parent to disable unsaved changes protection.
   * 
   * Steps:
   * 1. Exit edit mode (isEditMode = false)
   * 2. Reset form to empty state
   * 3. Re-populate with original user data (reverts edits)
   * 4. Tell parent we're no longer editing
   * 
   * @returns void
   */
  onCancel(): void {
    this.isEditMode = false; // Exit edit mode
    this.editForm.reset(); // Clear form
    this.populateForm(this.originalUser); // Restore original user data
    this.editStateChanged.emit(false); // Tell parent editing stopped
  }

  /**
   * Save user changes and persist to backend
   * 
   * Called when user clicks Save button in edit mode.
   * Validates form before saving - if invalid, does nothing.
   * Creates updated user object with form values + original metadata.
   * Emits userSaved event to parent for success notification.
   * Updates local user object and exits edit mode.
   * 
   * Backend Integration (Phase 2):
   * • Call userService.update(updatedUser)
   * • Handle success - emit userSaved event
   * • Handle errors - show error notification
   * • Add loading spinner during API call
   * 
   * @returns void
   */
  onSave(): void {
    if (this.editForm.valid) {
      // Merge form values with original user metadata
      const updatedUser = {
        ...this.originalUser, // Keep UserId, IsActive, etc.
        Username: this.editForm.get('username')?.value,
        Email: this.editForm.get('email')?.value
      };
      
      // TODO: Call backend service here
      // this.userService.updateUser(updatedUser).subscribe(...)
      
      // Emit saved user data (parent displays success message)
      this.userSaved.emit(updatedUser);
      
      // Update the local user object
      this.user = updatedUser;
      this.originalUser = { ...updatedUser };
      
      // Exit edit mode
      this.isEditMode = false;
      this.editForm.markAsPristine(); // Mark as clean (no more changes)
      this.editStateChanged.emit(false); // Tell parent editing stopped
    }
  }

  /**
   * Check if form has unsaved changes
   * 
   * Returns true if:
   * • In edit mode (isEditMode = true)
   * • Form exists (editForm != null/undefined)
   * • Form is dirty (user has modified at least one field)
   * 
   * Used by parent component to enable unsaved changes protection:
   * • selectUser() checks this before switching users
   * • handleBeforeUnload() checks this before browser close
   * 
   * @returns boolean - true if form has unsaved changes, false otherwise
   */
  hasUnsavedChanges(): boolean {
    return this.isEditMode && this.editForm && this.editForm.dirty;
  }

  /**
   * Delete user - emit deletion event to parent
   * 
   * Called when user clicks Delete button in view mode menu.
   * Emits deleteUser event with current user object.
   * Parent component handles actual deletion logic and closes dialog.
   * 
   * Backend Integration (Phase 2):
   * • Call userService.deleteUser(this.user.UserId)
   * • Handle success - emit deleteUser event
   * • Handle errors - show error notification
   * • Add confirmation dialog asking "Are you sure?"
   * 
   * @returns void
   */
  onDelete(): void {
    this.deleteUser.emit(this.user);
  }
}

