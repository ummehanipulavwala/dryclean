import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface StatCard {
  title: string;
  value: string;
  trend: number;
  icon: string;
  color: string;
}

interface Order {
  id: string;
  customer: string;
  service: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Delivered';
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
export class DashboardComponent {
  Math = Math;
  today = new Date();

  stats: StatCard[] = [
    { title: 'Total Orders', value: '1,284', trend: 12.5, icon: '📦', color: '#6366f1' },
    { title: 'Revenue', value: '₹8,492', trend: 8.2, icon: '💰', color: '#10b981' },
    { title: 'New Customers', value: '156', trend: -3.1, icon: '👥', color: '#f59e0b' },
    { title: 'Active Services', value: '24', trend: 0.5, icon: '⚙️', color: '#a855f7' }
  ];

  recentOrders: Order[] = [
    { id: '8291', customer: 'John Doe', service: 'Dry Cleaning', status: 'Delivered', amount: '₹42.00', date: '2 mins ago' },
    { id: '8290', customer: 'Sarah Smith', service: 'Wash & Fold', status: 'In Progress', amount: '₹18.50', date: '15 mins ago' },
    { id: '8289', customer: 'Mike Ross', service: 'Ironing', status: 'Pending', amount: '₹12.00', date: '45 mins ago' },
    { id: '8288', customer: 'Emma Watson', service: 'Dry Cleaning', status: 'Completed', amount: '₹65.00', date: '1 hour ago' },
    { id: '8287', customer: 'Harvey Specter', service: 'Suits Care', status: 'In Progress', amount: '₹120.00', date: '3 hours ago' }
  ];

  popularServices = [
    { name: 'Dry Cleaning', count: 450, percent: 85 },
    { name: 'Wash & Fold', count: 320, percent: 65 },
    { name: 'Suits Care', count: 180, percent: 40 },
    { name: 'Steam Ironing', count: 140, percent: 30 }
  ];
}
