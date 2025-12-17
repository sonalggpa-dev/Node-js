import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { Category, CategoryRequest } from '../models/category.model';
import { ApiResponse, PaginationParams } from '../models/api.model';

@Injectable({
    providedIn: 'root'
})
export class CategoryService {
    private readonly API_URL = `${environment.apiUrl}/categories`;

    constructor(private http: HttpClient) { }

    getAll(params: PaginationParams = {}): Observable<any> {
        let httpParams = new HttpParams();

        if (params.page) httpParams = httpParams.set('page', params.page.toString());
        if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params.search) httpParams = httpParams.set('search', params.search);

        return this.http.get(this.API_URL, { params: httpParams });
    }

    getAllActive(): Observable<ApiResponse<Category[]>> {
        return this.http.get<ApiResponse<Category[]>>(`${this.API_URL}?all=true`);
    }

    getById(id: number): Observable<ApiResponse<Category>> {
        return this.http.get<ApiResponse<Category>>(`${this.API_URL}/${id}`);
    }

    create(category: CategoryRequest): Observable<ApiResponse<Category>> {
        return this.http.post<ApiResponse<Category>>(this.API_URL, category);
    }

    update(id: number, category: Partial<CategoryRequest>): Observable<ApiResponse<Category>> {
        return this.http.put<ApiResponse<Category>>(`${this.API_URL}/${id}`, category);
    }

    delete(id: number): Observable<ApiResponse<null>> {
        return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`);
    }
}
