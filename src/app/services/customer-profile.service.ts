import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CustomerProfileService {
  constructor(private http: HttpClient) {}

  getCustomerProfile(customerId: string): Observable<any> {
    return this.http.post('http://localhost:3000/custprofile', { customerId });
  }

  getCustomerTileData(customerId: string, type: string): Observable<any> {
    return this.http.post(`http://localhost:3000/${type}`, { customerId });
  }
}
