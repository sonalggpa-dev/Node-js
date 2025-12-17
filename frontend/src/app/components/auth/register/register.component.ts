import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './register.component.html',
    styleUrl: './register.component.css'
})
export class RegisterComponent {
    name = '';
    email = '';
    password = '';
    confirmPassword = '';
    loading = signal(false);
    error = signal('');

    constructor(private authService: AuthService, private router: Router) { }

    onSubmit(): void {
        if (!this.name || !this.email || !this.password) {
            this.error.set('Please fill in all fields');
            return;
        }

        if (this.password !== this.confirmPassword) {
            this.error.set('Passwords do not match');
            return;
        }

        if (this.password.length < 6) {
            this.error.set('Password must be at least 6 characters');
            return;
        }

        this.loading.set(true);
        this.error.set('');

        this.authService.register({
            name: this.name,
            email: this.email,
            password: this.password
        }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.router.navigate(['/dashboard']);
                } else {
                    this.error.set(response.message || 'Registration failed');
                }
                this.loading.set(false);
            },
            error: (err) => {
                this.error.set(err.error?.message || 'An error occurred. Please try again.');
                this.loading.set(false);
            }
        });
    }
}
