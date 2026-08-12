import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { OAuthService } from 'angular-oauth2-oidc';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../shared/toast/toast.service';

/** Trata erros HTTP globalmente: sessão expirada, servidor fora do ar, erros 5xx. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const oauthService = inject(OAuthService);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (erro.status === 401) {
        toast.erro('Sua sessão expirou. Faça login novamente.');
        oauthService.logOut();
        router.navigate(['']);
      } else if (erro.status === 0) {
        toast.erro('Não foi possível conectar ao servidor.');
      } else if (erro.status >= 500) {
        toast.erro('Erro no servidor. Tente novamente mais tarde.');
      }
      return throwError(() => erro);
    })
  );
};
