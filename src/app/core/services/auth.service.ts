import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';// Certifique-se de ter o caminho da API aqui

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = 'https://o-alvo-api.vercel.app/auth';

  constructor(private http: HttpClient) {}

  /**
   * Realiza o login na API
   * @param credentials Objeto com email e password
   */
  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap((response) => {
        localStorage.setItem('access_token', response.token);
        localStorage.setItem('user_data', JSON.stringify(response.user));
      }),
    );
  }

  /**
   * Remove os dados de autenticação e desloga o usuário
   */
  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_data');
  }

  /**
   * Verifica se o usuário está logado (exemplo simples)
   */
  isLoggedIn(): boolean {
    return !!localStorage.getItem('access_token');
  }
}
