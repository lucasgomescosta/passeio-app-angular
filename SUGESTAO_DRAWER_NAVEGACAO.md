# Sugestão: Navegação com Drawer (Menu Lateral)

## Estrutura de Rotas Proposta

```typescript
// app-routing-module.ts
const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'galeria',
        loadChildren: () => import('./galeria/galeria-module').then((m) => m.GaleriaModule),
      },
      {
        path: 'lugares',
        children: [
          {
            path: 'galeria',
            loadChildren: () => import('./galeria/galeria-module').then((m) => m.GaleriaModule),
          },
          {
            path: 'cadastro',
            component: LugarCadastroComponent,
          },
          {
            path: 'listagem',
            component: LugarListagemComponent,
          },
        ],
      },
      {
        path: 'categorias',
        children: [
          {
            path: 'cadastro',
            component: CategoriaCadastroComponent,
          },
          {
            path: 'listagem',
            component: CategoriaListagemComponent,
          },
        ],
      },
    ],
  },
];
```

## Componente Layout com Drawer

```typescript
// layout.ts
import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: false,
  template: `
    <div class="flex h-screen bg-gray-100">
      <!-- Drawer -->
      <div class="w-64 bg-blue-900 text-white shadow-lg">
        <div class="p-6 border-b border-blue-800">
          <h2 class="text-2xl font-bold">Passeio App</h2>
        </div>

        <nav class="p-4 space-y-2">
          <!-- Menu Galeria (simples) -->
          <button
            (click)="navegar('/galeria')"
            class="w-full text-left px-4 py-2 rounded hover:bg-blue-800 transition"
          >
            🎨 Galeria
          </button>

          <!-- Menu Lugares (expansível) -->
          <div>
            <button
              (click)="toggleMenu('lugares')"
              class="w-full text-left px-4 py-2 rounded hover:bg-blue-800 transition flex justify-between items-center"
            >
              📍 Lugares
              <span [ngClass]="{ 'rotate-180': menuAberto() === 'lugares' }">▼</span>
            </button>
            <div *ngIf="menuAberto() === 'lugares'" class="bg-blue-800 rounded mt-1 ml-4 space-y-1">
              <button
                (click)="navegar('/lugares/galeria')"
                class="block w-full text-left px-4 py-2 text-sm hover:bg-blue-700 rounded"
              >
                Galeria de Lugares
              </button>
              <button
                (click)="navegar('/lugares/cadastro')"
                class="block w-full text-left px-4 py-2 text-sm hover:bg-blue-700 rounded"
              >
                Cadastrar Local
              </button>
              <button
                (click)="navegar('/lugares/listagem')"
                class="block w-full text-left px-4 py-2 text-sm hover:bg-blue-700 rounded"
              >
                Listar Locais
              </button>
            </div>
          </div>

          <!-- Menu Categorias (expansível) -->
          <div>
            <button
              (click)="toggleMenu('categorias')"
              class="w-full text-left px-4 py-2 rounded hover:bg-blue-800 transition flex justify-between items-center"
            >
              🏷️ Categorias
              <span [ngClass]="{ 'rotate-180': menuAberto() === 'categorias' }">▼</span>
            </button>
            <div
              *ngIf="menuAberto() === 'categorias'"
              class="bg-blue-800 rounded mt-1 ml-4 space-y-1"
            >
              <button
                (click)="navegar('/categorias/cadastro')"
                class="block w-full text-left px-4 py-2 text-sm hover:bg-blue-700 rounded"
              >
                Cadastrar Categoria
              </button>
              <button
                (click)="navegar('/categorias/listagem')"
                class="block w-full text-left px-4 py-2 text-sm hover:bg-blue-700 rounded"
              >
                Listar Categorias
              </button>
            </div>
          </div>

          <!-- Sair -->
          <button
            (click)="sair()"
            class="w-full text-left px-4 py-2 rounded hover:bg-red-700 transition mt-8"
          >
            🚪 Sair
          </button>
        </nav>
      </div>

      <!-- Conteúdo -->
      <div class="flex-1 overflow-auto">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
  styleUrls: ['./layout.scss'],
})
export class Layout {
  menuAberto = signal<string | null>(null);

  constructor(private router: Router) {}

  toggleMenu(menu: string) {
    this.menuAberto.set(this.menuAberto() === menu ? null : menu);
  }

  navegar(rota: string) {
    this.router.navigate([rota]);
  }

