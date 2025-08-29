import { Component, Inject } from '@angular/core';
import {
  animate,
  keyframes,
  state,
  style,
  transition,
  trigger
} from '@angular/animations';
import { MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';
// import { Toast, ToastrService, ToastPackage } from 'ngx-toastr';

@Component({
  selector: 'app-customtoast',
  templateUrl: './customtoast.component.html',
  styleUrls: ['./customtoast.component.css'],
})
export class CustomtoastComponent   {

  // constructor is only necessary when not using AoT
  constructor(@Inject(MAT_SNACK_BAR_DATA) public data: any) {
   console.log(data);
  }
}

