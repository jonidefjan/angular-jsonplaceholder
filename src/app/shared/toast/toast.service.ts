import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastMessage {
  id: number;
  text: string;
  type?: 'success' | 'error' | 'info';
  actionLabel?: string;
  action?: () => void;
  srText?: string; // screen-reader only descriptive text
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private messages = new BehaviorSubject<ToastMessage[]>([]);
  messages$ = this.messages.asObservable();
  private nextId = 1;

  show(
    text: string,
    type: ToastMessage['type'] = 'info',
    timeout = 3000,
    actionLabel?: string,
    action?: () => void,
    srText?: string
  ) {
    const msg: ToastMessage = { id: this.nextId++, text, type, actionLabel, action, srText };
    this.messages.next([...this.messages.value, msg]);
    if (timeout > 0) setTimeout(() => this.dismiss(msg.id), timeout);
  }

  dismiss(id: number) {
    this.messages.next(this.messages.value.filter((m) => m.id !== id));
  }
}
