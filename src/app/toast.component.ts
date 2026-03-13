import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
    selector: 'app-toast',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="toast.type">
          <span class="material-symbols-outlined icon">
            {{ getIcon(toast.type) }}
          </span>
          <span class="message">{{ toast.message }}</span>
          <button class="btn-close" (click)="toastService.remove(toast.id)">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
      }
    </div>
  `,
    styles: [`
    .toast-container {
      position: fixed;
      top: 2rem;
      right: 2rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      pointer-events: none;
    }

    .toast {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 1rem;
      min-width: 300px;
      max-width: 450px;
      padding: 1rem 1.25rem;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(16px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 16px;
      box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
      animation: toastIn 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28) both;
      transition: all 0.3s ease;
    }

    @keyframes toastIn {
      from { opacity: 0; transform: translateX(50px) scale(0.9); }
      to { opacity: 1; transform: translateX(0) scale(1); }
    }

    .toast.success { border-left: 5px solid #10b981; }
    .toast.error { border-left: 5px solid #ef4444; }
    .toast.info { border-left: 5px solid #3b82f6; }
    .toast.warning { border-left: 5px solid #f59e0b; }

    .icon {
      font-size: 1.5rem;
    }

    .toast.success .icon { color: #10b981; }
    .toast.error .icon { color: #ef4444; }
    .toast.info .icon { color: #3b82f6; }
    .toast.warning .icon { color: #f59e0b; }

    .message {
      flex: 1;
      color: #1e293b;
      font-weight: 600;
      font-size: 0.95rem;
      line-height: 1.4;
    }

    .btn-close {
      background: none;
      border: none;
      color: #94a3b8;
      cursor: pointer;
      display: flex;
      padding: 2px;
      border-radius: 50%;
      transition: all 0.2s;
    }

    .btn-close:hover {
      background: rgba(0,0,0,0.05);
      color: #1e293b;
    }

    .btn-close .material-symbols-outlined {
      font-size: 1.1rem;
    }
  `]
})
export class ToastComponent {
    toastService = inject(ToastService);

    getIcon(type: string): string {
        switch (type) {
            case 'success': return 'check_circle';
            case 'error': return 'error';
            case 'warning': return 'warning';
            default: return 'info';
        }
    }
}
