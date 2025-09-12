import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div aria-live="polite" class="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
      <div
        *ngFor="let m of toast.messages$ | async"
        role="status"
        class="px-3 py-2 rounded shadow flex items-center gap-3 max-w-xs transform transition-all duration-200 ease-out hover:scale-[1.01]"
        [ngClass]="{
          'bg-green-600 text-white': m.type === 'success',
          'bg-red-600 text-white': m.type === 'error',
          'bg-gray-800 text-white': m.type === 'info'
        }"
      >
        <div class="flex-1 flex items-center gap-3">
          <svg
            class="w-5 h-5 opacity-95"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z"
            />
          </svg>
          <span class="block font-semibold">{{ m.text }}</span>
          <span *ngIf="m.srText" class="sr-only">{{ m.srText }}</span>
        </div>
        <button
          *ngIf="m.action"
          (click)="onAction(m)"
          class="ml-2 inline-flex items-center gap-2 bg-white text-gray-800 font-semibold hover:bg-gray-100 text-sm px-3 py-1 rounded focus:outline-none focus:ring-2 focus:ring-white"
          aria-label="{{ m.actionLabel || 'Ação' }}: {{ m.text }}"
        >
          <svg
            class="w-4 h-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M3 10h4l3 8 4-16 3 8h4"
            />
          </svg>
          {{ m.actionLabel || 'Action' }}
        </button>
        <button
          (click)="toast.dismiss(m.id)"
          class="ml-2 text-sm px-2 py-1 rounded hover:bg-white hover:bg-opacity-10 focus:outline-none focus:ring-2 focus:ring-white"
          aria-label="Fechar alerta"
        >
          <svg
            class="w-4 h-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  `,
})
export class ToastComponent {
  constructor(public toast: ToastService) {}

  onAction(m: any) {
    if (m.action) {
      try {
        m.action();
      } catch (e) {
        // swallow
      }
      this.toast.dismiss(m.id);
    }
  }
}
