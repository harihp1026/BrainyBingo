import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environment';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../core/config/api-endpoints';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  checkEmailExists(email: string): Observable<{exists: boolean}> {
      return this.http.get<{exists: boolean}>(
        `${this.baseUrl}/${API_ENDPOINTS.auth.checkEmail}?email=${encodeURIComponent(email)}`
      )
    }

  getAllUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/${API_ENDPOINTS.users.list}`);
  }

  searchUsers(searchTerm: string): Observable<any[]> {
    if(!searchTerm || searchTerm.trim() === ''){
      return this.getAllUsers();
    }

    const params = new HttpParams().set('search', searchTerm);
    return this.http.get<any[]>(`${this.baseUrl}/${API_ENDPOINTS.users.list}`, { params });
  }
}
