import { Route } from '@angular/router';
import { AuthGuard } from '@client-x/util';

export const appRoutes: Route[] = [
  {
    path: 'auth',
    loadChildren: () =>
      import('@client-x/auth/shell').then(m => m.AuthRoutes)
  },
  {
    path: 'products',
    loadComponent: () =>
      import('@client-x/products/feature-list').then(
        (m) => m.ProductListComponent
      ),
    canActivate: [AuthGuard]
  },
  // Redirect root to products
  { path: '', redirectTo: 'products', pathMatch: 'full' },
];
