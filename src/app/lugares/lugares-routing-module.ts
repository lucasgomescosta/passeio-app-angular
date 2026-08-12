import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LugarListagemComponent } from './lugar-listagem/lugar-listagem.component';
import { LugarCadastroComponent } from './lugar-cadastro/lugar-cadastro.component';
import { unsavedChangesGuard } from '../shared/unsaved-changes.guard';

const routes: Routes = [
  {
    path: 'listagem',
    component: LugarListagemComponent,
    data: {
      title: 'Listar Locais',
      subtitle: 'Gerencie os lugares cadastrados',
    }
  },
  {
    path: 'cadastro',
    component: LugarCadastroComponent,
    canDeactivate: [unsavedChangesGuard],
    data: {
      title: 'Cadastrar Local',
      subtitle: 'Adicione um novo lugar à base de dados',
    }
  },
  {
    path: 'cadastro/:id',
    component: LugarCadastroComponent,
    canDeactivate: [unsavedChangesGuard],
    data: {
      title: 'Editar Local',
      subtitle: 'Atualize as informações do lugar',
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
export class LugaresRoutingModule {}
