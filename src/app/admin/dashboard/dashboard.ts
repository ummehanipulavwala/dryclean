import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth.service';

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

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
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
  popularServices: any[] = [];

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.authService.getDashboardStats().subscribe({
      next: (res) => {
        const data = res.data;
        // Overview Stats
        this.stats = [
          { title: 'Total Orders', value: data.overview.orders, trend: 0, icon: '📦', color: '#6366f1' },
          { title: 'Revenue', value: `₹${data.overview.revenue.toLocaleString()}`, trend: 0, icon: '💰', color: '#10b981' },
          { title: 'Total Shops', value: data.overview.shops, trend: 0, icon: '🏪', color: '#f59e0b' },
          { title: 'Active Services', value: data.overview.services, trend: 0, icon: '⚙️', color: '#a855f7' }
        ];

        // Recent Orders (Strictly limit to 5)
        this.recentOrders = (data.recentOrders || []).slice(0, 5);

        // Popular Services
        this.popularServices = data.popularServices || [];

        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading dashboard stats:', err);
        this.isLoading = false;
      }
    });
  }
}
