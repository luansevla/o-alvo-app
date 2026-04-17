import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Address } from '../models/address.model';

@Injectable({
  providedIn: 'root',
})
export class AddressService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://o-alvo-api.vercel.app/address'; // Rota da sua API

  // Segue os mesmos métodos do CRUD que criamos no NestJS

  create(addressData: Partial<Address>): Observable<Address> {
    return this.http.post<Address>(this.apiUrl, addressData);
  }

  getAll(): Observable<Address[]> {
    return this.http.get<Address[]>(this.apiUrl);
  }

  getById(id: string): Observable<Address> {
    return this.http.get<Address>(`${this.apiUrl}/${id}`);
  }

  update(id: string, addressData: Partial<Address>): Observable<Address> {
    return this.http.put<Address>(`${this.apiUrl}/${id}`, addressData);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getByZipCode(zipCode: string): Observable<Address> {
    return this.http.get<Address>(`${this.apiUrl}/cep/${zipCode}`);
  }
}
