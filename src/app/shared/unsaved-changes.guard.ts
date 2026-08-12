import { CanDeactivateFn } from '@angular/router';

export interface ComponenteComFormulario {
  formularioAlterado(): boolean;
}

/** Bloqueia a navegação para fora de um formulário com alterações não salvas. */
export const unsavedChangesGuard: CanDeactivateFn<ComponenteComFormulario> = (component) => {
  if (component.formularioAlterado()) {
    return window.confirm('Você tem alterações não salvas. Deseja realmente sair sem salvar?');
  }
  return true;
};
