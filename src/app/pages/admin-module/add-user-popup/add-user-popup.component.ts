import { NgClass, NgIf, NgFor } from '@angular/common';
import { Component, inject, Inject, ViewChild } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelect, MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { ReplaySubject, Subject, take, takeUntil } from 'rxjs';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';


@Component({
  selector: 'app-add-user-popup',
  templateUrl: './add-user-popup.component.html',
  styleUrls: ['./add-user-popup.component.css'],
    standalone: true,
  imports: [FormsModule,MatFormFieldModule,NgClass,NgIf,NgFor,MatSlideToggleModule, ReactiveFormsModule, MatRadioModule ,MatSelectModule  , MatButtonModule, MatTableModule, MatTabsModule, MatFormFieldModule,MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, MatProgressSpinnerModule,
  MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatButtonModule,
    NgxMatSelectSearchModule,
    ReactiveFormsModule],
})
export class AddUserPopupComponent {
  userForm: FormGroup;
  roleFilter: string = '';
  @ViewChild('searchBox') searchBox: any;
  roles: string[] = ['Admin', 'User', 'Viewer', 'Editor', 'Manager','CSP TME Manager'];
  filteredRoles: string[] = [...this.roles];
  selectedRole: string = '';
   accounts: string[] = [
    'Flipkart',
    'Amazon',
    'Blinkit',
    '1 Mg',
    'Nykka',
    'Bigbasket',
  ];
   smallc: string[] = [
    'HFD',
    'Skin Care',
    'Foods',
    'Makeup',
    'Health Care',
    'Personal Care',
  ];
  filteredAccounts: string[] = [...this.accounts];
  filteredSmallc: string[] = [...this.smallc];
  public websiteMultiCtrl: FormControl = new FormControl();
  public accountMultiFilterCtrl: FormControl = new FormControl();
  public roleMultiFilterCtrl: FormControl = new FormControl();
  public smallcMultiFilterCtrl: FormControl = new FormControl();
  protected _onDestroy = new Subject();
  modalRef: BsModalRef;
   readonly dialog = inject(MatDialog);

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AddUserPopupComponent>,
   
  ) {}
  onDropdownOpen(opened: boolean) {
  if (opened) {
    setTimeout(() => {
      this.searchBox?.nativeElement?.focus();
    });
  }
}
 ngOnInit() {
    this.userForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      email: ['', [, Validators.email]],
      role: [''],
      status: ['active'],
      accounts: [''],
      smallc: [''],
      is_manager: [true],
    });
   
    this.accountMultiFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
        this.filterAccount();
    });
    this.roleMultiFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
        this.filterRoles();
    });
      
    this.smallcMultiFilterCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
        this.filterSmallC();
    });
  }
   ngAfterViewInit() {

  //  this.setInitialValue();

  }

  ngOnDestroy() {
    this._onDestroy.next(0);
    this._onDestroy.complete();
  }

  filterAccount(){
     const filter =  this.accountMultiFilterCtrl.value.toLowerCase();
      this.filteredAccounts = this.accounts.filter(role =>
        role.toLowerCase().includes(filter)
      );
  }
   filterSmallC(){
     const filter =  this.accountMultiFilterCtrl.value.toLowerCase();
      this.filteredSmallc = this.smallc.filter(role =>
        role.toLowerCase().includes(filter)
      );
  }

 

  onSubmit() {
    console.log('dddddddddd',this.userForm.value);
    this.dialogRef.close(this.userForm.value);
    if (this.userForm.valid) {
    //  this.modalRef.hide();
     // this.modalRef.hide();
    }
  }

 removeAccount(val){
  let accounts = this.userForm.get('accounts')?.value || [];
  accounts = accounts.filter(acc => acc !== val);
  this.userForm.get('accounts')?.setValue(accounts);
 }

 removeSmallc(val){
  let smallC = this.userForm.get('smallc')?.value || [];
  smallC = smallC.filter(acc => acc !== val);
  this.userForm.get('smallc')?.setValue(smallC);

 }
  close1() {
    this.dialog.closeAll();
  }

filterRoles() {
  const filter = this.roleMultiFilterCtrl.value.toLowerCase();
  this.filteredRoles = this.roles.filter(role =>
    role.toLowerCase().includes(filter)
  );
}
}
