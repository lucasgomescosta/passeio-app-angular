import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Lugar } from './lugar';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LugarService {
  constructor(private httpClient: HttpClient) {}

  apiUrl: string = environment.apiUrl + '/lugares';

  salvar(lugar: Lugar): Observable<Lugar> {
    return this.httpClient.post<Lugar>(this.apiUrl, lugar);
  }

  obterTodos(): Observable<Lugar[]> {
    return this.httpClient.get<Lugar[]>(this.apiUrl);
  }

  obterPorId(id: string): Observable<Lugar> {
    return this.httpClient.get<Lugar>(`${this.apiUrl}/${id}`);
  }

  editar(id: string, lugar: Lugar): Observable<Lugar> {
    return this.httpClient.put<Lugar>(`${this.apiUrl}/${id}`, lugar);
  }

  deletar(id: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.apiUrl}/${id}`);
  }

  filtrar(nome: string, categoria: string): Observable<Lugar[]> {
    console.log('Filtrando lugares com nome:', nome, 'e categoria:', categoria);
    let params = new HttpParams();
    if (nome) {
      params = params.set('nome_like', nome);
    }
    if (categoria && categoria !== '-1') {
      params = params.set('categoria', categoria);
    }
    return this.httpClient.get<Lugar[]>(this.apiUrl, {
      params: params,
    });
  }
}
