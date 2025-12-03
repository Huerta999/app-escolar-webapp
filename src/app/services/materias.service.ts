import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { FacadeService } from './facade.service';

export interface Materia {
  id?: number;
  nrc: string;
  nombre: string;
  seccion: string;
  dias: string[];
  hora_inicio: string;
  hora_fin: string;
  salon: string;
  programa_educativo: string;
  profesor_id: number;
  creditos: number;
}

@Injectable({
  providedIn: 'root'
})
export class MateriasService {

  private baseUrl = `${environment.url_api}/materias/`;

  constructor(
    private http: HttpClient,
    private facadeService: FacadeService
  ) { }

  private getHeaders(): HttpHeaders {
    const token = this.facadeService.getSessionToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    });
  }

  listar(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl, { headers: this.getHeaders() });
  }

  obtener(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}?id=${id}`, {
      headers: this.getHeaders()
    });
  }

  crear(materia: Materia): Observable<any> {
    return this.http.post<any>(this.baseUrl, materia, {
      headers: this.getHeaders()
    });
  }

  actualizar(id: number, materia: Materia): Observable<any> {
    const body = { ...materia, id };
    return this.http.put<any>(this.baseUrl, body, {
      headers: this.getHeaders()
    });
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}?id=${id}`, {
      headers: this.getHeaders()
    });
  }

  verificarNrc(nrc: string): Observable<{ existe: boolean }> {
    return this.http.get<{ existe: boolean }>(
      `${this.baseUrl}verificar-nrc/${nrc}/`,
      { headers: this.getHeaders() }
    );
  }
}
