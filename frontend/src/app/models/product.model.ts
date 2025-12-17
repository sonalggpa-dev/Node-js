import { Category } from './category.model';

export interface Product {
    id: number;
    uniqueId: string;
    name: string;
    description?: string;
    price: number;
    image?: string;
    stock: number;
    categoryId: number;
    category?: Category;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ProductRequest {
    name: string;
    description?: string;
    price: number;
    categoryId: number;
    stock?: number;
}

export interface BulkUploadResult {
    total: number;
    success: number;
    failed: number;
    errors: Array<{
        row: number;
        error: string;
    }>;
}
