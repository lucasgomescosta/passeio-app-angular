import { Component, signal } from '@angular/core';
import { LayoutProps } from './layoutprops';
import { Router, ActivatedRoute } from '@angular/router';
import { OnInit } from '@angular/core';
import { filter, map } from 'rxjs/operators';
import { AuthgoogleService } from '../../authgoogle-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: false,
  templateUrl: './layout.html',
  styleUrls: ['./layout.scss'],
})
export class Layout implements OnInit {
  props = signal<LayoutProps>({
    title: '',
    subtitle: ''
  });

  menuAberto = signal<string | null>(null);
  rotaAtual = signal<string>('');
  fotoComErro = signal(false);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private loginService: AuthgoogleService
  ) {}

  get perfil() {
    return this.loginService.profile;
  }

  ngOnInit(): void {
    this.atualizarRotaAtual(this.router.url);

    this.router.events
      .pipe(
        filter(() => this.route.firstChild !== null),
        map(() => this.obterPropriedadesRota())
      )
      .subscribe((props: LayoutProps) => {
        this.props.set(props);
        this.atualizarRotaAtual(this.router.url);
      });
  }

  private atualizarRotaAtual(url: string): void {
    this.rotaAtual.set(url);

    if (url.startsWith('/paginas/lugares')) {
      this.menuAberto.set('lugares');
    } else if (url.startsWith('/paginas/categorias')) {
      this.menuAberto.set('categorias');
    }
  }

  isRotaAtiva(rota: string): boolean {
    return this.rotaAtual() === rota;
  }

  obterPropriedadesRota(): LayoutProps {
    let routeFilha = this.route.firstChild;

    while(routeFilha?.firstChild) {
      routeFilha = routeFilha.firstChild;
    }

    return routeFilha?.snapshot.data as LayoutProps;
  }

  toggleMenu(menu: string) {
    this.menuAberto.set(this.menuAberto() === menu ? null : menu);
  }

  navegar(rota: string) {
    this.router.navigate([rota]);
  }

  logout() {
    this.loginService.logout();
    this.router.navigate(['']);
  }
}
