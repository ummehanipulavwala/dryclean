import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private readonly THEME_KEY = 'theme-preference';
    theme = signal<'light' | 'dark'>(this.getStoredTheme());

    constructor() {
        this.applyTheme(this.theme());
    }

    toggleTheme() {
        const newTheme = this.theme() === 'light' ? 'dark' : 'light';
        this.theme.set(newTheme);
        localStorage.setItem(this.THEME_KEY, newTheme);
        this.applyTheme(newTheme);
    }

    private getStoredTheme(): 'light' | 'dark' {
        const stored = localStorage.getItem(this.THEME_KEY);
        if (stored === 'light' || stored === 'dark') {
            return stored;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    private applyTheme(theme: 'light' | 'dark') {
        if (theme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }
}
