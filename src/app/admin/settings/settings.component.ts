import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../toast.service';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.css']
})
export class SettingsComponent {
    private toastService = inject(ToastService);
    private cdr = inject(ChangeDetectorRef);

    activeTab = 'general';
    settings = {
        systemName: 'DryClean Admin Panel',
        supportEmail: 'admin@dryclean.com',
        businessAddress: '123 Clean Street, Laundry District, Mumbai, India',
        maintenanceMode: false,
        emailNotifications: true,
        pushNotifications: true,
        twoFactorAuth: false,
        sessionTimeout: 30,
        theme: 'light',
        language: 'en'
    };

    setActiveTab(tab: string) {
        this.activeTab = tab;
    }

    saveChanges() {
        console.log('Saving settings:', this.settings);
        // Simulate API call
        setTimeout(() => {
            this.toastService.success('Settings updated successfully!');
            this.cdr.detectChanges();
        }, 500);
    }
}
