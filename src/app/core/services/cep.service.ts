import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Address } from '../models/address.model';
import { BrasilApi } from '../models/brasilAPI.model';

@Injectable({
  providedIn: 'root',
})
export class CepService {
  private readonly API_URL = 'https://brasilapi.com.br/api/cep/v2';

  constructor(private http: HttpClient) {}

  buscarCep(cep: string): Observable<BrasilApi> {
    // Remove caracteres não numéricos antes de enviar
    const cleanCep = cep.replace(/\D/g, '');
    return this.http.get<BrasilApi>(`${this.API_URL}/${cleanCep}`);
  }
}
