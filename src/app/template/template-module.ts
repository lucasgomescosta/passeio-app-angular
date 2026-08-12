import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TemplateRoutingModule } from './template-routing-module';
import { Layout } from './layout/layout';
import { CategoriasRoutingModule } from '../categorias/categorias-routing-module';

@NgModule({
  declarations: [Layout],
  imports: [
    CommonModule,
    FormsModule,
    TemplateRoutingModule,
    CategoriasRoutingModule
  ],
})
export class TemplateModule {}
