import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth.service';
import { ToastService } from '../../toast.service';

@Component({
    selector: 'app-shop',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './shop.component.html',
    styleUrls: ['./shop.component.css']
})
export class ShopComponent implements OnInit {
    shops: any[] = [];
    loading = true;
    error = '';
    editingShopId: string | null = null;
    editForm: any = {};
    allServices: any[] = [];

    // Details Modal State
    viewingShop: any = null;
    viewingServiceDetail: any = null;

    // Edit Shop Modal State
    isEditingShop = false;

    // Add Shop Form State
    isAddingShop = false;
    isSubmitting = false;
    newShop = {
        email: '',
        password: '',
        ownerName: '',
        phone: '',
        shopName: '',
        shopAddress: '',
        pincode: '',
        location: '',
        commissionPercentage: 10,
        services: [] as string[]
    };

    constructor(
        private authService: AuthService,
        private toastService: ToastService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.loadShops();
        this.loadAllServices();
    }


    loadAllServices(): void {
        this.authService.getAllAdminServices().subscribe({
            next: (res) => {
                this.allServices = res.data.services;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching services:', err);
                this.cdr.detectChanges();
            }
        });
    }

    loadShops(): void {
        this.loading = true;
        this.authService.getAdminShops().subscribe({
            next: (response) => {
                if (response.success) {
                    this.shops = response.data;
                } else {
                    this.error = response.message || 'Failed to fetch shops';
                }
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                this.error = 'Failed to load shops. Please try again later.';
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }

    showAddForm(): void {
        this.isAddingShop = true;
        this.resetForm();
    }

    closeAddForm(): void {
        this.isAddingShop = false;
    }

    resetForm(): void {
        this.newShop = {
            email: '',
            password: '',
            ownerName: '',
            phone: '',
            shopName: '',
            shopAddress: '',
            pincode: '',
            location: '',
            commissionPercentage: 10,
            services: []
        };
    }

    toggleService(serviceId: string, target: 'new' | 'edit'): void {
        const targetList = target === 'new' ? this.newShop.services : this.editForm.services;
        const index = targetList.indexOf(serviceId);
        if (index > -1) {
            targetList.splice(index, 1);
        } else {
            targetList.push(serviceId);
        }
    }

    isServiceSelected(serviceId: string, target: 'new' | 'edit'): boolean {
        const targetList = target === 'new' ? this.newShop.services : this.editForm.services;
        return targetList?.includes(serviceId);
    }

    submitShop(): void {
        if (!this.newShop.email || !this.newShop.password || !this.newShop.shopName || !this.newShop.ownerName || !this.newShop.phone) {
            this.toastService.warning('Please fill in all required fields');
            return;
        }

        this.isSubmitting = true;
        this.authService.adminCreateShop(this.newShop).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success('Shop created successfully!');
                    this.closeAddForm();
                    this.loadShops();
                } else {
                    this.toastService.error(response.message || 'Error creating shop');
                }
                this.isSubmitting = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error creating shop:', err);
                this.toastService.error(err.error?.message || 'Failed to create shop account');
                this.isSubmitting = false;
                this.cdr.detectChanges();
            }
        });
    }

    startEdit(shop: any): void {
        this.editingShopId = shop.id || shop._id;
        this.editForm = {
            ...shop,
            services: shop.services ? shop.services.map((s: any) => s.serviceId?._id || s.serviceId || s._id || s.id || s) : []
        };
        this.isEditingShop = true;
    }

    cancelEdit(): void {
        this.isEditingShop = false;
        this.editingShopId = null;
        this.editForm = {};
    }

    viewShopDetails(shop: any): void {
        this.viewingShop = shop;
    }

    closeViewDetails(): void {
        this.viewingShop = null;
    }

    openServiceDetail(service: any): void {
        this.viewingServiceDetail = service;
    }

    closeServiceDetail(): void {
        this.viewingServiceDetail = null;
    }

    getServicesArray(services: any): string[] {
        if (!services) return [];
        if (Array.isArray(services)) return services;
        if (typeof services === 'string') return services.split(',').map(s => s.trim());
        return [String(services)];
    }

    saveEdit(): void {
        const id = this.editingShopId;
        if (!id) return;

        // Clean up metadata before sending to backend
        const { _id, __v, createdAt, updatedAt, ...updateData } = this.editForm;

        this.authService.updateShop(id, updateData).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success('Shop updated successfully!');
                    this.cancelEdit();
                    this.loadShops();
                } else {
                    this.toastService.error('Failed to update shop: ' + (response.message || 'Unknown error'));
                }
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Update failed:', err);
                const errorMsg = err.error?.message || err.message || 'Unknown error';
                this.toastService.error(`Error updating shop: ${errorMsg}`);
                this.cdr.detectChanges();
            }
        });
    }

    getImageUrl(imagePath: string): string {
        if (!imagePath || imagePath === 'null' || imagePath === 'undefined') {
            return 'images/service_icon.png'; // Fallback icon path 
        }
        if (imagePath.startsWith('http')) return imagePath;
        const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
        return `http://localhost:3000/${cleanPath}`;
    }

    deleteShop(id: string): void {
        if (!id) return;

        if (confirm('Are you sure you want to delete this shop?')) {
            this.authService.deleteShop(id).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.toastService.success('Shop deleted successfully!');
                        this.loadShops();
                    } else {
                        this.toastService.error(response.message || 'Failed to delete shop');
                    }
                },
                error: (err) => {
                    console.error('Delete failed:', err);
                    this.toastService.error(err.error?.message || 'Error deleting shop');
                }
            });
        }
    }
}
