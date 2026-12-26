import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { coverBeforeNavigate } from './layout/page-transition/page-transition.service';

export const routes: Routes = [
  {
    // Every page swap waits for the transition curtain to fully cover the screen.
    path: '',
    canActivateChild: [coverBeforeNavigate],
    children: [
      {
        path: '',
        data: { title: 'Home' },
        loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'quem-sou',
        data: { title: 'Quem sou' },
        loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
      },
      {
        path: 'projetos',
        data: { title: 'Projetos' },
        loadComponent: () =>
          import('./pages/project-list/project-list.component').then((m) => m.ProjectListComponent),
      },
      {
        path: 'projetos/:slug',
        data: { title: 'Projetos' },
        loadComponent: () =>
          import('./pages/project-detail/project-detail.component').then(
            (m) => m.ProjectDetailComponent,
          ),
      },
      {
        path: 'contato',
        data: { title: 'Contato' },
        loadComponent: () =>
          import('./pages/contact/contact.component').then((m) => m.ContactComponent),
      },
      {
        path: 'admin/login',
        data: { title: 'Admin' },
        loadComponent: () =>
          import('./pages/admin/login/login.component').then((m) => m.LoginComponent),
      },
      {
        path: 'admin',
        canActivate: [authGuard],
        data: { title: 'Admin' },
        loadComponent: () =>
          import('./pages/admin/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'admin/categorias',
        canActivate: [authGuard],
        data: { title: 'Categorias' },
        loadComponent: () =>
          import('./pages/admin/categories/categories.component').then((m) => m.CategoriesComponent),
      },
      {
        path: 'admin/mensagens',
        canActivate: [authGuard],
        data: { title: 'Mensagens' },
        loadComponent: () =>
          import('./pages/admin/messages/messages.component').then((m) => m.MessagesComponent),
      },
      {
        path: 'admin/projetos/novo',
        canActivate: [authGuard],
        data: { title: 'Novo projeto' },
        loadComponent: () =>
          import('./pages/admin/project-form/project-form.component').then((m) => m.ProjectFormComponent),
      },
      {
        path: 'admin/projetos/:id',
        canActivate: [authGuard],
        data: { title: 'Editar projeto' },
        loadComponent: () =>
          import('./pages/admin/project-form/project-form.component').then((m) => m.ProjectFormComponent),
      },
      {
        path: '**',
        data: { title: '404' },
        loadComponent: () =>
          import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
