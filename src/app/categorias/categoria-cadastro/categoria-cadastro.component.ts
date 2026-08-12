import { ChangeDetectorRef, Component, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CategoriaService } from '../categoria.service';
import { Categoria } from '../categoria';
import { ComponenteComFormulario } from '../../shared/unsaved-changes.guard';

@Component({
  selector: 'app-categoria-cadastro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">
      <div class="bg-white rounded-lg shadow p-6 max-w-2xl">
        <form #form="ngForm" (ngSubmit)="salvar(form)">
          <!-- Nome -->
          <div class="mb-4">
            <label for="nome" class="block text-gray-700 font-semibold mb-2">Nome da Categoria *</label>
            <input
              id="nome"
              type="text"
              [(ngModel)]="categoria.nome"
              #nomeCtrl="ngModel"
              name="nome"
              required
              [attr.aria-invalid]="nomeCtrl.invalid && nomeCtrl.touched"
              [ngClass]="nomeCtrl.invalid && nomeCtrl.touched ? 'border-red-500' : 'border-gray-300'"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:border-blue-500"
              placeholder="Ex: Monumentos"
            />
            <p *ngIf="nomeCtrl.invalid && nomeCtrl.touched" class="text-red-600 text-sm mt-1">
              Informe o nome da categoria.
            </p>
          </div>

          <!-- Descrição -->
          <div class="mb-4">
            <label for="descricao" class="block text-gray-700 font-semibold mb-2">Descrição</label>
            <textarea
              id="descricao"
              [(ngModel)]="categoria.descricao"
              name="descricao"
              rows="4"
              class="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              placeholder="Adicione uma descrição da categoria..."
            ></textarea>
          </div>

          <!-- Botões -->
          <div class="flex gap-4">
            <button
              type="submit"
              [disabled]="carregando()"
              class="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
            >
              {{ carregando() ? 'Salvando...' : 'Salvar' }}
            </button>
            <button
              type="button"
              (click)="cancelar()"
              aria-label="Cancelar e voltar para a listagem de categorias"
              class="bg-gray-400 text-white px-6 py-2 rounded hover:bg-gray-500 transition"
            >
              Cancelar
            </button>
          </div>

          <!-- Mensagens -->
          <div *ngIf="mensagem()" [ngClass]="classMensagem()" class="mt-4 p-4 rounded" role="alert">
            {{ mensagem() }}
          </div>
        </form>
      </div>
    </div>
  `,
})
export class CategoriaCadastroComponent implements OnInit, ComponenteComFormulario {
  @ViewChild('form') form?: NgForm;

  categoria: Categoria = {
    id: '',
    nome: '',
    descricao: ''
  };

  carregando = signal(false);
  mensagem = signal('');
  tipoMensagem = signal<'sucesso' | 'erro'>('sucesso');
  editando = signal(false);
  salvoComSucesso = signal(false);

  constructor(
    private categoriaService: CategoriaService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.verificarEdicao();
  }

  formularioAlterado(): boolean {
    return !!this.form?.dirty && !this.salvoComSucesso();
  }

  verificarEdicao() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editando.set(true);
      this.categoriaService.obterPorId(id).subscribe({
        next: (dados) => {
          this.categoria = dados;
          this.cdr.detectChanges();
        },
        error: (erro) => {
          console.error('Erro ao carregar categoria:', erro);
          this.mostrarMensagem('Erro ao carregar a categoria', 'erro');
        }
      });
    }
  }

  salvar(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.mostrarMensagem('Por favor, preencha o campo obrigatório', 'erro');
      return;
    }

    this.carregando.set(true);

    const operacao = this.editando()
      ? this.categoriaService.editar(this.categoria.id!, this.categoria)
      : this.categoriaService.salvar(this.categoria);

    operacao.subscribe({
      next: () => {
        this.salvoComSucesso.set(true);
        this.mostrarMensagem(
          this.editando() ? 'Categoria atualizada com sucesso!' : 'Categoria cadastrada com sucesso!',
          'sucesso'
        );
        setTimeout(() => {
          this.router.navigate(['/paginas/categorias/listagem']);
        }, 1500);
      },
      error: (erro) => {
        console.error('Erro ao salvar categoria:', erro);
        this.mostrarMensagem('Erro ao salvar a categoria', 'erro');
        this.carregando.set(false);
      }
    });
  }

  cancelar() {
    this.router.navigate(['/paginas/categorias/listagem']);
  }

  mostrarMensagem(msg: string, tipo: 'sucesso' | 'erro') {
    this.mensagem.set(msg);
    this.tipoMensagem.set(tipo);
    setTimeout(() => {
      this.mensagem.set('');
      this.carregando.set(false);
    }, 3000);
  }

  classMensagem() {
    return this.tipoMensagem() === 'sucesso'
      ? 'bg-green-100 text-green-700 border border-green-400'
      : 'bg-red-100 text-red-700 border border-red-400';
  }
}
