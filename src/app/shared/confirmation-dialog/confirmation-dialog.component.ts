import { Component, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="isOpen()"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    >
      <div class="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full mx-4">
        <h3 class="text-lg font-bold text-gray-900 mb-2">{{ titulo() }}</h3>
        <p class="text-gray-600 mb-6">{{ mensagem() }}</p>

        <div class="flex gap-3 justify-end">
          <button
            (click)="cancelar()"
            class="px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400 transition"
          >
            Cancelar
          </button>
          <button
            (click)="confirmar()"
            class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            {{ botaoConfirmar() }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ConfirmationDialogComponent {
  isOpen = signal(false);
  titulo = input('Confirmação');
  mensagem = input('Tem certeza que deseja continuar?');
  botaoConfirmar = input('Confirmar');
  onConfirm = output<void>();

  abrir() {
    this.isOpen.set(true);
  }

  fechar() {
    this.isOpen.set(false);
  }

  confirmar() {
    this.onConfirm.emit();
    this.fechar();
  }

  cancelar() {
    this.fechar();
  }
}
