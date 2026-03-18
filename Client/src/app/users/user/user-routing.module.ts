import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserDetailComponent } from '../user-detail/user-detail.component';
import { UserListComponent } from '../user-list/user-list.component';

const routes: Routes = [
    { path: 'userlist', component:UserListComponent}
    // { path: 'register', component: RegisterComponent },
    // { path: 'verify-otp', component: VerifyOtpComponent },
    // { path: 'roles', component: RolesComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }
