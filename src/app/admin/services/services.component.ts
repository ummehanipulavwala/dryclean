import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth.service';
import { ToastService } from '../../toast.service';

@Component({
    selector: 'app-services',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './services.component.html',
    styleUrls: ['./services.component.css']
})
export class ServicesComponent implements OnInit {
    services: any[] = [];
    showAddModal = false;
    isSubmitting = false;
    editingServiceId: string | null = null;
    editForm: any = {};

    newService = {
        name: '',
        subCategory: '',
        price: 0,
        category: '',
        description: ''
    };
    selectedFile: File | null = null;
    editFile: File | null = null;

    constructor(
        private authService: AuthService,
        private toastService: ToastService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loadServices();
    }


    loadServices(): void {
        this.authService.getAllAdminServices().subscribe({
            next: (res) => {
                this.services = res.data.services;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching services:', err);
                this.cdr.detectChanges();
            }
        });
    }


    toggleAddModal(): void {
        this.showAddModal = !this.showAddModal;
        if (!this.showAddModal) {
            this.resetForm();
        }
    }

    onFileSelected(event: any): void {
        const file = event.target.files[0];
        if (file) {
            this.selectedFile = file;
        }
    }

    onEditFileSelected(event: any): void {
        const file = event.target.files[0];
        if (file) {
            this.editFile = file;
        }
    }

    resetForm(): void {
        this.newService = {
            name: '',
            subCategory: '',
            price: 0,
            category: '',
            description: ''
        };
        this.selectedFile = null;
        this.editFile = null;
    }

    onSubmit(): void {
        if (!this.newService.name || !this.newService.category) {
            this.toastService.warning('Please fill all required fields');
            return;
        }

        this.isSubmitting = true;
        const formData = new FormData();
        formData.append('name', this.newService.name);
        formData.append('subCategory', this.newService.subCategory);
        formData.append('price', this.newService.price.toString());
        formData.append('category', this.newService.category);
        formData.append('description', this.newService.description);
        if (this.selectedFile) {
            formData.append('image', this.selectedFile);
        }

        this.authService.addService(formData).subscribe({
            next: (res) => {
                this.isSubmitting = false;
                this.toastService.success('Service added successfully');
                this.toggleAddModal();
                this.loadServices();
            },
            error: (err) => {
                this.isSubmitting = false;
                console.error('Error adding service:', err);
                this.toastService.error(err.error?.message || 'Error adding service');
            }
        });
    }

    startEdit(service: any): void {
        this.editingServiceId = service.serviceId;
        this.editForm = { ...service };
        this.editFile = null;
    }

    cancelEdit(): void {
        this.editingServiceId = null;
        this.editForm = {};
    }

    saveEdit(id: string): void {
        if (!id) return;

        const formData = new FormData();
        formData.append('name', this.editForm.serviceName);
        formData.append('subCategory', this.editForm.subCategory);
        formData.append('price', this.editForm.price.toString());
        formData.append('description', this.editForm.description);
        formData.append('category', this.editForm.category);
        if (this.editFile) {
            formData.append('image', this.editFile);
        }

        this.authService.updateService(id, formData).subscribe({
            next: () => {
                this.toastService.success('Service updated successfully');
                this.editingServiceId = null;
                this.editFile = null;
                this.loadServices();
            },
            error: (err) => {
                console.error('Update failed:', err);
                this.toastService.error(err.error?.message || 'Error updating service');
            }
        });
    }

    deleteService(id: string): void {
        if (!id) return;

        if (confirm('Are you sure you want to delete this service?')) {
            this.authService.deleteService(id).subscribe({
                next: () => {
                    this.toastService.success('Service deleted successfully');
                    this.loadServices();
                },
                error: (err) => {
                    console.error('Delete failed:', err);
                    this.toastService.error(err.error?.message || 'Error deleting service');
                }
            });
        }
    }
}
