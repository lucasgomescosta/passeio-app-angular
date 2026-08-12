import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  texto: string;
  tipo: 'sucesso' | 'erro' | 'info';
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  toasts = signal<ToastMessage[]>([]);
  private proximoId = 0;

  mostrar(texto: string, tipo: ToastMessage['tipo'] = 'info', duracaoMs = 4000) {
    const id = this.proximoId++;
    this.toasts.update((lista) => [...lista, { id, texto, tipo }]);
    setTimeout(() => this.remover(id), duracaoMs);
  }

  sucesso(texto: string) {
    this.mostrar(texto, 'sucesso');
  }

  erro(texto: string) {
    this.mostrar(texto, 'erro');
  }

  remover(id: number) {
    this.toasts.update((lista) => lista.filter((t) => t.id !== id));
  }
}
