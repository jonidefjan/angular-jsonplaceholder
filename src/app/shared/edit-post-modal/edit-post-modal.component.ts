import {
  Component,
  EventEmitter,
  Input,
  Output,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  ViewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Post } from '../../core/models/post.model';

@Component({
  selector: 'app-edit-post-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="presentation"
    >
      <div
        #dialog
        class="bg-white rounded shadow-lg max-w-lg w-full p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
      >
        <h2 class="text-lg font-semibold mb-2">Editar Post</h2>
        <form (ngSubmit)="onSubmit()" #formEl>
          <label class="block mb-2">
            <span id="edit-title" class="text-sm">Título</span>
            <input
              #firstInput
              [(ngModel)]="draft.title"
              name="title"
              class="w-full border p-2 mt-1"
            />
          </label>

          <label class="block mb-2">
            <span class="text-sm">Corpo</span>
            <textarea
              [(ngModel)]="draft.body"
              name="body"
              rows="6"
              class="w-full border p-2 mt-1"
            ></textarea>
          </label>

          <div class="flex justify-end gap-2">
            <button type="button" (click)="cancel.emit()" class="px-3 py-1 rounded bg-gray-200">
              Cancelar
            </button>
            <button type="submit" class="px-3 py-1 rounded bg-blue-600 text-white">Salvar</button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class EditPostModalComponent implements AfterViewInit, OnDestroy {
  @Input() post: Post | null = null;
  @Output() save = new EventEmitter<Post>();
  @Output() cancel = new EventEmitter<void>();
  @ViewChild('firstInput', { read: ElementRef }) firstInput?: ElementRef<HTMLInputElement>;
  @ViewChild('dialog') dialog?: ElementRef<HTMLElement>;

  draft: Post = { userId: 0, id: 0, title: '', body: '' };

  private prevActive: Element | null = null;

  private keyHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') this.cancel.emit();
    if (e.key === 'Tab') this.maintainFocus(e);
  };

  ngAfterViewInit() {
    this.prevActive = document.activeElement;
    document.addEventListener('keydown', this.keyHandler);
    setTimeout(() => this.firstInput?.nativeElement.focus(), 0);
  }

  ngOnDestroy() {
    document.removeEventListener('keydown', this.keyHandler);
    try {
      (this.prevActive as HTMLElement | null)?.focus?.();
    } catch {}
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['post'] && this.post) this.draft = { ...this.post };
  }

  private maintainFocus(e: KeyboardEvent) {
    const container = this.dialog?.nativeElement;
    if (!container) return;
    const focusable = Array.from(
      container.querySelectorAll<HTMLElement>(
        `a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])`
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

  onSubmit() {
    if (!this.post) return;
    this.save.emit({ ...this.draft });
  }
}
