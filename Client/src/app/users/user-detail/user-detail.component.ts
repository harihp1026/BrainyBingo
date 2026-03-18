import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-user-detail',
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.scss']
})
export class UserDetailComponent {
  @Input() user: any;

  //creates an event that parent component can listen to. It will emit the user object when delete button is clicked
  @Output() deleteUser = new EventEmitter<any>();

  onDelete() {
    this.deleteUser.emit(this.user);
  }
}
