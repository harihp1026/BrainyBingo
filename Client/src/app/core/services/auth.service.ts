import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  //BehaviorSubject remembers the last emitted and new subscribers immediately receive the current value
  private loggedIn = new BehaviorSubject<boolean>(this.hasToken());
  private userName = new BehaviorSubject<string | null>(this.getUserName());

  //Observable is a way to handle asynchronous data over time. Allows app to react to values that might change in future 
  //Variables that hold observables are suffixed with $.
  isLoggedIn$ = this.loggedIn.asObservable(); // it is an observable stream not a regular value
  userName$ = this.userName.asObservable();

  constructor() { }

  private hasToken(): boolean{
    return !!localStorage.getItem('token');
  }

  //JWT has 3 parts: Header, Payload, Signature which is splitted by token.split and [1] consideres Payload.
  //Payload will be in Base64 encoded. atob function decodes the base64 into normal JSON string.
  //Then JSON.parse turns the JSON string into a Javascript object. 
  private getUserName(): string | null{
    const token = localStorage.getItem('token');
    if(token){
      try{
        const decoded = JSON.parse(atob(token.split('.')[1]));

        //sub is the standard JWT field that holds user's email or username. "?." is optional chaining it safely checks if decoded
        //is not null or undefined before accessing sub. if it is undefined or null it falls back to user. 
        return decoded?.sub;
      }
      catch{
        return null;
      }
    }
    return null;
  }

  login(token: string): void{
    localStorage.setItem('token', token);
    this.loggedIn.next(true);
    this.userName.next(this.getUserName());
  }

  logout():void{
    localStorage.removeItem('token');
    this.loggedIn.next(false);
    this.userName.next(null);

  }
}
