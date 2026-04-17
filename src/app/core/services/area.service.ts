import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Area } from '../models/area.model';

@Injectable({
  providedIn: 'root',
})
export class AreaService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://o-alvo-api.vercel.app/areas';

  // Listar todas as áreas (útil para dropdowns no cadastro de User e Cell)
  getAll(): Observable<Area[]> {
    return this.http.get<Area[]>(this.apiUrl);
  }

  getById(id: string): Observable<Area> {
    return this.http.get<Area>(`${this.apiUrl}/${id}`);
  }

  create(area: Partial<Area>): Observable<Area> {
    return this.http.post<Area>(this.apiUrl, area);
  }

  update(id: string, area: Partial<Area>): Observable<Area> {
    return this.http.put<Area>(`${this.apiUrl}/${id}`, area);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
