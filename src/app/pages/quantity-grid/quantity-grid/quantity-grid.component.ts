import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-quantity-grid',
  templateUrl: './quantity-grid.component.html',
  styleUrls: ['./quantity-grid.component.css']
})
export class QuantityGridComponent {
  constructor(private router: Router) {}

  navigateToPromoQtyUpload() {
    this.router.navigate(['/qtyupload']);
  }
}
