import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { RouterLink, RouterOutlet, RouterLinkActive, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../theme.service';
import { AuthService } from '../../auth.service';
import { Subject, debounceTime, distinctUntilChanged, takeUntil, forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule, RouterModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  themeService = inject(ThemeService);
  authService = inject(AuthService);
  router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  searchQuery = '';
  searchResults: any = null;
  showResults = false;
  isSearching = false;

  private NOTIFICATIONS_LAST_SEEN_KEY = 'admin_last_seen_notif';

  // Notification State
  showNotifications = false;
  notifications: any[] = [];
  unreadCount = 0;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    // Search subject subscription
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.performSearch(query);
    });

    // Initial notifications fetch
    this.fetchNotifications();

    // Polling for new notifications every 60 seconds
    setInterval(() => {
      this.fetchNotifications(true);
    }, 60000);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearchChange(query: string): void {
    if (!query.trim()) {
      this.clearSearch();
      return;
    }
    this.showResults = true;
    this.searchSubject.next(query);
  }

  performSearch(query: string): void {
    if (!query.trim()) return;

    this.isSearching = true;
    this.authService.globalSearch(query).subscribe({
      next: (res) => {
        this.searchResults = res.data;
        this.isSearching = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Search failed:', err);
        this.isSearching = false;
        this.cdr.detectChanges();
      }
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = null;
    this.showResults = false;
    this.isSearching = false;
  }

  // --- Notification Methods ---

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.unreadCount = 0; // Mark as "seen" when opening dropdown

      // Persist the mostly recent notification ID as "seen"
      if (this.notifications.length > 0) {
        localStorage.setItem(this.NOTIFICATIONS_LAST_SEEN_KEY, this.notifications[0].id);
      }
    }
  }

  fetchNotifications(silent = false): void {
    // Fetch both orders and payments to create a notification list
    forkJoin({
      orders: this.authService.getOrderHistory(),
      payments: this.authService.getAllPayments()
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res: any) => {
        const orderData = res.orders.data || [];
        const paymentData = res.payments.data || [];

        const formattedNotifications: any[] = [];

        // Format Orders
        orderData.slice(0, 5).forEach((o: any) => {
          const customerName = this.formatUserName(o.customer);
          formattedNotifications.push({
            id: o._id,
            type: 'Order',
            title: `New Order #${o._id.toString().slice(-6)}`,
            message: `Customer: ${customerName}`,
            time: o.createdAt || new Date().toISOString(),
            icon: 'receipt_long',
            route: '/admin/orders'
          });
        });

        // Format Payments
        paymentData.slice(0, 5).forEach((p: any) => {
          const userName = this.formatUserName(p.userId);
          formattedNotifications.push({
            id: p._id,
            type: 'Payment',
            title: `Payment Received: ₹${p.finalAmount}`,
            message: `From: ${userName}`,
            time: p.createdAt || new Date().toISOString(),
            icon: 'payments',
            route: '/admin/payment'
          });
        });

        // Sort by time descending
        const newNotifications = formattedNotifications.sort((a, b) =>
          new Date(b.time).getTime() - new Date(a.time).getTime()
        ).slice(0, 8);

        // Logic for unread badge: Only count if IDs are brand new and dropdown is closed
        if (!silent && !this.showNotifications) {
          const lastSeenId = localStorage.getItem(this.NOTIFICATIONS_LAST_SEEN_KEY);

          if (!lastSeenId) {
            // If it's the very first time, we can show them all or 0. 
            // Let's show current list as unread if it's really the first time we ever saw them.
            this.unreadCount = newNotifications.length;
          } else {
            // Count how many are newer than the last seen ID
            const lastSeenIndex = newNotifications.findIndex(n => n.id === lastSeenId);
            if (lastSeenIndex === -1) {
              // lastSeenId not found in the recent list (too old or first time)
              // If it's not the same as the current latest, then something is new.
              if (newNotifications.length > 0 && newNotifications[0].id !== lastSeenId) {
                this.unreadCount = newNotifications.length;
              } else {
                this.unreadCount = 0;
              }
            } else {
              // Everything before lastSeenIndex is new
              this.unreadCount = lastSeenIndex;
            }
          }
        } else if (this.showNotifications) {
          this.unreadCount = 0;
          // Also update lastSeenId since they are seeing them now
          if (newNotifications.length > 0) {
            localStorage.setItem(this.NOTIFICATIONS_LAST_SEEN_KEY, newNotifications[0].id);
          }
        }

        this.notifications = newNotifications;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to fetch notifications:', err);
      }
    });
  }

  formatUserName(user: any): string {
    if (!user) return 'Walk-in Customer';
    if (user.name) return user.name;
    const first = user.firstName || '';
    const last = user.lastName || '';
    const combined = `${first} ${last}`.trim();
    return combined || user.email || 'N/A';
  }

  getRelativeTime(timestamp: string): string {
    const time = new Date(timestamp);
    if (isNaN(time.getTime())) return 'Recently';

    const now = new Date();
    const diffInMs = now.getTime() - time.getTime();
    const diffInMins = Math.floor(diffInMs / 60000);

    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;

    const diffInHours = Math.floor(diffInMins / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    return time.toLocaleDateString();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/signin']);
  }
}


