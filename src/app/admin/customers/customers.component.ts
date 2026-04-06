import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth.service';
import { Router } from '@angular/router';
import { ToastService } from '../../toast.service';

@Component({
    selector: 'app-customers',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './customers.component.html',
    styleUrls: ['./customers.component.css']
})
export class CustomersComponent implements OnInit {
    customers: any[] = [];
    isLoading = true;
    error: string | null = null;
    editingCustomerId: string | null = null;
    editForm: any = {};

    constructor(
        private authService: AuthService,
        private router: Router,
        private toastService: ToastService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.fetchCustomers();
    }


    fetchCustomers(): void {
        this.isLoading = true;
        this.authService.getAllUsers().subscribe({
            next: (response) => {
                console.log('Customers API raw response:', response);
                const allUsers = response.data || [];

                this.customers = allUsers
                    .filter((u: any) => u.role === 'User')
                    .map((u: any) => {
                        const name = u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'N/A';
                        return {
                            ...u,
                            name,
                            joined: u.joined || u.createdAt || 'N/A',
                            status: u.status || 'Active'
                        };
                    });

                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching customers:', err);
                this.handleError(err);
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    startEdit(customer: any): void {
        this.editingCustomerId = customer._id;
        this.editForm = { ...customer };
    }

    cancelEdit(): void {
        this.editingCustomerId = null;
        this.editForm = {};
    }

    saveEdit(id: string): void {
        if (!id) {
            console.error('No customer ID provided for update');
            return;
        }

        // Clean up the data to send ONLY what the backend expects
        // Remove MongoDB metadata and calculated frontend fields
        const { _id, __v, joined, createdAt, updatedAt, initials, ...updateData } = this.editForm;

        // Handle name splitting if it was changed
        if (updateData.name) {
            const nameParts = updateData.name.trim().split(' ');
            updateData.firstName = nameParts[0];
            updateData.lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
        }

        console.log('Sending update for customer:', id, updateData);

        this.authService.updateUser(id, updateData).subscribe({
            next: (response) => {
                console.log('Update success:', response);
                this.toastService.success('Customer updated successfully');
                this.editingCustomerId = null;
                this.fetchCustomers(); // Reactive refresh
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Update failed. Full error:', err);
                const errorMsg = err.error?.message || err.message || 'Unknown error';
                this.toastService.error(`Failed to update customer: ${errorMsg}`);
                this.cdr.detectChanges();
            }
        });
    }

    deleteCustomer(id: string): void {
        if (!id) {
            console.error('No customer ID provided for deletion');
            return;
        }

        if (confirm('Are you sure you want to permanently delete this customer?')) {
            console.log('Deleting customer:', id);
            this.authService.deleteUser(id).subscribe({
                next: (response) => {
                    console.log('Delete success:', response);
                    this.toastService.success('Customer deleted successfully');
                    this.fetchCustomers(); // Reactive refresh
                },
                error: (err) => {
                    console.error('Delete failed. Full error:', err);
                    const errorMsg = err.error?.message || err.message || 'Unknown error';
                    this.toastService.error(`Failed to delete customer: ${errorMsg}`);
                }
            });
        }
    }

    private handleError(err: any): void {
        if (err.status === 401) {
            this.error = 'Your session has expired. Redirecting to sign-in...';
            this.authService.logout();
            setTimeout(() => this.router.navigate(['/signin']), 2000);
        } else {
            this.error = 'Failed to load data. ' + (err.error?.message || err.message);
        }
    }
}
