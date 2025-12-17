import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { User } from '../models/user.model';
import { ApiResponse, PaginationParams } from '../models/api.model';

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private readonly API_URL = `${environment.apiUrl}/users`;

    constructor(private http: HttpClient) { }

    getAll(params: PaginationParams = {}): Observable<any> {
        let httpParams = new HttpParams();

        if (params.page) httpParams = httpParams.set('page', params.page.toString());
        if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params.search) httpParams = httpParams.set('search', params.search);

        return this.http.get(this.API_URL, { params: httpParams });
    }

    getById(id: number): Observable<ApiResponse<User>> {
        return this.http.get<ApiResponse<User>>(`${this.API_URL}/${id}`);
    }

    create(user: Partial<User> & { password: string }): Observable<ApiResponse<User>> {
        return this.http.post<ApiResponse<User>>(this.API_URL, user);
    }

    update(id: number, user: Partial<User>): Observable<ApiResponse<User>> {
        return this.http.put<ApiResponse<User>>(`${this.API_URL}/${id}`, user);
    }

    delete(id: number): Observable<ApiResponse<null>> {
        return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`);
    }
}
