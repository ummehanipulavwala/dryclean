import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-services',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './services.component.html',
    styleUrls: ['./services.component.css']
})
export class ServicesComponent {
    services = [
        { name: 'Dry Cleaning', price: '₹10 - ₹50', category: 'Cleaning' },
        { name: 'Wash & Fold', price: '₹2 / lb', category: 'Laundry' },
        { name: 'Ironing', price: '₹2 / item', category: 'Add-on' }
    ];
}
