import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { Product, ProductRequest, BulkUploadResult } from '../models/product.model';
import { ApiResponse, PaginationParams } from '../models/api.model';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private readonly API_URL = `${environment.apiUrl}/products`;

    constructor(private http: HttpClient) { }

    getAll(params: PaginationParams = {}): Observable<any> {
        let httpParams = new HttpParams();

        if (params.page) httpParams = httpParams.set('page', params.page.toString());
        if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
        if (params.search) httpParams = httpParams.set('search', params.search);
        if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
        if (params.order) httpParams = httpParams.set('order', params.order);
        if (params.categoryId) httpParams = httpParams.set('categoryId', params.categoryId.toString());

        return this.http.get(this.API_URL, { params: httpParams });
    }

    getById(id: number): Observable<ApiResponse<Product>> {
        return this.http.get<ApiResponse<Product>>(`${this.API_URL}/${id}`);
    }

    create(formData: FormData): Observable<ApiResponse<Product>> {
        return this.http.post<ApiResponse<Product>>(this.API_URL, formData);
    }

    update(id: number, formData: FormData): Observable<ApiResponse<Product>> {
        return this.http.put<ApiResponse<Product>>(`${this.API_URL}/${id}`, formData);
    }

    delete(id: number): Observable<ApiResponse<null>> {
        return this.http.delete<ApiResponse<null>>(`${this.API_URL}/${id}`);
    }

    bulkUpload(file: File): Observable<ApiResponse<BulkUploadResult>> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<ApiResponse<BulkUploadResult>>(`${this.API_URL}/bulk-upload`, formData);
    }

    exportReport(format: 'csv' | 'xlsx', categoryId?: number): Observable<Blob> {
        let params = new HttpParams().set('format', format);
        if (categoryId) {
            params = params.set('categoryId', categoryId.toString());
        }

        return this.http.get(`${this.API_URL}/export`, {
            params,
            responseType: 'blob'
        });
    }

    getStats(): Observable<ApiResponse<any>> {
        return this.http.get<ApiResponse<any>>(`${this.API_URL}/stats`);
    }
}
