import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cell } from '../models/cell.model';

@Injectable({
  providedIn: 'root',
})
export class CellService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://o-alvo-api.vercel.app/cells';

  getAll(): Observable<Cell[]> {
    return this.http.get<Cell[]>(this.apiUrl);
  }

  getById(id: string): Observable<Cell> {
    return this.http.get<Cell>(`${this.apiUrl}/${id}`);
  }

  findCellsByArea(areaId: string): Observable<Cell[]> {
    return this.http.get<Cell[]>(`${this.apiUrl}/findCellsByArea/${areaId}`);
  }

  create(cellData: Partial<Cell>): Observable<Cell> {
    return this.http.post<Cell>(this.apiUrl, cellData);
  }
}
