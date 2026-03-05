import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth.service';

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
        commissionPercentage: 10
    };

    constructor(private authService: AuthService) { }

    ngOnInit(): void {
        this.loadShops();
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
            },
            error: (err) => {
                this.error = 'Failed to load shops. Please try again later.';
                this.loading = false;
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
            commissionPercentage: 10
        };
    }

    submitShop(): void {
        if (!this.newShop.email || !this.newShop.password || !this.newShop.shopName || !this.newShop.ownerName || !this.newShop.phone) {
            alert('Please fill in all required fields (Email, Password, Owner Name, Shop Name, and Phone).');
            return;
        }

        this.isSubmitting = true;
        this.authService.adminCreateShop(this.newShop).subscribe({
            next: (response) => {
                if (response.success) {
                    alert('Shop created successfully!');
                    this.closeAddForm();
                    this.loadShops(); // Refresh the list
                } else {
                    alert(response.message || 'Error creating shop');
                }
                this.isSubmitting = false;
            },
            error: (err) => {
                console.error('Error creating shop:', err);
                alert(err.error?.message || 'Failed to create shop account');
                this.isSubmitting = false;
            }
        });
    }

    startEdit(shop: any): void {
        this.editingShopId = shop.id;
        this.editForm = { ...shop };
    }

    cancelEdit(): void {
        this.editingShopId = null;
        this.editForm = {};
    }

    saveEdit(id: string): void {
        if (!id) return;

        // Clean up metadata before sending to backend
        const { _id, __v, createdAt, updatedAt, ...updateData } = this.editForm;

        this.authService.updateShop(id, updateData).subscribe({
            next: (response) => {
                if (response.success) {
                    this.editingShopId = null;
                    this.loadShops();
                } else {
                    alert('Failed to update shop: ' + (response.message || 'Unknown error'));
                }
            },
            error: (err) => {
                console.error('Update failed:', err);
                const errorMsg = err.error?.message || err.message || 'Unknown error';
                alert(`Error updating shop: ${errorMsg}`);
            }
        });
    }

    deleteShop(id: string): void {
        if (!id) return;

        if (confirm('Are you sure you want to delete this shop?')) {
            this.authService.deleteShop(id).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.loadShops();
                    } else {
                        alert(response.message || 'Failed to delete shop');
                    }
                },
                error: (err) => {
                    console.error('Delete failed:', err);
                    alert(err.error?.message || 'Error deleting shop');
                }
            });
        }
    }
}
