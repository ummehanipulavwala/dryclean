import { Routes } from '@angular/router';
import { SigninComponent } from './signin/signin.component';

export const routes: Routes = [
    { path: '', redirectTo: 'signin', pathMatch: 'full' },
    { path: 'signin', component: SigninComponent },
    {
        path: 'admin',
        loadComponent: () => import('./admin/admin-layout/admin-layout').then(m => m.AdminLayoutComponent),
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            {
                path: 'dashboard',
                loadComponent: () => import('./admin/dashboard/dashboard').then(m => m.DashboardComponent)
            },
            {
                path: 'customers',
                loadComponent: () => import('./admin/customers/customers.component').then(m => m.CustomersComponent)
            },
            {
                path: 'shop',
                loadComponent: () => import('./admin/shop/shop.component').then(m => m.ShopComponent)
            },
            {
                path: 'orders',
                loadComponent: () => import('./admin/orders/orders.component').then(m => m.OrdersComponent)
            },
            {
                path: 'payment',
                loadComponent: () => import('./admin/payment/payment.component').then(m => m.PaymentComponent)
            },
            {
                path: 'delivery',
                loadComponent: () => import('./admin/delivery/delivery.component').then(m => m.DeliveryComponent)
            },
            {
                path: 'feedback',
                loadComponent: () => import('./admin/feedback/feedback.component').then(m => m.FeedbackComponent)
            },
            {
                path: 'services',
                loadComponent: () => import('./admin/services/services.component').then(m => m.ServicesComponent)
            },
            {
                path: 'settings',
                loadComponent: () => import('./admin/settings/settings.component').then(m => m.SettingsComponent)
            }
        ]
    }
];
