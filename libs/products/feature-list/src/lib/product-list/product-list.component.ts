import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductFacade } from '@client-x/products/data-access';
import { Product } from '@client-x/products/domain';

@Component({
  selector: 'lib-product-list',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: "./product-list.component.html",
})
export class ProductListComponent implements OnInit {
  readonly facade = inject(ProductFacade);

  ngOnInit() {
    this.facade.loadProducts();
  }

  onRefresh() {
    this.facade.refresh();
  }

  // Demo method to show Optimistic UI
  onAddRandomProduct() {
    const randomProduct: Product = {
      id: 0, // Temp ID
      name: `New Item ${Math.floor(Math.random() * 100)}`,
      price: Math.floor(Math.random() * 500) + 50,
      category: 'Accessories'
    };
    this.facade.addProduct(randomProduct);
  }
}
