import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Layout } from './layout/layout';

const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'galeria',
        loadChildren: () => import('../galeria/galeria-module').then(m => m.GaleriaModule),
        data: {
          title: 'Galeria',
          subtitle: 'Descubra lugares incríveis para visitar',
        }
      },
      {
        path: 'lugares',
        children: [
          {
            path: '',
            loadChildren: () => import('../lugares/lugares-module').then(m => m.LugaresModule),
          }
        ]
      },
      {
        path: 'categorias',
        loadChildren: () => import('../categorias/categorias-module').then(m => m.CategoriasModule),
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TemplateRoutingModule {}
