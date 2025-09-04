import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private apiUrl = 'http://localhost:3000/custlogin';  // Update if needed

  constructor(private http: HttpClient) {}

  login(customerId: string, password: string): Observable<any> {

  const body = {
    username: customerId,
    password: password
  };
  console.log(body,"/n/nbody")

  const response = this.http.post(this.apiUrl, {...body});
  console.log(response)
  return response;
}
}
