export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface PaginatedData<T> {
    [key: string]: T[] | Pagination;
    pagination: Pagination;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: PaginatedData<T>;
}

export interface Pagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface PaginationParams {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    order?: 'ASC' | 'DESC';
    categoryId?: number;
}
