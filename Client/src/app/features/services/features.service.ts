import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FeaturesService {

  private apiUrl = 'https://localhost:44305/api';

  constructor(private http: HttpClient) { }

  getRoles():Observable<any[]>{
    return this.http.get<any[]>(`${this.apiUrl}/Common/GetAllRoles`);
  }

  registerUser(data: any):Observable<any>{
    return this.http.post(`${this.apiUrl}/Common/Register`, data);
  }

  verifyOtp(payload:{email:string; otp: string}):Observable<any>{
    return this.http.post(`${this.apiUrl}/Common/VerifyOtp`,payload);
  }

  resendOtp():Observable<any>{
    return this.http.get(`${this.apiUrl}/Common/ResendOtp`);
  }
}
