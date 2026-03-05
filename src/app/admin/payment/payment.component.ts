import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth.service';

@Component({
    selector: 'app-payment',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './payment.component.html',
    styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
    payments: any[] = [];
    isLoading: boolean = true;
    error: string | null = null;

    constructor(private authService: AuthService) { }

    ngOnInit(): void {
        this.fetchPayments();
    }

    fetchPayments() {
        this.isLoading = true;
        this.authService.getAllPayments().subscribe({
            next: (response) => {
                console.log('Payments fetched:', response);
                if (response.success && response.data) {
                    this.payments = response.data;
                } else {
                    this.error = "Failed to load payments format from server.";
                }
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error fetching payments:', err);
                this.error = "Error fetching payments. Please try again.";
                this.isLoading = false;
            }
        });
    }

    viewDetails(payment: any) {
        console.log('Viewing payment details:', payment);
    }
}
