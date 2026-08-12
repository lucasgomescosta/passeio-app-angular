import { Component, DestroyRef, OnInit, computed, inject, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { LugarService } from '../lugar-service';
import { Lugar } from '../lugar';
import { ConfirmationDialogComponent } from '../../shared/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-lugar-listagem',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationDialogComponent],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-800">Lista de Locais</h2>
        <button
          (click)="navegar('/paginas/lugares/cadastro')"
          class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          + Novo Local
        </button>
      </div>

      <!-- Pesquisa -->
      <div class="mb-4">
        <label for="busca" class="sr-only">Pesquisar locais</label>
        <input
          id="busca"
          type="text"
          [ngModel]="busca()"
          (ngModelChange)="busca.set($event)"
          placeholder="Pesquisar por nome, categoria ou localização..."
          class="w-full max-w-md px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
        />
      </div>

      <!-- Loading (skeleton) -->
      <div *ngIf="carregando()" class="bg-white rounded-lg shadow overflow-hidden animate-pulse" aria-hidden="true">
        <div class="h-10 bg-gray-200"></div>
        <div class="h-12 bg-gray-100 mx-4 my-3 rounded" *ngFor="let _ of [1, 2, 3, 4]"></div>
      </div>

      <!-- Tabela -->
      <div *ngIf="!carregando() && lugares().length > 0" class="bg-white rounded-lg shadow overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nome</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Categoria</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Localização</th>
              <th class="px-6 py-3 text-center text-sm font-semibold text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let lugar of lugaresPaginados()" class="border-b hover:bg-gray-50 transition">
              <td class="px-6 py-3 text-gray-900">{{ lugar.nome }}</td>
              <td class="px-6 py-3 text-gray-700">{{ lugar.categoria }}</td>
              <td class="px-6 py-3 text-gray-700">{{ lugar.localizacao }}</td>
              <td class="px-6 py-3 text-center space-x-2">
                <button
                  (click)="editar(lugar.id)"
                  [attr.aria-label]="'Editar ' + lugar.nome"
                  class="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                >
                  ✏️ Editar
                </button>
                <button
                  (click)="abrirDialogExcluir(lugar)"
                  [attr.aria-label]="'Excluir ' + lugar.nome"
                  class="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                >
                  🗑️ Excluir
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Paginação -->
        <div *ngIf="lugares().length > itensPorPagina" class="flex items-center justify-between px-6 py-3 border-t bg-gray-50">
          <p class="text-sm text-gray-600">Página {{ paginaEfetiva() }} de {{ totalPaginas() }}</p>
          <div class="flex gap-2">
            <button
              (click)="irParaPagina(paginaEfetiva() - 1)"
              [disabled]="paginaEfetiva() === 1"
              class="px-3 py-1 border rounded text-sm disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              (click)="irParaPagina(paginaEfetiva() + 1)"
              [disabled]="paginaEfetiva() === totalPaginas()"
              class="px-3 py-1 border rounded text-sm disabled:opacity-40"
            >
              Próxima
            </button>
          </div>
        </div>
      </div>

      <!-- Sem dados -->
      <div *ngIf="!carregando() && lugares().length === 0" class="bg-white rounded-lg shadow p-8 text-center">
        <p class="text-gray-600">
          {{ busca() ? 'Nenhum local encontrado para a pesquisa.' : 'Nenhum local cadastrado ainda.' }}
        </p>
      </div>
    </div>

    <app-confirmation-dialog
      #confirmDialog
      titulo="Excluir Local"
      [mensagem]="'Tem certeza que deseja excluir ' + (lugarSelecionado()?.nome || '') + '?'"
      botaoConfirmar="Excluir"
      (onConfirm)="confirmarExcluir()"
    ></app-confirmation-dialog>
  `,
})
export class LugarListagemComponent implements OnInit {
  @ViewChild('confirmDialog') confirmDialog!: ConfirmationDialogComponent;

  private destroyRef = inject(DestroyRef);

  lugares = signal<Lugar[]>([]);
  lugarSelecionado = signal<Lugar | null>(null);
  carregando = signal(true);
  busca = signal('');

  paginaAtual = signal(1);
  itensPorPagina = 5;

  totalPaginas = computed(() => Math.max(1, Math.ceil(this.lugares().length / this.itensPorPagina)));
  paginaEfetiva = computed(() => Math.min(this.paginaAtual(), this.totalPaginas()));
  lugaresPaginados = computed(() => {
    const inicio = (this.paginaEfetiva() - 1) * this.itensPorPagina;
    return this.lugares().slice(inicio, inicio + this.itensPorPagina);
  });

  constructor(
    private lugarService: LugarService,
    private router: Router,
  ) {
    toObservable(this.busca)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((termo) => this.carregarLugares(termo));
  }

  ngOnInit() {
    this.carregarLugares('');
  }

  carregarLugares(termo: string) {
    this.carregando.set(true);
    this.paginaAtual.set(1);
    const busca$ = termo ? this.lugarService.filtrar(termo, '') : this.lugarService.obterTodos();
    busca$.subscribe({
      next: (dados) => {
        this.lugares.set(dados);
        this.carregando.set(false);
      },
      error: (erro) => {
        console.error('Erro ao carregar lugares:', erro);
        this.carregando.set(false);
      }
    });
  }

  irParaPagina(pagina: number) {
    this.paginaAtual.set(Math.min(Math.max(1, pagina), this.totalPaginas()));
  }

  editar(id: string | undefined) {
    if (id) {
      this.router.navigate(['/paginas/lugares/cadastro', id]);
    }
  }

  abrirDialogExcluir(lugar: Lugar) {
    this.lugarSelecionado.set(lugar);
    this.confirmDialog.abrir();
  }

  confirmarExcluir() {
    if (this.lugarSelecionado()?.id) {
      this.lugarService.deletar(this.lugarSelecionado()!.id!).subscribe({
        next: () => {
          this.carregarLugares(this.busca());
        },
        error: (erro) => {
          console.error('Erro ao deletar lugar:', erro);
        }
      });
    }
  }

  navegar(rota: string) {
    this.router.navigate([rota]);
  }
}
