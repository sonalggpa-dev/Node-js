import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrl: './login.component.css'
})
export class LoginComponent {
    email = '';
    password = '';
    loading = signal(false);
    error = signal('');

    constructor(private authService: AuthService, private router: Router) { }

    onSubmit(): void {
        if (!this.email || !this.password) {
            this.error.set('Please fill in all fields');
            return;
        }

        this.loading.set(true);
        this.error.set('');

        this.authService.login({ email: this.email, password: this.password }).subscribe({
            next: (response) => {
                if (response.success) {
                    this.router.navigate(['/dashboard']);
                } else {
                    this.error.set(response.message || 'Login failed');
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
