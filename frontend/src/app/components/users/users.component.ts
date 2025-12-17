import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';
import { Pagination } from '../../models/api.model';

@Component({
    selector: 'app-users',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './users.component.html',
    styleUrl: './users.component.css'
})
export class UsersComponent implements OnInit {
    Math = Math; // Expose Math to template
    users = signal<User[]>([]);
    pagination = signal<Pagination | null>(null);
    loading = signal(true);
    search = '';

    // Modal state
    showModal = signal(false);
    modalMode = signal<'create' | 'edit'>('create');
    selectedUser = signal<User | null>(null);

    // Form data
    formData = {
        name: '',
        email: '',
        password: '',
        role: 'user' as 'admin' | 'user'
    };
    formLoading = signal(false);
    formError = signal('');

    constructor(private userService: UserService) { }

    ngOnInit(): void {
        this.loadUsers();
    }

    loadUsers(page: number = 1): void {
        this.loading.set(true);
        this.userService.getAll({ page, limit: 10, search: this.search }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.users.set(response.data.users);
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
        this.loadUsers(1);
    }

    openCreateModal(): void {
        this.modalMode.set('create');
        this.formData = { name: '', email: '', password: '', role: 'user' };
        this.formError.set('');
        this.showModal.set(true);
    }

    openEditModal(user: User): void {
        this.modalMode.set('edit');
        this.selectedUser.set(user);
        this.formData = {
            name: user.name,
            email: user.email,
            password: '',
            role: user.role
        };
        this.formError.set('');
        this.showModal.set(true);
    }

    closeModal(): void {
        this.showModal.set(false);
        this.selectedUser.set(null);
    }

    saveUser(): void {
        if (!this.formData.name || !this.formData.email) {
            this.formError.set('Please fill in all required fields');
            return;
        }

        if (this.modalMode() === 'create' && !this.formData.password) {
            this.formError.set('Password is required');
            return;
        }

        this.formLoading.set(true);
        this.formError.set('');

        if (this.modalMode() === 'create') {
            this.userService.create(this.formData).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.closeModal();
                        this.loadUsers();
                    } else {
                        this.formError.set(response.message || 'Failed to create user');
                    }
                    this.formLoading.set(false);
                },
                error: (err) => {
                    this.formError.set(err.error?.message || 'An error occurred');
                    this.formLoading.set(false);
                }
            });
        } else {
            const user = this.selectedUser();
            if (user) {
                const updateData: any = {
                    name: this.formData.name,
                    email: this.formData.email,
                    role: this.formData.role
                };

                this.userService.update(user.id, updateData).subscribe({
                    next: (response) => {
                        if (response.success) {
                            this.closeModal();
                            this.loadUsers();
                        } else {
                            this.formError.set(response.message || 'Failed to update user');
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

    deleteUser(user: User): void {
        if (confirm(`Are you sure you want to delete "${user.name}"?`)) {
            this.userService.delete(user.id).subscribe({
                next: () => {
                    this.loadUsers();
                },
                error: (err) => {
                    alert(err.error?.message || 'Failed to delete user');
                }
            });
        }
    }

    goToPage(page: number): void {
        this.loadUsers(page);
    }
}
