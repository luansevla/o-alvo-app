import { Routes } from '@angular/router';
import { Subscribe } from './pages/subscribe/subscribe';
import { Termos } from './pages/termos/termos';
import { Login } from './pages/login/login';
import { Home } from './pages/home/home';
import { authGuard } from './core/guards/auth-guard';
import { MeusDados } from './pages/meus-dados/meus-dados';
import { Celulas } from './pages/celulas/celulas';
import { Eventos } from './eventos/eventos';

  export const routes: Routes = [
    {
      path: 'usuario/cadastrar',
      title: 'Novo Cadastro',
      component: Subscribe,
    },
    {
      path: 'termos',
      title: 'Termos de Uso',
      component: Termos,
    },
    {
      path: 'entrar',
      title: 'Página de Acesso',
      component: Login,
    },
    {
      path: 'app',
      title: 'Página Inicial',
      component: Home,
      canActivate: [authGuard],
      children: [
        {path: 'meus-dados', component: MeusDados},
        {path: 'celulas', component: Celulas},
        {path: 'eventos', component: Eventos},
      ]
    },
  ];
