import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth.service';

interface StatCard {
    title: string;
    value: string;
    trend: number;
    icon: string;
    color: string;
}

interface OrderItem {
    service: {
        name: string;
        price: number;
    };
    itemName: string;
    quantity: number;
    price: number;
    finalPrice: number;
    _id: string;
}

interface Order {
    _id: string;
    customer: {
        firstName: string;
        lastName: string;
        profileImage?: string;
    };
    pickupSchedule: {
        date: string;
        timeSlot: string;
    };
    items: OrderItem[];
    pickupAddress: string;
    deliveryAddress: string;
    orderStatus: string;
    totalAmount: number;
    createdAt: string;
}

@Component({
    selector: 'app-orders',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './orders.component.html',
    styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
    Math = Math;
    orders: Order[] = [];
    isLoading: boolean = true;
    error: string | null = null;
    editingOrderId: string | null = null;
    editForm: any = {};

    today: string = new Date().toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });

    stats: StatCard[] = [
        { title: 'Total Orders', value: '0', trend: 0, icon: '📦', color: '#64748b' },
        { title: 'Pending', value: '0', trend: 0, icon: '🕒', color: '#f97316' },
        { title: 'Completed', value: '0', trend: 0, icon: '✅', color: '#10b981' },
        { title: 'Revenue', value: '₹0', trend: 0, icon: '💰', color: '#a855f7' }
    ];

    constructor(private authService: AuthService) { }

    ngOnInit(): void {
        this.fetchOrders();
    }

    fetchOrders(): void {
        this.isLoading = true;
        this.error = null;
        this.authService.getOrderHistory().subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.orders = response.data;
                    this.updateStats();
                } else {
                    this.error = "Failed to load orders from server.";
                }
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error fetching orders:', err);
                this.error = "Error fetching orders. Please check your connection.";
                this.isLoading = false;
            }
        });
    }

    updateStats(): void {
        const total = this.orders.length;
        const pending = this.orders.filter(o => o.orderStatus === 'Pending').length;
        const completed = this.orders.filter(o => o.orderStatus === 'Delivered' || o.orderStatus === 'Completed').length;
        const revenue = this.orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

        this.stats[0].value = total.toLocaleString();
        this.stats[1].value = pending.toLocaleString();
        this.stats[2].value = completed.toLocaleString();
        this.stats[3].value = '₹' + revenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    getItemSummary(items: OrderItem[]): string {
        return items.map(i => `${i.itemName} (${i.quantity})`).join(', ');
    }

    formatDate(dateStr: string): string {
        // Backend returns DD-MM-YYYY via toJSON transform
        return dateStr;
    }

    startEdit(order: Order): void {
        this.editingOrderId = order._id;
        this.editForm = { ...order };
    }

    cancelEdit(): void {
        this.editingOrderId = null;
        this.editForm = {};
    }

    saveEdit(id: string): void {
        if (!id) return;

        // Clean up metadata before sending to backend
        const { _id, __v, createdAt, updatedAt, ...updateData } = this.editForm;

        this.authService.updateOrder(id, updateData).subscribe({
            next: (response) => {
                if (response.success) {
                    this.editingOrderId = null;
                    this.fetchOrders();
                } else {
                    alert('Failed to update order: ' + (response.message || 'Unknown error'));
                }
            },
            error: (err) => {
                console.error('Update failed:', err);
                const errorMsg = err.error?.message || err.message || 'Unknown error';
                alert(`Error updating order: ${errorMsg}`);
            }
        });
    }

    deleteOrder(id: string): void {
        if (!id) return;

        if (confirm('Are you sure you want to delete this order?')) {
            this.authService.deleteOrder(id).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.fetchOrders();
                    } else {
                        alert('Failed to delete order');
                    }
                },
                error: (err) => {
                    console.error('Delete failed:', err);
                    alert('Error deleting order');
                }
            });
        }
    }
}
