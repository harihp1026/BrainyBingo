import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';


@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  isLoggedIn = false;
  userName: string | null = '';

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.authService.isLoggedIn$.subscribe(res => {
      this.isLoggedIn = res;
    });

    this.authService.userName$.subscribe(res => {
      this.userName = res;
    })
  }

  logout() {
    this.authService.logout();
    console.log('Logout successful');
  }
}
