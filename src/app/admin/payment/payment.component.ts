import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth.service';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-payment',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './payment.component.html',
    styleUrls: ['./payment.component.css']
})
export class PaymentComponent implements OnInit {
    payments: any[] = [];
    isLoading: boolean = true;
    error: string | null = null;
    selectedPayment: any = null;
    isDetailsModalOpen = false;

    // Search and Filter
    searchQuery: string = '';
    statusFilter: string = 'All';
    settlementFilter: string = 'All';

    constructor(
        private authService: AuthService,
        private cdr: ChangeDetectorRef
    ) { }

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
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching payments:', err);
                this.error = "Error fetching payments. Please try again.";
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    get filteredPayments() {
        return this.payments.filter(pay => {
            const matchesSearch = !this.searchQuery ||
                (pay.shopId?.shopName?.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
                (`${pay.userId?.firstName} ${pay.userId?.lastName}`.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
                (pay.orderId?._id?.toString().slice(-6).includes(this.searchQuery));

            const matchesStatus = this.statusFilter === 'All' || pay.paymentStatus === this.statusFilter;
            const matchesSettlement = this.settlementFilter === 'All' || pay.settlementStatus === this.settlementFilter;

            return matchesSearch && matchesStatus && matchesSettlement;
        });
    }

    onStatusChange(payment: any, newStatus: string): void {
        this.authService.updateSettlementStatus(payment._id, newStatus).subscribe({
            next: (res: any) => {
                payment.settlementStatus = newStatus;
                // Sync paymentStatus locally when settled
                if (newStatus === 'Settled') {
                    payment.paymentStatus = 'Collected';
                }
                console.log('Status updated:', res.message);
            },
            error: (err) => {
                console.error('Error updating status:', err);
                const errorMsg = err.error?.message || err.message || 'Server error';
                alert(`Failed to update settlement status: ${errorMsg}`);
                // Revert or refresh to ensure UI state matches server
                this.fetchPayments();
            }
        });
    }

    onDelete(id: string): void {
        if (confirm('Are you sure you want to delete this payment record? This action cannot be undone.')) {
            this.authService.deletePayment(id).subscribe({
                next: () => {
                    this.payments = this.payments.filter(p => p._id !== id);
                },
                error: (err) => {
                    console.error('Error deleting payment:', err);
                    alert('Failed to delete payment record. It might be linked to other data.');
                }
            });
        }
    }

    viewDetails(payment: any) {
        this.selectedPayment = payment;
        this.isDetailsModalOpen = true;
    }

    closeDetails(): void {
        this.isDetailsModalOpen = false;
        this.selectedPayment = null;
    }

    getUserAvatar(user: any): string {
        if (!user || !user.profileImage) {
            return 'assets/default-avatar.png';
        }
        // Check if profileImage is already a full URL or starts with /
        const imgPath = user.profileImage.startsWith('/') ? user.profileImage : '/' + user.profileImage;
        return `http://localhost:3000${imgPath}`;
    }
}

