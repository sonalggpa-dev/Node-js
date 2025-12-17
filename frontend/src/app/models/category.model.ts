export interface Category {
    id: number;
    uniqueId: string;
    name: string;
    description?: string;
    isActive: boolean;
    productCount?: number;
    createdAt: string;
    updatedAt: string;
}

export interface CategoryRequest {
    name: string;
    description?: string;
}
