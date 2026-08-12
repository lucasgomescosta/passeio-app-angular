import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CategoriaListagemComponent } from './categoria-listagem/categoria-listagem.component';
import { CategoriaCadastroComponent } from './categoria-cadastro/categoria-cadastro.component';
import { unsavedChangesGuard } from '../shared/unsaved-changes.guard';

const routes: Routes = [
  {
    path: 'listagem',
    component: CategoriaListagemComponent,
    data: {
      title: 'Listar Categorias',
      subtitle: 'Gerencie as categorias de lugares',
    }
  },
  {
    path: 'cadastro',
    component: CategoriaCadastroComponent,
    canDeactivate: [unsavedChangesGuard],
    data: {
      title: 'Cadastrar Categoria',
      subtitle: 'Adicione uma nova categoria',
    }
  },
  {
    path: 'cadastro/:id',
    component: CategoriaCadastroComponent,
    canDeactivate: [unsavedChangesGuard],
    data: {
      title: 'Editar Categoria',
      subtitle: 'Atualize as informações da categoria',
    }
  },
  {
    path: '',
    redirectTo: 'listagem',
    pathMatch: 'full',
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CategoriasRoutingModule {}
