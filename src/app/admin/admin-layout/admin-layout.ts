import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterOutlet, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../theme.service';
import { AuthService } from '../../auth.service';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css']
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  themeService = inject(ThemeService);
  authService = inject(AuthService);
  router = inject(Router);

  searchQuery = '';
  searchResults: any = null;
  showResults = false;
  isSearching = false;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.performSearch(query);
    });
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
      },
      error: (err) => {
        console.error('Search failed:', err);
        this.isSearching = false;
      }
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = null;
    this.showResults = false;
    this.isSearching = false;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/signin']);
  }
}


