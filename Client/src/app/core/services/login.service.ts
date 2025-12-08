import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  private apiUrl = 'https://localhost:44305/api/login';

  constructor(private http: HttpClient) { }

  login(data:{email: string;password: string}): Observable<any>{
    return this.http.post(`${this.apiUrl}/auth`, data);
  }
}
