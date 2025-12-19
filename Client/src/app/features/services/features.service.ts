import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Role } from '../models/role.model';

@Injectable({
  providedIn: 'root'
})
export class FeaturesService {

  private apiUrl = 'https://localhost:44305/api';

  constructor(private http: HttpClient) { }

  getRoles():Observable<Role[]>{
    return this.http.get<any[]>(`${this.apiUrl}/Common/roles`)
    .pipe(
      map((data) => data.map (r => ({
        roleId: r.RoleId,
        roleName: r.RoleName,
        createdDate: r.CreatedDate
      }))));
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

  testApi():Observable<any>{
    return this.http.get(`${this.apiUrl}/Common/Test`);
  }

  
}
function data(value: Role[], index: number): unknown {
  throw new Error('Function not implemented.');
}

