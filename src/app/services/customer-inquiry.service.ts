// src/app/services/customer.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  fetchInquiries(customerId: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/custinquiry`, { customerId });
  }

  // You can add other methods like fetchInvoice, fetchPayments, etc., here too
}
