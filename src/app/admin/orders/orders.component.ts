import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth.service';
import { ToastService } from '../../toast.service';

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
    deliveryPersonName: any;
    deliveryPerson?: any;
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
    isNotified?: boolean;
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
    deliveryPersons: any[] = [];
    selectedDeliveryPersonIds: { [key: string]: string } = {};
    isAssigning: { [key: string]: boolean } = {};
    notifiedStatus: { [key: string]: boolean } = {};

    today: string = new Date().toLocaleDateString('en-US', {
        weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
    });

    stats: StatCard[] = [
        { title: 'Total Orders', value: '0', trend: 0, icon: '📦', color: '#64748b' },
        { title: 'Pending', value: '0', trend: 0, icon: '🕒', color: '#f97316' },
        { title: 'Completed', value: '0', trend: 0, icon: '✅', color: '#10b981' },
        { title: 'Revenue', value: '₹0', trend: 0, icon: '💰', color: '#a855f7' }
    ];

    constructor(
        private authService: AuthService,
        private toastService: ToastService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.fetchOrders();
        this.fetchDeliveryPersons();
    }


    fetchOrders(silent = false): void {
        if (!silent) {
            this.isLoading = true;
        }
        this.error = null;
        this.authService.getOrderHistory().subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.orders = response.data;
                    this.updateStats();
                } else {
                    this.error = "Failed to load orders from server.";
                }
                if (!silent) {
                    this.isLoading = false;
                }
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching orders:', err);
                if (!silent) {
                    this.error = "Error fetching orders. Please check your connection.";
                    this.isLoading = false;
                }
                this.cdr.detectChanges();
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

        const originalOrder = this.orders.find(o => o._id === id);
        if (!originalOrder) return;

        const updateData = JSON.parse(JSON.stringify(this.editForm));

        // 1. Remove metadata
        delete updateData._id;
        delete updateData.__v;
        delete updateData.createdAt;
        delete updateData.updatedAt;

        // 2. Remove items (non-editable here)
        delete updateData.items;

        // 3. Extract IDs for references
        if (updateData.customer && typeof updateData.customer === 'object') {
            updateData.customer = updateData.customer._id;
        }
        if (updateData.shop && typeof updateData.shop === 'object') {
            updateData.shop = updateData.shop._id;
        }

        // 4. Handle Date formatting
        if (updateData.pickupSchedule && updateData.pickupSchedule.date) {
            const dateStr = updateData.pickupSchedule.date;
            const parts = dateStr.split('-');
            if (parts.length === 3 && parts[2].length === 4) {
                updateData.pickupSchedule.date = `${parts[2]}-${parts[1]}-${parts[0]}`;
            }
        }

        const finalizeUpdate = () => {
            this.authService.updateOrder(id, updateData).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.toastService.success('Order saved');
                        this.editingOrderId = null;
                        this.fetchOrders();
                    } else {
                        this.toastService.error('Update failed: ' + (response.message || 'Unknown error'));
                    }
                },
                error: (err) => {
                    console.error('Update failed:', err);
                    this.toastService.error(`Error saving order: ${err.error?.message || err.message}`);
                }
            });
        };

        // Check if customer name changed
        const customerForm = this.editForm.customer;
        const nameChanged = customerForm && (
            customerForm.firstName !== originalOrder.customer.firstName ||
            customerForm.lastName !== originalOrder.customer.lastName
        );

        if (nameChanged && customerForm._id) {
            this.authService.updateUser(customerForm._id, {
                firstName: customerForm.firstName,
                lastName: customerForm.lastName
            }).subscribe({
                next: () => {
                    console.log('Customer name persistent update successful');
                    finalizeUpdate();
                },
                error: (err) => {
                    console.error('Customer update failed:', err);
                    finalizeUpdate(); // Still try to update the order status
                }
            });
        } else {
            finalizeUpdate();
        }
    }

    deleteOrder(id: string): void {
        if (!id) return;

        if (confirm('Are you sure you want to delete this order?')) {
            this.authService.deleteOrder(id).subscribe({
                next: (response) => {
                    if (response.success) {
                        this.toastService.success('Order deleted successfully');
                        this.fetchOrders();
                    } else {
                        this.toastService.error('Failed to delete order');
                    }
                },
                error: (err) => {
                    console.error('Delete failed:', err);
                    this.toastService.error('Error deleting order');
                }
            });
        }
    }

    fetchDeliveryPersons(): void {
        this.authService.getAllDeliveryPersons().subscribe({
            next: (response) => {
                if (response.success && response.data) {
                    this.deliveryPersons = response.data.filter((p: any) => p.status === 'Active');
                }
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching delivery persons:', err);
                this.cdr.detectChanges();
            }
        });
    }

    onAssignDelivery(orderId: string): void {
        const deliveryPersonId = this.selectedDeliveryPersonIds[orderId];
        if (!deliveryPersonId) {
            this.toastService.error('Please select a delivery person');
            return;
        }

        this.isAssigning[orderId] = true;
        this.authService.assignDelivery(orderId, deliveryPersonId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success('Delivery person assigned and notified');
                    this.fetchOrders();
                } else {
                    this.toastService.error(response.message || 'Assignment failed');
                    this.isAssigning[orderId] = false;
                }
            },
            error: (err) => {
                console.error('Assignment error:', err);
                this.toastService.error('Error assigning delivery person');
                this.isAssigning[orderId] = false;
            }
        });
    }

    // Called when clicking Notify on an already-assigned order
    onNotifyDelivery(order: Order): void {
        const orderId = order._id;
        // The backend model uses 'deliveryPerson' which gives us the ObjectId
        const deliveryPersonId = order.deliveryPerson?._id || order.deliveryPerson;
        if (!deliveryPersonId) {
            this.toastService.error('No delivery person assigned to this order');
            return;
        }

        this.isAssigning[orderId] = true;
        this.authService.assignDelivery(orderId, deliveryPersonId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.toastService.success('Delivery person notified successfully');
                    this.fetchOrders(true); // Refresh data from backend
                } else {
                    this.toastService.error(response.message || 'Notification failed');
                }
                this.isAssigning[orderId] = false;
            },
            error: (err) => {
                console.error('Notify error:', err);
                this.toastService.error('Error notifying delivery person');
                this.isAssigning[orderId] = false;
            }
        });
    }
}
