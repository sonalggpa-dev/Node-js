import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category.service';
import { Product, BulkUploadResult } from '../../models/product.model';
import { Category } from '../../models/category.model';
import { Pagination } from '../../models/api.model';
import { environment } from '@environments/environment';

@Component({
    selector: 'app-products',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './products.component.html',
    styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit {
    Math = Math; // Expose Math to template
    products = signal<Product[]>([]);
    categories = signal<Category[]>([]);
    pagination = signal<Pagination | null>(null);
    loading = signal(true);

    // Filters
    search = '';
    selectedCategoryId: number | null = null;
    sortBy = 'createdAt';
    sortOrder: 'ASC' | 'DESC' = 'DESC';

    // Modal state
    showModal = signal(false);
    modalMode = signal<'create' | 'edit'>('create');
    selectedProduct = signal<Product | null>(null);

    // Bulk upload modal
    showBulkModal = signal(false);
    bulkFile: File | null = null;
    bulkLoading = signal(false);
    bulkResult = signal<BulkUploadResult | null>(null);

    // Export state
    exporting = signal(false);

    // Form data
    formData = {
        name: '',
        description: '',
        price: 0,
        stock: 0,
        categoryId: 0
    };
    selectedImage: File | null = null;
    imagePreview: string | null = null;
    formLoading = signal(false);
    formError = signal('');

    apiUrl = environment.apiUrl.replace('/api', '');

    constructor(
        private productService: ProductService,
        private categoryService: CategoryService
    ) { }

    ngOnInit(): void {
        this.loadCategories();
        this.loadProducts();
    }

    loadCategories(): void {
        this.categoryService.getAllActive().subscribe({
            next: (response) => {
                if (response.success) {
                    this.categories.set(response.data);
                }
            }
        });
    }

    loadProducts(page: number = 1): void {
        this.loading.set(true);

        const params: any = {
            page,
            limit: 10,
            search: this.search,
            sortBy: this.sortBy,
            order: this.sortOrder
        };

        if (this.selectedCategoryId) {
            params.categoryId = this.selectedCategoryId;
        }

        this.productService.getAll(params).subscribe({
            next: (response) => {
                if (response.success) {
                    this.products.set(response.data.products);
                    this.pagination.set(response.data.pagination);
                }
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
            }
        });
    }

    onSearch(): void {
        this.loadProducts(1);
    }

    onCategoryFilter(): void {
        this.loadProducts(1);
    }

    onSort(field: string): void {
        if (this.sortBy === field) {
            this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
        } else {
            this.sortBy = field;
            this.sortOrder = 'ASC';
        }
        this.loadProducts(1);
    }

    openCreateModal(): void {
        this.modalMode.set('create');
        this.formData = { name: '', description: '', price: 0, stock: 0, categoryId: 0 };
        this.selectedImage = null;
        this.imagePreview = null;
        this.formError.set('');
        this.showModal.set(true);
    }

    openEditModal(product: Product): void {
        this.modalMode.set('edit');
        this.selectedProduct.set(product);
        this.formData = {
            name: product.name,
            description: product.description || '',
            price: product.price,
            stock: product.stock,
            categoryId: product.categoryId
        };
        this.selectedImage = null;
        this.imagePreview = product.image ? this.apiUrl + product.image : null;
        this.formError.set('');
        this.showModal.set(true);
    }

    closeModal(): void {
        this.showModal.set(false);
        this.selectedProduct.set(null);
    }

    onImageSelect(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            this.selectedImage = input.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                this.imagePreview = e.target?.result as string;
            };
            reader.readAsDataURL(this.selectedImage);
        }
    }

    saveProduct(): void {
        if (!this.formData.name || !this.formData.price || !this.formData.categoryId) {
            this.formError.set('Please fill in all required fields');
            return;
        }

        this.formLoading.set(true);
        this.formError.set('');

        const formData = new FormData();
        formData.append('name', this.formData.name);
        formData.append('description', this.formData.description);
        formData.append('price', this.formData.price.toString());
        formData.append('stock', this.formData.stock.toString());
        formData.append('categoryId', this.formData.categoryId.toString());

        if (this.selectedImage) {
            formData.append('image', this.selectedImage);
        }

        if (this.modalMode() === 'create') {
            this.productService.create(formData).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.closeModal();
                        this.loadProducts();
                    } else {
                        this.formError.set(response.message || 'Failed to create product');
                    }
                    this.formLoading.set(false);
                },
                error: (err) => {
                    this.formError.set(err.error?.message || 'An error occurred');
                    this.formLoading.set(false);
                }
            });
        } else {
            const product = this.selectedProduct();
            if (product) {
                this.productService.update(product.id, formData).subscribe({
                    next: (response) => {
                        if (response.success) {
                            this.closeModal();
                            this.loadProducts();
                        } else {
                            this.formError.set(response.message || 'Failed to update product');
                        }
                        this.formLoading.set(false);
                    },
                    error: (err) => {
                        this.formError.set(err.error?.message || 'An error occurred');
                        this.formLoading.set(false);
                    }
                });
            }
        }
    }

    deleteProduct(product: Product): void {
        if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
            this.productService.delete(product.id).subscribe({
                next: () => {
                    this.loadProducts();
                },
                error: (err) => {
                    alert(err.error?.message || 'Failed to delete product');
                }
            });
        }
    }

    // Bulk upload
    openBulkModal(): void {
        this.bulkFile = null;
        this.bulkResult.set(null);
        this.showBulkModal.set(true);
    }

    closeBulkModal(): void {
        this.showBulkModal.set(false);
    }

    onBulkFileSelect(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            this.bulkFile = input.files[0];
        }
    }

    uploadBulk(): void {
        if (!this.bulkFile) return;

        this.bulkLoading.set(true);
        this.bulkResult.set(null);

        this.productService.bulkUpload(this.bulkFile).subscribe({
            next: (response) => {
                if (response.success) {
                    this.bulkResult.set(response.data);
                    this.loadProducts();
                }
                this.bulkLoading.set(false);
            },
            error: (err) => {
                this.bulkResult.set({
                    total: 0,
                    success: 0,
                    failed: 1,
                    errors: [{ row: 0, error: err.error?.message || 'Upload failed' }]
                });
                this.bulkLoading.set(false);
            }
        });
    }

    // Export
    exportReport(format: 'csv' | 'xlsx'): void {
        this.exporting.set(true);

        this.productService.exportReport(format, this.selectedCategoryId || undefined).subscribe({
            next: (blob) => {
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `products_report.${format}`;
                a.click();
                window.URL.revokeObjectURL(url);
                this.exporting.set(false);
            },
            error: () => {
                alert('Failed to export report');
                this.exporting.set(false);
            }
        });
    }

    goToPage(page: number): void {
        this.loadProducts(page);
    }

    getImageUrl(image: string | undefined): string {
        return image ? this.apiUrl + image : '';
    }
}
