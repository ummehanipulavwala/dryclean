import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth.service';

@Component({
    selector: 'app-feedback',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './feedback.component.html',
    styleUrls: ['./feedback.component.css']
})
export class FeedbackComponent implements OnInit {
    feedbacks: any[] = [];
    loading: boolean = true;
    error: string | null = null;

    constructor(
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        this.fetchFeedbacks();
    }

    fetchFeedbacks(): void {
        this.loading = true;
        this.authService.getFeedbacks().subscribe({
            next: (response: any) => {
                console.log('Feedbacks refreshed:', response);
                this.feedbacks = response.data || [];
                this.loading = false;
            },
            error: (err) => {
                console.error('Error fetching feedbacks:', err);
                this.error = 'Failed to load feedbacks.';
                this.loading = false;
            }
        });
    }
}
