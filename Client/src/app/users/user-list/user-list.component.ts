import { Component, HostListener } from '@angular/core';
import { UserService } from '../user.service';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, takeUntil, catchError, of } from 'rxjs';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmUnsavedDialogComponent, ConfirmUnsavedResult } from '../../shared/dialogs/confirm-unsaved.dialog';
import { UserDetailComponent } from '../user-detail/user-detail.component';

/**
 * UserDetailDialogContent Component
 * 
 * Wrapper component that displays user-detail component inside a Material Dialog.
 * This component bridges the dialog container with the user-detail component,
 * re-emitting child component events for parent dialog subscribers to handle.
 * 
 * This pattern is necessary because Material Dialog expects a component class,
 * and we need to wrap user-detail to intercept and re-emit its events so that
 * the parent list component can respond to changes made in the detail form.
 * 
 * Architecture Pattern:
 * User clicks card → selectUser() → openUserDetailDialog() → Dialog opens with this wrapper
 * → User edits → userSaved event → Wrapper re-emits to parent handleUserSaved()
 */
import { Component as NgComponent, Inject, EventEmitter, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@NgComponent({
  selector: 'app-user-detail-dialog',
  template: `
    <div class="dialog-content">
      <app-user-detail 
        [user]="data.user"
        (deleteUser)="onDeleteUser.emit($event)"
        (editStateChanged)="onEditStateChanged.emit($event)"
        (userSaved)="onUserSaved.emit($event)">
      </app-user-detail>
    </div>
  `,
  styles: [`
    .dialog-content {
      padding: 0;
      overflow: auto;
      max-height: 85vh;
    }
  `]
})
export class UserDetailDialogContent {
  /** Event emitted when user is deleted from the detail form - closes dialog and updates list */
  @Output() onDeleteUser = new EventEmitter();
  
  /** Event emitted when edit mode state changes (true=editing, false=viewing) - enables unsaved changes protection */
  @Output() onEditStateChanged = new EventEmitter();
  
  /** Event emitted when user data is successfully saved - updates list and shows success message */
  @Output() onUserSaved = new EventEmitter();

  /**
   * Constructor for UserDetailDialogContent
   * 
   * @param data - Contains the user object {user: {UserId, Username, Email, IsActive}} passed from dialog opener
   * @param dialogRef - Reference to the Material Dialog for programmatic control (close, etc)
   */
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<UserDetailDialogContent>
  ) {}

  /**
   * Getter for backward compatibility with deprecated event pattern
   * 
   * @returns Reference to onDeleteUser EventEmitter
   */
  get deleteUser() {
    return this.onDeleteUser;
  }

  /**
   * Getter for backward compatibility with deprecated event pattern
   * 
   * @returns Reference to onEditStateChanged EventEmitter
   */
  get editStateChanged() {
    return this.onEditStateChanged;
  }

  /**
   * Getter for backward compatibility with deprecated event pattern
   * 
   * @returns Reference to onUserSaved EventEmitter
   */
  get userSaved() {
    return this.onUserSaved;
  }
}

/**
 * UserListComponent
 * 
 * Main component for displaying a searchable list of users in card-based grid layout.
 * Manages user selection, search functionality with debouncing, and handles navigation
 * to user detail editing via Material Dialog popup. Implements robust unsaved changes
 * protection to prevent accidental data loss when switching between users during editing.
 * 
 * Key Features:
 * • Debounced search (300ms) - optimizes API calls while user is typing
 * • Real-time search results - updates grid as search term changes
 * • Material Dialog wrapper - user detail editing in modal popup
 * • Unsaved changes protection - confirmation before switching users
 * • Browser unload protection - prevents navigation loss during editing
 * • Memory leak prevention - RxJS takeUntil pattern unsubscribes automatically
 * • Avatar generation - first character of username in circle badge
 * • Status indicators - active/inactive user badges
 * 
 * User Flow:
 * 1. Component loads → loadAllUsers() populates initial grid
 * 2. User types in search → debounceTime(300) waits for typing to stop
 * 3. distinctUntilChanged() prevents duplicate API calls if search term hasn't changed
 * 4. switchMap() cancels pending previous search and starts new search
 * 5. takeUntil(destroy$) auto-unsubscribes when component is destroyed
 * 6. User clicks card → selectUser() → checks for unsaved changes
 * 7. If no unsaved changes → openUserDetailDialog() shows edit popup
 * 8. If unsaved changes → showUnsavedChangesDialog() asks Save/Discard/Cancel
 */
