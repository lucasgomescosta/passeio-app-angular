import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthgoogleService } from '../authgoogle-service';

@Component({
  selector: 'app-landingpage',
  standalone: false,
  templateUrl: './landingpage.html',
  styleUrl: './landingpage.scss',
})
export class Landingpage {
  constructor(
    private router: Router,
    private loginService: AuthgoogleService
  ) {}

  get perfil() {
    return this.loginService.profile;
  }

  navegar() {
    this.router.navigate(['/paginas/galeria']);
  }

  logarComGoogle() {
    this.loginService.login();
  }
}
