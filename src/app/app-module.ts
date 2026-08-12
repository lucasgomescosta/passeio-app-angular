import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors, withInterceptorsFromDi } from '@angular/common/http';
import { provideOAuthClient } from 'angular-oauth2-oidc';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Landingpage } from './landingpage/landingpage';
import { ToastComponent } from './shared/toast/toast.component';
import { errorInterceptor } from './core/error.interceptor';

@NgModule({
  declarations: [App, Landingpage],
  imports: [BrowserModule, AppRoutingModule, ToastComponent],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptorsFromDi(), withInterceptors([errorInterceptor])),
    provideOAuthClient(),
  ],
  bootstrap: [App],
})
export class AppModule {}
