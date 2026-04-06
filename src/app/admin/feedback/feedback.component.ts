import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
        private authService: AuthService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.fetchFeedbacks();
    }


    fetchFeedbacks(): void {
        this.loading = true;
        this.error = null;
        this.authService.getFeedbacks().subscribe({
            next: (response: any) => {
                console.log('Feedback loaded:', response.data?.length);
                if (response.data && response.data.length > 0) {
                    console.table(response.data.map((f: any) => ({
                        _id: f._id,
                        user_object: f.userId,
                        user_name: f.userId?.name,
                        user_firstName: f.userId?.firstName,
                        comment: f.comment
                    })));
                }
                this.feedbacks = response.data || [];
                this.loading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Error fetching feedbacks:', err);
                this.error = 'Failed to load feedbacks: ' + (err.message || 'Unknown Error');
                this.loading = false;
                this.cdr.detectChanges();
            }
        });
    }
}
