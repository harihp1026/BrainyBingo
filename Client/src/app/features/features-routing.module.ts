import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegistrationComponent } from './registration/registration.component';
import { LoginComponent } from './login/login.component';
import { VerifyOtpComponent } from './verify-otp/verify-otp.component';
import { RolesComponent } from './roles/roles.component';

const routes: Routes = [
  { path: 'login', component:LoginComponent},
  { path: 'register', component: RegistrationComponent },
  { path: 'verify-otp', component: VerifyOtpComponent },
  { path: 'roles', component: RolesComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FeaturesRoutingModule { }
