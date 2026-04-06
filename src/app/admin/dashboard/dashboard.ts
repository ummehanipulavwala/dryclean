import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth.service';
import { forkJoin } from 'rxjs';

interface StatCard {
  title: string;
  value: string | number;
  trend: number;
  icon: string;
  color: string;
}

interface Order {
  id: string;
  customer: string;
  service: string;
  status: string;
  amount: string;
  date: string;
}

import { RouterLink, RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  Math = Math;
  today = new Date();
  isLoading = true;

  stats: StatCard[] = [
    { title: 'Total Orders', value: '0', trend: 0, icon: '📦', color: '#6366f1' },
    { title: 'Revenue', value: '₹0', trend: 0, icon: '💰', color: '#10b981' },
    { title: 'Total Shops', value: '0', trend: 0, icon: '🏪', color: '#f59e0b' },
    { title: 'Active Services', value: '0', trend: 0, icon: '⚙️', color: '#a855f7' }
  ];

  recentOrders: Order[] = [];
  shopsData: any[] = [];

  constructor(
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading = true;
    
    // Fetch both stats and shops in parallel
    forkJoin({
      stats: this.authService.getDashboardStats(),
      shops: this.authService.getAdminShops()
    }).subscribe({
      next: (res) => {
        const statsData = res.stats.data;
        const shopsData = res.shops.data || [];

        // Overview Stats
        this.stats = [
          { title: 'Total Orders', value: statsData.overview.orders, trend: 0, icon: '📦', color: '#6366f1' },
          { title: 'Revenue', value: `₹${statsData.overview.revenue.toLocaleString()}`, trend: 0, icon: '💰', color: '#10b981' },
          { title: 'Delivery Personnel', value: statsData.overview.deliveryPersons || 0, trend: 0, icon: '🚚', color: '#0ea5e9' },
          { title: 'Total Shops', value: statsData.overview.shops, trend: 0, icon: '🏪', color: '#f59e0b' }
        ];

        // Recent Orders (Strictly limit to 5)
        this.recentOrders = (statsData.recentOrders || []).slice(0, 5);

        // Shop Registry Data (Limit to 6 for space)
        this.shopsData = shopsData.slice(0, 6).map((s: any) => ({
            name: s.shopName,
            owner: s.ownerName,
            location: s.location || 'N/A',
            id: s._id || s.id,
            status: s.status || 'Active'
        }));

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading dashboard data:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
