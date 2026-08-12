import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm" aria-live="polite">
      <div
        *ngFor="let toast of toastService.toasts()"
        class="px-4 py-3 rounded shadow-lg text-sm text-white flex items-start justify-between gap-3"
        [ngClass]="{
          'bg-green-600': toast.tipo === 'sucesso',
          'bg-red-600': toast.tipo === 'erro',
          'bg-blue-600': toast.tipo === 'info'
        }"
        role="alert"
      >
        <span>{{ toast.texto }}</span>
        <button
          (click)="toastService.remover(toast.id)"
          aria-label="Fechar notificação"
          class="font-bold leading-none"
        >
          ×
        </button>
      </div>
    </div>
  `,
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
