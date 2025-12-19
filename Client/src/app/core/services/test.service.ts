import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TestService {

  private apiUrl = 'https://localhost:44305/api';

  constructor(private http: HttpClient) { }

  getHealth(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/HealthCheck`);
  }
}
