import { Component, OnInit } from '@angular/core';
import { TestService } from '../core/services/test.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {

  apiMessage: string = 'Loading...';
  dateTime: Date = new Date();

  constructor(private testService: TestService) { }
  ngOnInit(): void {
    this.testService.getHealth().subscribe({
      next: (response) => {
        this.apiMessage = response.status;
        this.dateTime = response.timestamp;
        console.log('API Health Check Success:', response);
        console.log('Timestamp:', this.dateTime);
      },
      error: (error) => {
      console.error('API Health Check Error:', error);
      }
    });
  }

}
