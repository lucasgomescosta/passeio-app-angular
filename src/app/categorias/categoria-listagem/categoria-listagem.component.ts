import { Component, DestroyRef, OnInit, computed, inject, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { CategoriaService } from '../categoria.service';
import { Categoria } from '../categoria';
import { ConfirmationDialogComponent } from '../../shared/confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-categoria-listagem',
  standalone: true,
  imports: [CommonModule, FormsModule, ConfirmationDialogComponent],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-semibold text-gray-800">Lista de Categorias</h2>
        <button
          (click)="navegar('/paginas/categorias/cadastro')"
          class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          + Nova Categoria
        </button>
      </div>

      <!-- Pesquisa -->
      <div class="mb-4">
        <label for="busca" class="sr-only">Pesquisar categorias</label>
        <input
          id="busca"
          type="text"
          [ngModel]="busca()"
          (ngModelChange)="busca.set($event)"
          placeholder="Pesquisar por nome ou descrição..."
          class="w-full max-w-md px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
        />
      </div>

      <!-- Loading (skeleton) -->
      <div *ngIf="carregando()" class="bg-white rounded-lg shadow overflow-hidden animate-pulse" aria-hidden="true">
        <div class="h-10 bg-gray-200"></div>
        <div class="h-12 bg-gray-100 mx-4 my-3 rounded" *ngFor="let _ of [1, 2, 3, 4]"></div>
      </div>

      <!-- Tabela -->
      <div *ngIf="!carregando() && categorias().length > 0" class="bg-white rounded-lg shadow overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nome</th>
              <th class="px-6 py-3 text-left text-sm font-semibold text-gray-700">Descrição</th>
              <th class="px-6 py-3 text-center text-sm font-semibold text-gray-700">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let categoria of categoriasPaginadas()" class="border-b hover:bg-gray-50 transition">
              <td class="px-6 py-3 text-gray-900 font-semibold">{{ categoria.nome }}</td>
              <td class="px-6 py-3 text-gray-700">{{ categoria.descricao || '-' }}</td>
              <td class="px-6 py-3 text-center space-x-2">
                <button
                  (click)="editar(categoria.id)"
                  [attr.aria-label]="'Editar ' + categoria.nome"
                  class="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                >
                  ✏️ Editar
                </button>
                <button
                  (click)="abrirDialogExcluir(categoria)"
                  [attr.aria-label]="'Excluir ' + categoria.nome"
                  class="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                >
                  🗑️ Excluir
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Paginação -->
        <div *ngIf="categorias().length > itensPorPagina" class="flex items-center justify-between px-6 py-3 border-t bg-gray-50">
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
      <div *ngIf="!carregando() && categorias().length === 0" class="bg-white rounded-lg shadow p-8 text-center">
        <p class="text-gray-600">
          {{ busca() ? 'Nenhuma categoria encontrada para a pesquisa.' : 'Nenhuma categoria cadastrada ainda.' }}
        </p>
      </div>
    </div>

    <app-confirmation-dialog
      #confirmDialog
      titulo="Excluir Categoria"
      [mensagem]="'Tem certeza que deseja excluir ' + (categoriaSelecionada()?.nome || '') + '?'"
      botaoConfirmar="Excluir"
      (onConfirm)="confirmarExcluir()"
    ></app-confirmation-dialog>
  `,
})
export class CategoriaListagemComponent implements OnInit {
  @ViewChild('confirmDialog') confirmDialog!: ConfirmationDialogComponent;

  private destroyRef = inject(DestroyRef);

  categorias = signal<Categoria[]>([]);
  categoriaSelecionada = signal<Categoria | null>(null);
  carregando = signal(true);
  busca = signal('');

  paginaAtual = signal(1);
  itensPorPagina = 5;

  totalPaginas = computed(() => Math.max(1, Math.ceil(this.categorias().length / this.itensPorPagina)));
  paginaEfetiva = computed(() => Math.min(this.paginaAtual(), this.totalPaginas()));
  categoriasPaginadas = computed(() => {
    const inicio = (this.paginaEfetiva() - 1) * this.itensPorPagina;
    return this.categorias().slice(inicio, inicio + this.itensPorPagina);
  });

  constructor(
    private categoriaService: CategoriaService,
    private router: Router,
  ) {
    toObservable(this.busca)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((termo) => this.carregarCategorias(termo));
  }

  ngOnInit() {
    this.carregarCategorias('');
  }

  carregarCategorias(termo: string) {
    this.carregando.set(true);
    this.paginaAtual.set(1);
    const busca$ = termo ? this.categoriaService.filtrar(termo) : this.categoriaService.obterDados();
    busca$.subscribe({
      next: (dados) => {
        this.categorias.set(dados);
        this.carregando.set(false);
      },
      error: (erro) => {
        console.error('Erro ao carregar categorias:', erro);
        this.carregando.set(false);
      }
    });
  }

  irParaPagina(pagina: number) {
    this.paginaAtual.set(Math.min(Math.max(1, pagina), this.totalPaginas()));
  }

  editar(id: string | undefined) {
    if (id) {
      this.router.navigate(['/paginas/categorias/cadastro', id]);
    }
  }

  abrirDialogExcluir(categoria: Categoria) {
    this.categoriaSelecionada.set(categoria);
    this.confirmDialog.abrir();
  }

  confirmarExcluir() {
    if (this.categoriaSelecionada()?.id) {
      this.categoriaService.deletar(this.categoriaSelecionada()!.id!).subscribe({
        next: () => {
          this.carregarCategorias(this.busca());
        },
        error: (erro) => {
          console.error('Erro ao deletar categoria:', erro);
        }
      });
    }
  }

  navegar(rota: string) {
    this.router.navigate([rota]);
  }
}
