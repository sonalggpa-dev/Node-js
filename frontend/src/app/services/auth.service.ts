import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '@environments/environment';
import { User, LoginRequest, RegisterRequest, AuthResponse } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly API_URL = environment.apiUrl;
    private readonly TOKEN_KEY = 'auth_token';
    private readonly USER_KEY = 'auth_user';

    private currentUser = signal<User | null>(null);
    private isLoggedIn = signal<boolean>(false);

    user = computed(() => this.currentUser());
    loggedIn = computed(() => this.isLoggedIn());

    constructor(private http: HttpClient, private router: Router) {
        this.loadUserFromStorage();
    }

    private loadUserFromStorage(): void {
        const token = localStorage.getItem(this.TOKEN_KEY);
        const userJson = localStorage.getItem(this.USER_KEY);

        if (token && userJson) {
            try {
                const user = JSON.parse(userJson);
                this.currentUser.set(user);
                this.isLoggedIn.set(true);
            } catch {
                this.logout();
            }
        }
    }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, credentials).pipe(
            tap(response => {
                if (response.success) {
                    this.handleAuthSuccess(response);
                }
            })
        );
    }

    register(data: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, data).pipe(
            tap(response => {
                if (response.success) {
                    this.handleAuthSuccess(response);
                }
            })
        );
    }

    private handleAuthSuccess(response: AuthResponse): void {
        localStorage.setItem(this.TOKEN_KEY, response.data.token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.data.user));
        this.currentUser.set(response.data.user);
        this.isLoggedIn.set(true);
    }

    logout(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        this.currentUser.set(null);
        this.isLoggedIn.set(false);
        this.router.navigate(['/login']);
    }

    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    getProfile(): Observable<any> {
        return this.http.get(`${this.API_URL}/auth/profile`);
    }

    updatePassword(currentPassword: string, newPassword: string): Observable<any> {
        return this.http.put(`${this.API_URL}/auth/password`, { currentPassword, newPassword });
    }
}
