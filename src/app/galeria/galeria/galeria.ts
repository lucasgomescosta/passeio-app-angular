import { Component, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Lugar } from '../../lugares/lugar';
import { Categoria } from '../../categorias/categoria';
import { CategoriaService } from '../../categorias/categoria.service';
import { LugarService } from '../../lugares/lugar-service';

@Component({
  selector: 'app-galeria',
  standalone: false,
  templateUrl: './galeria.html',
  styleUrls: ['./galeria.scss'],
})
export class Galeria implements OnInit {

  // signals garantem a atualização da tela em app zoneless após respostas assíncronas
  lugares = signal<Lugar[]>([]);
  categoriasFiltro = signal<Categoria[]>([]);
  carregando = signal(false);
  nomeFiltro: string = '';
  categoriaFiltro: string = '';

  constructor(
    private lugarService: LugarService,
    private categoriaService: CategoriaService
  ) {}

  ngOnInit() {
    this.categoriaService.obterDados().subscribe({
      next: (categorias) => {
        this.categoriasFiltro.set(categorias);
      },
      error: (error) => {
        console.error('Erro ao obter categorias:', error);
      }
    });

    this.carregando.set(true);
    this.lugarService.obterTodos()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe(lugaresResposta => this.lugares.set(lugaresResposta));
  }

  getTotalEstrelas(lugar: Lugar): string {
    return '&#9733;'.repeat(lugar.avaliacao || 0) + '&#9734;'.repeat(5 - (lugar.avaliacao || 0));
  }

  filtrar() {
    this.carregando.set(true);
    this.lugarService.filtrar(this.nomeFiltro, this.categoriaFiltro)
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe(resultado => this.lugares.set(resultado));
  }
}
