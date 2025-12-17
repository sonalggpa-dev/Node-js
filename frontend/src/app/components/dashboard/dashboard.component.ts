import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
    stats = signal<any>(null);
    loading = signal(true);

    constructor(private productService: ProductService) { }

    ngOnInit(): void {
        this.loadStats();
    }

    loadStats(): void {
        this.productService.getStats().subscribe({
            next: (response) => {
                if (response.success) {
                    this.stats.set(response.data);
                }
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
            }
        });
    }
}
