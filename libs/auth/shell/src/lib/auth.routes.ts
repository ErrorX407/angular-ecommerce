import { Route } from '@angular/router';

export const AuthRoutes: Route[] = [
  {
    path: 'login',
    loadComponent: () =>
      import('@client-x/auth/feature-login').then(m => m.LoginComponent),
    title: 'Login | Portfolio'
  },
  {
    path: 'register',
    loadComponent: () =>
      import('@client-x/auth/feature-register').then(m => m.RegisterComponent),
    title: 'Create Account | Portfolio'
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }
];