  sair() {
    // Implementar lógica de logout
    this.router.navigate(['/login']);
  }
}
```

## Dialog Reutilizável de Confirmação

```typescript
// confirmation-dialog.component.ts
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
            class="px-4 py-2 bg-gray-300 text-gray-900 rounded hover:bg-gray-400"
          >
            Cancelar
          </button>
          <button
            (click)="confirmar()"
            class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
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
```

## Componente Listagem de Lugares (exemplo com Delete Dialog)

```typescript
// lugar-listagem.component.ts
import { Component, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LugarService } from '../../lugares/lugar-service';
import { Lugar } from '../../lugares/lugar';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-lugar-listagem',
  standalone: false,
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-bold text-gray-900">Listar Locais</h1>
        <button
          (click)="navegar('/lugares/cadastro')"
          class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Novo Local
        </button>
      </div>

      <!-- Tabela -->
      <div class="bg-white rounded-lg shadow overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-sm font-semibold">Nome</th>
              <th class="px-6 py-3 text-left text-sm font-semibold">Categoria</th>
              <th class="px-6 py-3 text-left text-sm font-semibold">Localização</th>
              <th class="px-6 py-3 text-center text-sm font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let lugar of lugares()" class="border-b hover:bg-gray-50">
              <td class="px-6 py-3">{{ lugar.nome }}</td>
              <td class="px-6 py-3">{{ lugar.categoria }}</td>
              <td class="px-6 py-3">{{ lugar.localizacao }}</td>
              <td class="px-6 py-3 text-center space-x-2">
                <button
                  (click)="editar(lugar.id)"
                  class="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                >
                  Editar
                </button>
                <button
                  (click)="abrirDialogExcluir(lugar)"
                  class="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                >
                  Excluir
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <app-confirmation-dialog
      #confirmDialog
      titulo="Excluir Local"
      [mensagem]="'Tem certeza que deseja excluir ' + lugarSelecionado()?.nome + '?'"
      botaoConfirmar="Excluir"
      (onConfirm)="confirmarExcluir()"
    ></app-confirmation-dialog>
  `,
  imports: [CommonModule, ConfirmationDialogComponent],
})
export class LugarListagemComponent implements OnInit {
  @ViewChild('confirmDialog') confirmDialog!: ConfirmationDialogComponent;

  lugares = signal<Lugar[]>([]);
  lugarSelecionado = signal<Lugar | null>(null);

  constructor(
    private lugarService: LugarService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.carregarLugares();
  }

  carregarLugares() {
    this.lugarService.obterTodos().subscribe((dados) => {
      this.lugares.set(dados);
    });
  }

  editar(id: string | undefined) {
    this.router.navigate(['/lugares/cadastro', id]);
  }

  abrirDialogExcluir(lugar: Lugar) {
    this.lugarSelecionado.set(lugar);
    this.confirmDialog.abrir();
  }

  confirmarExcluir() {
    if (this.lugarSelecionado()?.id) {
      this.lugarService.deletar(this.lugarSelecionado()!.id!).subscribe(() => {
        this.carregarLugares();
      });
    }
  }

  navegar(rota: string) {
    this.router.navigate([rota]);
  }
}
```

## Estrutura de Pastas Recomendada

```
src/app/
├── galeria/
│   └── ... (já existe)
├── lugares/
│   ├── lugar.ts
│   ├── lugar-service.ts
│   ├── lugares-module.ts
│   ├── lugares-routing-module.ts
│   ├── lugar-listagem/
│   │   ├── lugar-listagem.component.ts
│   │   ├── lugar-listagem.component.scss
│   ├── lugar-cadastro/
│   │   ├── lugar-cadastro.component.ts
│   │   ├── lugar-cadastro.component.scss
│   └── lugar/
│       └── ... (já existe)
├── categorias/
│   ├── categoria.ts
│   ├── categoria.service.ts
│   ├── categorias-module.ts
│   ├── categorias-routing-module.ts
│   ├── categoria-listagem/
│   │   ├── categoria-listagem.component.ts
│   │   ├── categoria-listagem.component.scss
│   ├── categoria-cadastro/
│   │   ├── categoria-cadastro.component.ts
│   │   ├── categoria-cadastro.component.scss
│   └── categoria/
│       └── ... (já existe)
├── shared/
│   ├── confirmation-dialog/
│   │   ├── confirmation-dialog.component.ts
│   │   ├── confirmation-dialog.component.scss
│   └── ... (componentes reutilizáveis)
├── template/
│   ├── layout/
│   │   └── ... (modificado com drawer)
│   └── ... (outros componentes de template)
└── ... (restante da estrutura)
```

## Métodos Necessários no LugarService

```typescript
// lugar-service.ts
deletar(id: string): Observable<void> {
  return this.httpClient.delete<void>(`http://localhost:3000/lugares/${id}`);
}

editar(id: string, lugar: Lugar): Observable<Lugar> {
  return this.httpClient.put<Lugar>(`http://localhost:3000/lugares/${id}`, lugar);
}

obterPorId(id: string): Observable<Lugar> {
  return this.httpClient.get<Lugar>(`http://localhost:3000/lugares/${id}`);
}
```

## Métodos Necessários no CategoriaService

```typescript
// categoria.service.ts
deletar(id: number): Observable<void> {
  return this.httpClient.delete<void>(`http://localhost:3000/categorias/${id}`);
}

editar(id: number, categoria: Categoria): Observable<Categoria> {
  return this.httpClient.put<Categoria>(`http://localhost:3000/categorias/${id}`, categoria);
}

obterPorId(id: number): Observable<Categoria> {
  return this.httpClient.get<Categoria>(`http://localhost:3000/categorias/${id}`);
}

salvar(categoria: Categoria): Observable<Categoria> {
  return this.httpClient.post<Categoria>(`http://localhost:3000/categorias`, categoria);
}
```

## Benefícios dessa Estrutura

✅ **Navegação centralizada** com drawer sempre visível  
✅ **Menus expansíveis** para organizar funcionalidades por módulo  
✅ **Dialog reutilizável** para confirmação de exclusão (vale para todos os registros)  
✅ **Signals** para estado reativo (conforme boas práticas do projeto)  
✅ **Lazy loading** de rotas para melhor performance  
✅ **CRUD completo** para Lugares e Categorias  
✅ **Standalone components** quando possível (dialog, futuros componentes)

---

**Próximos passos recomendados:**

1. Migrar `Layout` para usar o drawer com navegação
2. Criar `LugarListagemComponent` e `LugarCadastroComponent`
3. Criar `CategoriaListagemComponent` e `CategoriaCadastroComponent`
4. Implementar o `ConfirmationDialogComponent` reutilizável
5. Adicionar os métodos faltantes nos serviços (deletar, editar, obterPorId, salvar)
