import {
  Component,
  EventEmitter,
  Input,
  Output,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="presentation"
    >
      <div
        #dialog
        class="bg-white rounded shadow-lg max-w-md w-full p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
      >
        <h2 id="confirm-title" class="text-lg font-semibold mb-2">{{ title }}</h2>
        <p class="text-sm mb-4">{{ message }}</p>
        <div class="flex justify-end gap-2">
          <button (click)="cancel.emit()" class="px-3 py-1 rounded bg-gray-200">Cancelar</button>
          <button (click)="confirm.emit()" class="px-3 py-1 rounded bg-red-600 text-white">
            Excluir
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmModalComponent {
  @Input() title = 'Confirmar';
  @Input() message = 'Deseja continuar?';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @ViewChild('dialog') dialog?: ElementRef<HTMLElement>;

  private prevActive: Element | null = null;
  private keyHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.cancel.emit();
    if (e.key === 'Tab') this.maintainFocus(e);
  };

  ngAfterViewInit() {
    this.prevActive = document.activeElement;
    document.addEventListener('keydown', this.keyHandler);
    setTimeout(() => {
      const first = this.dialog?.nativeElement.querySelector('button');
      (first as HTMLElement | null)?.focus?.();
    }, 0);
  }

  ngOnDestroy() {
    document.removeEventListener('keydown', this.keyHandler);
    try {
      (this.prevActive as HTMLElement | null)?.focus?.();
    } catch {}
  }

  private maintainFocus(e: KeyboardEvent) {
    const container = this.dialog?.nativeElement;
    if (!container) return;
    const focusable = Array.from(
      container.querySelectorAll<HTMLElement>(
        `button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])`
      )
    ).filter((el) => !el.hasAttribute('disabled'));
    if (focusable.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      last.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === last) {
      first.focus();
      e.preventDefault();
    }
  }
}
