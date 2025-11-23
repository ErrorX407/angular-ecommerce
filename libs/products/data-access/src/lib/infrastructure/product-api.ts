import { Injectable } from '@angular/core';
import { delay, of, Observable } from 'rxjs';
import { Product } from '@client-x/products/domain';

@Injectable({ providedIn: 'root' })
export class ProductApi {

  getProducts(): Observable<Product[]> {
    const mockData: Product[] = [
      { id: 1, name: 'MacBook Pro M3', price: 2400, category: 'Electronics' },
      { id: 2, name: 'Herman Miller Aeron', price: 1200, category: 'Furniture' },
      { id: 3, name: 'Keychron Q1 Pro', price: 200, category: 'Electronics' },
    ];
    // Simulate 1.5s network delay
    return of(mockData).pipe(delay(1500));
  }

  createProduct(product: Product): Observable<Product> {
    // Simulate backend assigning an ID
    const newProduct = { ...product, id: Math.floor(Math.random() * 10000) };
    // Simulate network delay for save
    return of(newProduct).pipe(delay(1000));
  }
}
