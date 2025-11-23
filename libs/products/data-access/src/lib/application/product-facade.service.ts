import { Injectable, inject, signal, computed } from '@angular/core';
import { Product } from '@client-x/products/domain';
import { finalize, of, catchError } from 'rxjs';
import { ProductApi } from '../infrastructure/product-api';

@Injectable({ providedIn: 'root' })
export class ProductFacade {
  private api = inject(ProductApi);

  // --- State Signals ---
  private _products = signal<Product[]>([]);
  private _loading = signal<boolean>(false);
  private _error = signal<string | null>(null);

  // --- Public Read-only Signals ---
  readonly products = this._products.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  // --- Derived State (Computed) ---
  // Automatically recalculates when _products changes
  readonly totalInventoryValue = computed(() =>
    this._products().reduce((acc, p) => acc + p.price, 0)
  );

  // --- Actions ---

  loadProducts(force = false) {
    // 1. Caching Strategy: If data exists and no force refresh, stop.
    if (!force && this._products().length > 0) return;

    this._loading.set(true);
    this._error.set(null);

    this.api.getProducts().pipe(
      // 2. Error Resilience
      catchError((err) => {
        console.error('API Error:', err);
        this._error.set('Unable to load products. Please try again.');
        return of([]); // Graceful fallback to empty array
      }),
      // 3. Cleanup
      finalize(() => this._loading.set(false))
    ).subscribe((data) => {
      this._products.set(data);
    });
  }

  addProduct(product: Product) {
    // 4. Optimistic Update: Update UI immediately
    const previousProducts = this._products(); // Snapshot for rollback
    this._products.update(current => [...current, product]);

    this.api.createProduct(product).subscribe({
      next: (newProductFromServer) => {
        // Replace the optimistic one with the real server response (e.g. real ID)
        this._products.update(current =>
          current.map(p => p === product ? newProductFromServer : p)
        );
      },
      error: (err) => {
        // Revert on failure
        console.error(err);
        this._products.set(previousProducts);
        this._error.set('Failed to add product.');
      }
    });
  }

  refresh() {
    this.loadProducts(true);
  }
}
