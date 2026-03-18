import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RegisterUserRequestDto } from '../models/register-user-request-dto';
import { API_ENDPOINTS } from '../../core/config/api-endpoints';
import { environment } from 'src/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  checkEmailExists(email: string): Observable<{exists: boolean}> {
    return this.http.get<{exists: boolean}>(
      `${this.baseUrl}/${API_ENDPOINTS.auth.checkEmail}?email=${encodeURIComponent(email)}`
    )
  }

  registerUser(payload: RegisterUserRequestDto): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${API_ENDPOINTS.auth.register}`, payload);
  }
}
