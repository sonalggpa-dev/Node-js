import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services/category.service';
import { Category } from '../../models/category.model';
import { Pagination } from '../../models/api.model';

@Component({
    selector: 'app-categories',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './categories.component.html',
    styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
    Math = Math; // Expose Math to template
    categories = signal<Category[]>([]);
    pagination = signal<Pagination | null>(null);
    loading = signal(true);
    search = '';

    // Modal state
    showModal = signal(false);
    modalMode = signal<'create' | 'edit'>('create');
    selectedCategory = signal<Category | null>(null);

    // Form data
    formData = {
        name: '',
        description: ''
    };
    formLoading = signal(false);
    formError = signal('');

    constructor(private categoryService: CategoryService) { }

    ngOnInit(): void {
        this.loadCategories();
    }

    loadCategories(page: number = 1): void {
        this.loading.set(true);
        this.categoryService.getAll({ page, limit: 10, search: this.search }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.categories.set(response.data.categories);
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
        this.loadCategories(1);
    }

    openCreateModal(): void {
        this.modalMode.set('create');
        this.formData = { name: '', description: '' };
        this.formError.set('');
        this.showModal.set(true);
    }

    openEditModal(category: Category): void {
        this.modalMode.set('edit');
        this.selectedCategory.set(category);
        this.formData = {
            name: category.name,
            description: category.description || ''
        };
        this.formError.set('');
        this.showModal.set(true);
    }

    closeModal(): void {
        this.showModal.set(false);
        this.selectedCategory.set(null);
    }

    saveCategory(): void {
        if (!this.formData.name) {
            this.formError.set('Category name is required');
            return;
        }

        this.formLoading.set(true);
        this.formError.set('');

        if (this.modalMode() === 'create') {
            this.categoryService.create(this.formData).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.closeModal();
                        this.loadCategories();
                    } else {
                        this.formError.set(response.message || 'Failed to create category');
                    }
                    this.formLoading.set(false);
                },
                error: (err) => {
                    this.formError.set(err.error?.message || 'An error occurred');
                    this.formLoading.set(false);
                }
            });
        } else {
            const category = this.selectedCategory();
            if (category) {
                this.categoryService.update(category.id, this.formData).subscribe({
                    next: (response) => {
                        if (response.success) {
                            this.closeModal();
                            this.loadCategories();
                        } else {
                            this.formError.set(response.message || 'Failed to update category');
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

    deleteCategory(category: Category): void {
        if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
            this.categoryService.delete(category.id).subscribe({
                next: () => {
                    this.loadCategories();
                },
                error: (err) => {
                    alert(err.error?.message || 'Failed to delete category');
                }
            });
        }
    }

    goToPage(page: number): void {
        this.loadCategories(page);
    }
}
