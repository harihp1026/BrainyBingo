import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoginService } from '../../../core/services/login.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {

  loginForm: FormGroup;

  constructor(private fb: FormBuilder,
    private loginService: LoginService, 
    private authService: AuthService, 
    private router: Router){
    this.loginForm = this.fb.group({
      email:['',[Validators.required, Validators.email]],
      password:['',[Validators.required]]
    })
  }

  onSubmit(): void{
    if(this.loginForm?.valid){
      this.loginService.login(this.loginForm.value).subscribe({
        next:(res)=>{
          console.log('Login Successful',res);
          const token = res?.Token;

          if(token){
            this.authService.login(token); // notifies the app that user logged in
            this.router.navigate(['/home']);
          }
          else{
            console.error('NO token received from API - Please check server')
          }
        },
        error: (err) =>{
          console.error('Login Failed', err);
        }
      })
    }
  }
}