@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent {
  /** Array of user objects {UserId, Username, Email, IsActive} displayed in grid */
  users: any[] = [];
  
  /** Currently selected user object - used for CSS styling active card */
  selectedUser: any = null;
  
  /** Notification message shown to user (success/error) - auto-clears after 3 seconds */
  message: string = '';
  
  /** Flag indicating if user detail form has unsaved changes - enables protection on navigation */
  hasUnsavedChanges: boolean = false;
  
  /** Temporarily stores user when clicked during unsaved changes - used if user confirms discard */
  pendingUserSelection: any = null;
  
  /** Non-null FormControl for search input - prevents null checks and improves type safety */
  searchControl = new FormControl<string>('', { nonNullable: true });
  
  /** Loading state while search API call is in progress - shows spinner and "Searching..." text */
  isLoading: boolean = false;

  /** RxJS Subject for triggering unsubscribe of all observables - prevents memory leaks */
  private destroy$ = new Subject<void>();

  /**
   * Constructor for UserListComponent
   * 
   * @param userService - Service for user API calls (getAllUsers, searchUsers)
   * @param dialog - Material Dialog service for opening user detail in modal popup
   */
  constructor(
    private userService: UserService,
    private dialog: MatDialog
  ){}

  /**
   * Angular lifecycle hook - runs after component initialization
   * 
   * Sets up reactive search pipeline with RxJS operators:
   * • valueChanges - Observable of all changes to search FormControl
   * • debounceTime(300) - waits 300ms after user stops typing before emitting
   * • distinctUntilChanged() - only emits if search term value actually changed
   * • switchMap() - cancels previous pending search, starts new search
   * • catchError() - catches API errors and returns empty array to keep UI responsive
   * • takeUntil(destroy$) - auto-unsubscribes when component is destroyed
   * 
   * Also calls loadAllUsers() to display initial list of all users
   * 
   * @returns void
   */
  ngOnInit() {
    // valueChanges itself is an Observable that does nothing until subscribed.
    // The FormControl sets up the emission mechanism, but data only flows when we subscribe.
    this.searchControl.valueChanges.pipe(
      debounceTime(300), // Wait 300ms after user stops typing before making API call
      distinctUntilChanged(), // Only emit if search term actually changed
      switchMap(searchTerm => {
        this.isLoading = true;
        return this.userService.searchUsers(searchTerm).pipe(
          catchError(err => {
            console.error('Search failed:', err);
            return of([]); // Return empty array on error to keep UI responsive
          })
        );
      }),
      takeUntil(this.destroy$) // Auto-unsubscribe when component destroys
    ).subscribe(data =>{
      this.users = data; // Update grid with search results
      this.isLoading = false; // Hide loading spinner
    })
    this.loadAllUsers(); // Load initial list of all users
  }

  /**
   * Load all users from backend API and populate the grid
   * 
   * Called on component initialization to show complete user list.
   * Uses takeUntil(destroy$) to auto-unsubscribe when component is destroyed.
   * Prevents memory leaks from active subscriptions.
   * 
   * @returns void
   */
  loadAllUsers(): void {
    this.userService.getAllUsers()
    .pipe(takeUntil(this.destroy$)) // Auto-unsubscribe on component destroy
    .subscribe(users => {
      this.users = users; // Update grid with all users
    });
  }

  /**
   * Handle user selection when user clicks a card in the grid
   * 
   * Checks if current user detail form has unsaved changes.
   * If yes - shows confirmation dialog before switching (Save/Discard/Cancel options)
   * If no - immediately opens user detail dialog
   * 
   * This protects against accidental data loss when user clicks another card mid-edit.
   * 
   * @param user - User object selected from grid {UserId, Username, Email, IsActive}
   * @returns void
   */
  selectUser(user: any): void {
    // If there are unsaved changes, show confirmation dialog first
    if (this.hasUnsavedChanges) {
      this.pendingUserSelection = user; // Store for later if user confirms discard
      this.showUnsavedChangesDialog(); // Ask Save/Discard/Cancel
    } else {
      this.openUserDetailDialog(user); // No unsaved changes - switch immediately
    }
  }

  /**
   * Open Material Dialog containing the user detail component
   * 
   * Creates and configures Material Dialog with UserDetailDialogContent wrapper component.
   * Subscribes to three main events from the detail component:
   * • deleteUser - when user clicks delete button (deletes user and closes dialog)
   * • editStateChanged - when entering/exiting edit mode (updates unsaved changes flag)
   * • userSaved - when user successfully saves changes (shows success message)
   * 
   * Dialog Configuration:
   * • width: 600px - medium width for form content
   * • maxHeight: 90vh - leaves space for header and footer
   * • disableClose: false - user can close by clicking outside or X button
   * • data: {user} - passes selected user to detail component
   * 
   * @param user - User object to display/edit {UserId, Username, Email, IsActive}
   * @returns void
   */
  private openUserDetailDialog(user: any): void {
    const dialogRef = this.dialog.open(UserDetailDialogContent, {
      width: '600px',
      maxHeight: '90vh',
      disableClose: false,
      data: { user }, // Pass user to wrapper component
      panelClass: 'user-detail-dialog'
    });

    // Subscribe to delete event from user-detail component
    dialogRef.componentInstance.deleteUser.subscribe((deletedUser: any) => {
      this.handleDelete(deletedUser); // Handle deletion logic
      dialogRef.close(); // Close the dialog
    });

    // Subscribe to edit state changes (tracks if form has unsaved changes)
    dialogRef.componentInstance.editStateChanged.subscribe((hasPending: boolean) => {
      this.handleEditStateChanged(hasPending); // Update unsaved changes flag
    });

    // Subscribe to save event when user updates are persisted
    dialogRef.componentInstance.userSaved.subscribe((savedUser: any) => {
      this.handleUserSaved(savedUser); // Show success message
    });
  }

  /**
   * Handle user deletion event from user detail component
   * 
   * Called when user clicks delete button in detail form.
   * Currently shows placeholder message - backend delete logic pending.
   * Clears selected user and closes the dialog.
   * 
   * TODO: Implement actual backend API call to delete user from database
   * TODO: Handle deletion errors with error notification
   * TODO: Refresh user list after successful deletion
   * 
   * @param user - User object that was deleted {UserId, Username, Email, IsActive}
   * @returns void
   */
  handleDelete(user: any): void {
    // TODO: Call service to delete from backend
    this.message = `User ${user.Username} deleted (this is just a placeholder, implement actual delete logic)`;
    console.log(this.message);
    // Clear the selected user
    this.selectedUser = null;
  }

  /**
   * Handle edit state changes from user detail component
   * 
   * Called when user enters or exits edit mode (clicks Edit button or Cancel button).
   * When editing: sets hasUnsavedChanges=true to enable unsaved changes protection
   * When viewing: sets hasUnsavedChanges=false to allow switching without confirmation
   * 
   * The hasUnsavedChanges flag is used by:
   * • selectUser() - to determine if confirmation dialog is needed
   * • handleBeforeUnload() - to prevent browser tab close/refresh during editing
   * 
   * @param hasPendingChanges - true if form is dirty and in edit mode, false if viewing or form is pristine
   * @returns void
   */
  handleEditStateChanged(hasPendingChanges: boolean): void {
    this.hasUnsavedChanges = hasPendingChanges; // Update unsaved changes tracking
  }

  /**
   * Handle successful user save event from user detail component
   * 
   * Called when user clicks save button and form update succeeds.
   * Shows success message for 3 seconds, then clears it automatically.
   * Backend save logic is implemented in user-detail component.
   * 
   * In future phases:
   * • Refresh user list to show updated information
   * • Sync updated user back to list grid
   * • Close the dialog after save
   * 
   * @param savedUser - Updated user object returned from save {UserId, Username, Email, IsActive}
   * @returns void
   */
  handleUserSaved(savedUser: any): void {
    // Show success message
    this.message = `User ${savedUser.Username} saved successfully`;
    console.log(this.message);
    // Clear message after 3 seconds (auto-dismiss)
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }

  /**
   * Determine if displayed message is success or error type
   * 
   * Checks if message text includes 'success' or 'saved' keywords.
   * Used for CSS class binding to style message with appropriate color.
   * Success messages = green, Error messages = red
   * 
   * Called by template: [class.success]="isMessageSuccess()"
   * 
   * @returns boolean - true if message is success type, false if error type
   */
  isMessageSuccess(): boolean {
    return this.message.includes('success') || this.message.includes('saved');
  }

  /**
   * Extract first character of username for avatar badge display
   * 
   * Gets the first letter of username in uppercase to display in circular avatar badge.
   * Returns '?' if username is empty or null (fallback for invalid data).
   * 
   * Example: 'john' → 'J', 'alice' → 'A', null → '?'
   * 
   * Called by template: {{ getInitial(user.Username) }}
   * 
   * @param username - Username string to extract first character from
   * @returns string - First character uppercase or '?' if invalid
   */
  getInitial(username: string): string {
    return username ? username.charAt(0).toUpperCase() : '?';
  }

  /**
   * Show confirmation dialog when user tries to switch users with unsaved changes
   * 
   * Displays dialog with three options:
   * • Save - user must save in detail form first, then retry switching
   * • Discard - clears pending changes and switches to new user
   * • Cancel - stays on current user without switching
   * 
   * This prevents accidental data loss from clicking the wrong card mid-edit.
   * 
   * Dialog Response Handling:
   * • Save result: Show message telling user to save in form first
   * • Discard result: Clear unsaved flag and open new user's detail
   * • Cancel result: Do nothing, stay on current user
   * 
   * @returns void
   */
  private showUnsavedChangesDialog(): void {
    const dialogRef = this.dialog.open(ConfirmUnsavedDialogComponent, {
      width: '400px',
      disableClose: true, // Force user to choose an option
      data: {
        title: 'Unsaved Changes',
        message: 'You have unsaved changes. Do you want to save them before switching users?'
      }
    });

    // Handle which option user selected
    dialogRef.afterClosed().subscribe(result => {
      if (result === ConfirmUnsavedResult.Save) {
        // User wants to save - but must save in detail form first
        this.message = 'Please save changes in the user detail form and then switch users.';
        setTimeout(() => {
          this.message = '';
        }, 3000);
      } else if (result === ConfirmUnsavedResult.Discard) {
        // User wants to discard changes - switch to new user
        if (this.pendingUserSelection) {
          this.hasUnsavedChanges = false; // Clear unsaved flag
          this.openUserDetailDialog(this.pendingUserSelection); // Open new user
          this.pendingUserSelection = null; // Clear pending selection
        }
      } else if (result === ConfirmUnsavedResult.Cancel) {
        // User wants to stay editing - do nothing
        this.pendingUserSelection = null; // Clear pending selection
      }
    });
  }

  /**
   * Browser unload protection - prevent accidental navigation loss
   * 
   * @HostListener decorator listens for browser 'beforeunload' event
   * (triggered by: tab close, browser close, page refresh, navigation, F5 key, etc.)
   * 
   * If user has unsaved changes in edit form, shows browser confirmation popup.
   * This prevents accidental data loss from:
   * • Accidentally closing the tab
   * • Browser crash or system shutdown
   * • Accidental page refresh
   * • Accidental browser back button
   * 
   * Note: Modern browsers show generic message, not the custom returnValue
   * More robust protection implemented at component level via selectUser()
   * 
   * @param event - BeforeUnloadEvent from browser
   * @returns void
   */
  @HostListener('window:beforeunload', ['$event'])
  handleBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges) {
      event.preventDefault(); // Show browser confirmation dialog
      event.returnValue = 'You have unsaved changes. Do you really want to leave?';
    }
  }

  /**
   * Angular lifecycle hook - cleanup when component is destroyed
   * 
   * Completes the destroy$ Subject to trigger all takeUntil(this.destroy$) guards.
   * This unsubscribes all active RxJS observables:
   * • Search result subscription
   * • Get all users subscription
   * • Any other long-running subscriptions
   * 
   * Prevents memory leaks from:
   * • Active subscriptions continuing after component is destroyed
   * • Multiple component instances stacking subscriptions
   * • Browser heap memory growing unbounded
   * 
   * Critical pattern for proper Angular cleanup and resource management.
   * 
   * @returns void
   */
  ngOnDestroy(): void {
    this.destroy$.next(); // Trigger all takeUntil guards
    this.destroy$.complete(); // Complete the subject
  }
}
