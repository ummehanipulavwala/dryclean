import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth.service';
import { ToastService } from '../../toast.service';

interface StatCard {
    title: string;
    value: string;
    icon: string;
    color: string;
}

interface DeliveryPerson {
    _id: string;
    deliveryId: string;
    name: string;
    phone: string;
    email?: string;
    profileImage?: string;
    status: string;
    assignedOrders: number;
    completedDeliveries: number;
    rating: number;
    joinedDate: string;
}

@Component({
    selector: 'app-delivery',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './delivery.component.html',
    styleUrls: ['./delivery.component.css']
})
export class DeliveryComponent implements OnInit {
    deliveryPersons: DeliveryPerson[] = [];
    isLoading: boolean = true;
    error: string | null = null;

    // UI State
    showAddModal: boolean = false;
    isRefreshing: boolean = false;
    isSubmitting: boolean = false;
    editingId: string | null = null;

    // Form Data
    formData: any = {
        name: '',
        phone: '',
        email: '',
        status: 'Active'
    };
    selectedFile: File | null = null;
    imagePreview: string | null = null;

    stats: StatCard[] = [
        { title: 'Total Personnel', value: '0', icon: 'groups', color: '#6366f1' },
        { title: 'Active', value: '0', icon: 'check_circle', color: '#10b981' },
        { title: 'Inactive', value: '0', icon: 'pause_circle', color: '#f43f5e' }
    ];

    constructor(
        private authService: AuthService,
        private toastService: ToastService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.fetchDeliveryPersons();
    }

    fetchDeliveryPersons(): void {
        this.isLoading = true;
        this.error = null;
        this.authService.getAllDeliveryPersons().subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.deliveryPersons = response.data;
                    this.updateStats();
                    if (this.isRefreshing) {
                        this.toastService.success('Data synced successfully');
                    }
                } else {
                    this.error = "Failed to load delivery personnel.";
                }
                this.isLoading = false;
                this.isRefreshing = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching delivery personnel:', err);
                this.error = "Error connecting to server.";
                this.isLoading = false;
                this.isRefreshing = false;
                this.cdr.detectChanges();
            }
        });
    }

    updateStats(): void {
        const total = this.deliveryPersons.length;
        const active = this.deliveryPersons.filter(p => p.status === 'Active').length;
        const inactive = total - active;

        this.stats[0].value = total.toString();
        this.stats[1].value = active.toString();
        this.stats[2].value = inactive.toString();
    }

    openAddModal(): void {
        this.editingId = null;
        this.formData = { name: '', phone: '', email: '', status: 'Active' };
        this.selectedFile = null;
        this.imagePreview = null;
        this.showAddModal = true;
    }

    editPerson(person: DeliveryPerson): void {
        this.editingId = person._id;
        this.formData = {
            name: person.name,
            phone: person.phone,
            email: person.email || '',
            status: person.status
        };
        this.imagePreview = person.profileImage ? `http://localhost:3000${person.profileImage}` : null;
        this.showAddModal = true;
    }

    closeModal(): void {
        this.showAddModal = false;
    }

    onFileSelected(event: any): void {
        const file = event.target.files[0];
        if (file) {
            this.selectedFile = file;
            const reader = new FileReader();
            reader.onload = (e: any) => this.imagePreview = e.target.result;
            reader.readAsDataURL(file);
        }
    }

    submitForm(): void {
        if (!this.formData.name || !this.formData.phone) {
            this.toastService.error('Name and Phone are required');
            return;
        }

        this.isSubmitting = true;

        const data = new FormData();
        data.append('name', this.formData.name);
        data.append('phone', this.formData.phone);
        data.append('email', this.formData.email);
        data.append('status', this.formData.status);
        if (this.selectedFile) {
            data.append('profileImage', this.selectedFile);
        }

        const request = this.editingId
            ? this.authService.updateDeliveryPerson(this.editingId, data)
            : this.authService.createDeliveryPerson(data);

        request.subscribe({
            next: (res) => {
                if (res.success) {
                    this.toastService.success(this.editingId ? 'Updated successfully' : 'Created successfully');
                    this.closeModal();
                    this.fetchDeliveryPersons(); // Refresh list without reload
                } else {
                    this.toastService.error(res.message || 'Operation failed');
                    this.isSubmitting = false;
                }
            },
            error: (err) => {
                this.toastService.error(err.error?.message || 'Server error');
                this.isSubmitting = false;
            }
        });
    }

    deletePerson(id: string): void {
        if (confirm('Are you sure you want to remove this delivery person?')) {
            this.authService.deleteDeliveryPerson(id).subscribe({
                next: (res) => {
                    if (res.success) {
                        this.toastService.success('Deleted successfully');
                        this.fetchDeliveryPersons(); // Refresh list without reload
                    }
                },
                error: (err) => this.toastService.error('Delete failed')
            });
        }
    }
}
