import { Component } from '@angular/core';
import { UserService } from '../user.service';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, takeUntil, catchError, of } from 'rxjs';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent {
  users: any[] = [];
  selectedUser: any = null;
  message: string = '';
  //Tell FormControl it will never be null, so we can avoid null checks later on (Typescript rule)
  searchControl = new FormControl<string>('', { nonNullable: true });
  isLoading: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(private userService: UserService){  }

  ngOnInit() {
    //valueChanges itself is an Observable that does nothing until subscribed. 
    // The FormControl sets up the emission mechanism, but data only flows when we subscribe.
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(searchTerm => {
        this.isLoading = true;
        return this.userService.searchUsers(searchTerm).pipe(
          catchError(err => {
            console.error('Search failed:', err);
            return of([]); // Return an empty array on error to keep the UI responsive
          }), // Unsubscribe when component is destroyed
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(data =>{
      this.users = data;
      this.isLoading = false;
    })
    this.loadAllUsers();
  }

  loadAllUsers() {
    this.userService.getAllUsers()
    .pipe(takeUntil(this.destroy$))
    .subscribe(users => {
      this.users = users;
    });
  }

  selectUser(user: any) {
    this.selectedUser = user;
  }

  handleDelete(user: any) {
    // Here you would typically call a service method to delete the user from the backend
    this.message = `User ${user.name} deleted (this is just a placeholder, implement actual delete logic)`;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
