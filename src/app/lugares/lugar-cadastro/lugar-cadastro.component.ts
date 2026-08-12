import { ChangeDetectorRef, Component, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LugarService } from '../lugar-service';
import { CategoriaService } from '../../categorias/categoria.service';
import { Lugar } from '../lugar';
import { Categoria } from '../../categorias/categoria';
import { ComponenteComFormulario } from '../../shared/unsaved-changes.guard';

@Component({
  selector: 'app-lugar-cadastro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-6">

      <div class="bg-white rounded-lg shadow p-6 max-w-2xl">
        <form #form="ngForm" (ngSubmit)="salvar(form)">
          <!-- Nome -->
          <div class="mb-4">
            <label for="nome" class="block text-gray-700 font-semibold mb-2">Nome do Local *</label>
            <input
              id="nome"
              type="text"
              [(ngModel)]="lugar.nome"
              #nomeCtrl="ngModel"
              name="nome"
              required
              [attr.aria-invalid]="nomeCtrl.invalid && nomeCtrl.touched"
              [ngClass]="nomeCtrl.invalid && nomeCtrl.touched ? 'border-red-500' : 'border-gray-300'"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:border-blue-500"
              placeholder="Ex: Cristo Redentor"
            />
            <p *ngIf="nomeCtrl.invalid && nomeCtrl.touched" class="text-red-600 text-sm mt-1">
              Informe o nome do local.
            </p>
          </div>

          <!-- Categoria -->
          <div class="mb-4">
            <label for="categoria" class="block text-gray-700 font-semibold mb-2">Categoria *</label>
            <select
              id="categoria"
              [(ngModel)]="lugar.categoria"
              #categoriaCtrl="ngModel"
              name="categoria"
              required
              [attr.aria-invalid]="categoriaCtrl.invalid && categoriaCtrl.touched"
              [ngClass]="categoriaCtrl.invalid && categoriaCtrl.touched ? 'border-red-500' : 'border-gray-300'"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:border-blue-500"
            >
              <option value="">Selecione uma categoria</option>
              <option *ngFor="let cat of categorias()" [value]="cat.nome">
                {{ cat.nome }}
              </option>
            </select>
            <p *ngIf="categoriaCtrl.invalid && categoriaCtrl.touched" class="text-red-600 text-sm mt-1">
              Selecione uma categoria.
            </p>
          </div>

          <!-- Localização -->
          <div class="mb-4">
            <label for="localizacao" class="block text-gray-700 font-semibold mb-2">Localização *</label>
            <input
              id="localizacao"
              type="text"
              [(ngModel)]="lugar.localizacao"
              #localizacaoCtrl="ngModel"
              name="localizacao"
              required
              [attr.aria-invalid]="localizacaoCtrl.invalid && localizacaoCtrl.touched"
              [ngClass]="localizacaoCtrl.invalid && localizacaoCtrl.touched ? 'border-red-500' : 'border-gray-300'"
              class="w-full px-4 py-2 border rounded focus:outline-none focus:border-blue-500"
              placeholder="Ex: Rio de Janeiro, RJ"
            />
            <p *ngIf="localizacaoCtrl.invalid && localizacaoCtrl.touched" class="text-red-600 text-sm mt-1">
              Informe a localização do local.
            </p>
          </div>

          <!-- Avaliação -->
          <div class="mb-4">
            <label for="avaliacao" class="block text-gray-700 font-semibold mb-2">Avaliação</label>
            <select
              id="avaliacao"
              [(ngModel)]="lugar.avaliacao"
              name="avaliacao"
              class="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            >
              <option [ngValue]="undefined">Sem avaliação</option>
              <option *ngFor="let nota of [1, 2, 3, 4, 5]" [ngValue]="nota">{{ '⭐'.repeat(nota) }} ({{ nota }})</option>
            </select>
          </div>

          <!-- Descrição -->
          <div class="mb-4">
            <label for="descricao" class="block text-gray-700 font-semibold mb-2">Descrição</label>
            <textarea
              id="descricao"
              [(ngModel)]="lugar.descricao"
              name="descricao"
              rows="4"
              class="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              placeholder="Adicione uma descrição do local..."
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
              aria-label="Cancelar e voltar para a listagem de locais"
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
export class LugarCadastroComponent implements OnInit, ComponenteComFormulario {
  @ViewChild('form') form?: NgForm;

  lugar: Lugar = {
    id: '',
    nome: '',
    categoria: '',
    localizacao: '',
    descricao: ''
  };

  categorias = signal<Categoria[]>([]);
  carregando = signal(false);
  mensagem = signal('');
  tipoMensagem = signal<'sucesso' | 'erro'>('sucesso');
  editando = signal(false);
  salvoComSucesso = signal(false);

  constructor(
    private lugarService: LugarService,
    private categoriaService: CategoriaService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.carregarCategorias();
    this.verificarEdicao();
  }

  formularioAlterado(): boolean {
    return !!this.form?.dirty && !this.salvoComSucesso();
  }

  carregarCategorias() {
    this.categoriaService.obterDados().subscribe({
      next: (dados) => {
        this.categorias.set(dados);
      },
      error: (erro) => {
        console.error('Erro ao carregar categorias:', erro);
      }
    });
  }

  verificarEdicao() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.editando.set(true);
      this.lugarService.obterPorId(id).subscribe({
        next: (dados) => {
          this.lugar = dados;
          this.cdr.detectChanges();
        },
        error: (erro) => {
          console.error('Erro ao carregar lugar:', erro);
          this.mostrarMensagem('Erro ao carregar o local', 'erro');
        }
      });
    }
  }

  salvar(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.mostrarMensagem('Por favor, preencha os campos obrigatórios', 'erro');
      return;
    }

    this.carregando.set(true);

    const operacao = this.editando()
      ? this.lugarService.editar(this.lugar.id!, this.lugar)
      : this.lugarService.salvar(this.lugar);

    operacao.subscribe({
      next: () => {
        this.salvoComSucesso.set(true);
        this.mostrarMensagem(
          this.editando() ? 'Local atualizado com sucesso!' : 'Local cadastrado com sucesso!',
          'sucesso'
        );
        setTimeout(() => {
          this.router.navigate(['/paginas/lugares/listagem']);
        }, 1500);
      },
      error: (erro) => {
        console.error('Erro ao salvar lugar:', erro);
        this.mostrarMensagem('Erro ao salvar o local', 'erro');
        this.carregando.set(false);
      }
    });
  }

  cancelar() {
    this.router.navigate(['/paginas/lugares/listagem']);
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
