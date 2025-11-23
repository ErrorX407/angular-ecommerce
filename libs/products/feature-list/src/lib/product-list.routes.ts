import { Route } from '@angular/router';
import { ProductListComponent } from './product-list/product-list.component';

export const ProductListRoutes: Route[] = [
  {
    path: '', // The parent loads this library, so the path here is usually empty
    component: ProductListComponent,
    title: 'Products | My Store', // Sets the browser tab title automatically
    // providers: [ ... ] // You could provide feature-specific services here if needed
  }
];
