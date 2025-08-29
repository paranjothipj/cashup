import { NgClass, NgIf, NgFor } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AfterViewInit, ChangeDetectorRef, Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApiService } from 'src/app/services/api.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { environment } from 'src/environments/environment';
@Component({
  selector: 'app-account-list',
  templateUrl: './account-list.component.html',
  styleUrls: ['./account-list.component.css'],
   standalone: true,imports: [MatTableModule, MatTabsModule, MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
       MatProgressSpinnerModule,
    FormsModule,NgClass,NgIf,NgFor,MatSlideToggleModule,
    ReactiveFormsModule, MatSortModule,
        MatExpansionModule, MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatRadioModule,
        MatButtonModule,
        NgxMatSelectSearchModule,
        MatCheckboxModule,MatIconModule],

})
export class AccountListComponent implements OnInit, AfterViewInit , OnDestroy{
  @ViewChild('enableDisableAccountPopUp') enableDisableAccountPopUp: TemplateRef<any>;
  @ViewChild('EditAccountPopup') EditAccountPopup: TemplateRef<any>;
  @ViewChild('AddAccountPopup') AddAccountPopup: TemplateRef<any>;  
  @ViewChild('SaveAccountConfirm') SaveAccountConfirm: TemplateRef<any>;  
  @ViewChild('ActionPendingpoppup') ActionPendingpoppup: TemplateRef<any>;
  quarters: string[] = [];
  modules: string[] = [];
  mocDates:any=[{'id':0,'name':'Regular'},{'id':1,'name':'Non-Regular'}];
  masterPODList: string[] =[];
  activePrimaryAccList: string[] =[];
  activePrimaryAccListForFilter: string[] =[];
  childPODList: string[] =[];
  filteredAccounts: string[] = [...this.modules];
  addAccountForm: FormGroup;
  editAccountForm: FormGroup;
  modalRef: BsModalRef;
  filteredprimaryAccounts: string[] = []; 
  public accountMultiFilterCtrl: FormControl = new FormControl();
  public roleMultiFilterCtrl: FormControl = new FormControl();
  public primaryAccountMultiFilterCtrl: FormControl = new FormControl();
  protected _onDestroy = new Subject();  
  isLoading: boolean = false;
  displayedColumns: any;
  accountsColumns : any;
  activeDataSourceLength: number = 0;
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('sort1') sortSummary!: MatSort; 
  dataSource: MatTableDataSource<any>;
  filterByRoles: boolean = false;
  filterByActive: boolean = false;   
  filterParams:any ={};
  selectedRoleNew: string ="Account";
  selectedActiveNew: string ="2";  
  enableDisableAccountData : any;
  isFromEdit: boolean = false;  
  baseUrl = environment.baseUrl;
  errorMsgToshow: string = ''; 
  accountIsExist: boolean = false;
  intialUpdateAccount: any;
  
  constructor(private api_service : ApiService,private http: HttpClient,
         private cdRef: ChangeDetectorRef, private file_download : FileDownloadService,private router: Router, private fb: FormBuilder,private modalService: BsModalService,){}
     
  applyFilter2(fromfilter, selValue) {
    if (fromfilter === 'role') {
      this.filterByRoles = true;
      const rolename = this.selectedRoleNew?.trim().toLowerCase() || '';
      this.filterParams.account = rolename;
    } else if (fromfilter === 'active') {
      this.filterByActive = true;
       const actives = this.selectedActiveNew !== undefined;
      this.filterParams.isActive = this.selectedActiveNew;//actives==true?"1":"0";
    }
    this.ApiMethod({pageIndex: this.paginator.pageIndex + 1, pageSize: this.paginator.pageSize,filterParams:this.filterParams});      
    return;    
    
  }

   removeFilter(){
    this.selectedRoleNew = 'Account';
    this.selectedActiveNew = '2';
    this.filterByRoles = false;
    this.filterByActive = false;    
    //this.dataSource.filter = JSON.stringify({}); 
    this.filterParams = {};   
    this.ApiMethod({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
  }
  ngOnInit() { 
    this.api_service.getAccountDropDownData().subscribe((resultsAccount:any)=>{
      this.masterPODList = resultsAccount.data.masterPODList.filter(item => item.trim() !== "");
      this.childPODList = resultsAccount.data.childPODList.filter(item => item.trim() !== "")
      this.activePrimaryAccList = resultsAccount.data.activePrimaryAccList; 
      this.filteredprimaryAccounts =resultsAccount.data.activePrimaryAccList;     
    });
    this.primaryAccountMultiFilterCtrl.valueChanges.pipe(takeUntil(this._onDestroy)).subscribe((val)=>{
      this.filteredPrimaryAccounts();
    })

    this.addAccountForm = this.fb.group({
          account: ['',  
    //         [
    //   Validators.required,
    //   Validators.pattern(/.*[a-zA-Z].*/)
    // ]
  ],
          account_short_name: ['' ,[
            Validators.required,
            Validators.minLength(4),  
            Validators.maxLength(4)  
          ]],
          pod: [''],
          master_pod:[''],
          secondary_account:[],
          primary_account:[],
          customer_name:[],
          customer_code:['',[
            Validators.required,
            Validators.minLength(6),  
            Validators.maxLength(6)  
          ]],
          moc_dates:[],
          moc_start:[],
          moc_end:[],
        customer_pairs: this.fb.array([
        this.createCustomerPair('first')
      ])
    });


    this.editAccountForm = this.fb.group({
          account: [{ value: '', disabled: true }],
          account_short_name: [{ value: '', disabled: true }],
          pod: [''],
          master_pod:[''],
          secondary_account:[],
          primary_account:[],
          customer_name:[],
          customer_code:['',[
            Validators.required,
            Validators.minLength(6),  
            Validators.maxLength(6)  
          ]],
          moc_dates:[],
          moc_start:[],
          moc_end:[],
        customer_pairs_edit: this.fb.array([
        this.createCustomerPair('first')
      ])
    });
    /**For validate mod date regular or non regular */
    this.addAccountForm.get('moc_dates')?.valueChanges.subscribe((selected: string) => {
      if (selected!='Regular'){
        this.addAccountForm.get('moc_start')?.setValidators(Validators.required);
        this.addAccountForm.get('moc_end')?.setValidators(Validators.required);
        this.addAccountForm.get('moc_start')?.enable();
        this.addAccountForm.get('moc_end')?.enable();
        this.addAccountForm.get('moc_end')?.patchValue(null);
        this.addAccountForm.get('moc_start')?.patchValue(null);
      }else{
        this.addAccountForm.get('moc_start')?.clearValidators();
        this.addAccountForm.get('moc_end')?.clearValidators();
        this.addAccountForm.get('moc_start')?.disable();
        this.addAccountForm.get('moc_end')?.disable();
        this.addAccountForm.get('moc_end')?.patchValue(null);
        this.addAccountForm.get('moc_start')?.patchValue(null);
      }
    });
    this.addAccountForm.get('secondary_account')?.valueChanges.subscribe((selected: string) => {
     
     const customerPairs = this.addAccountForm.get('customer_pairs') as FormArray;
     customerPairs.clear(); 
      if (selected == '0') {
        customerPairs.push(this.createCustomerPair('first'));
    }
      //   customerPairs.controls.forEach(group => {
      //     const apoCustomerControl = group.get('apo_customer');
      //     const modiCustomerControl = group.get('modi_customer');
      //     if (selected == '0' ) {
      //       apoCustomerControl?.setValidators([Validators.required]);
      //       modiCustomerControl?.setValidators([Validators.required]);
      //     } else {
      //       apoCustomerControl?.clearValidators();
      //       modiCustomerControl?.clearValidators();
      //     }
      //     apoCustomerControl?.updateValueAndValidity();
      //     modiCustomerControl?.updateValueAndValidity();
      //   });
     
      if (selected=='1'){
        this.addAccountForm.get('primary_account')?.setValidators(Validators.required);      
        this.addAccountForm.get('primary_account')?.enable(); 
        
      }else{
        this.addAccountForm.get('primary_account')?.clearValidators();
        this.addAccountForm.get('primary_account')?.disable();
        this.addAccountForm.get('primary_account')?.patchValue(null);
      }
    });

    /**For Edit account  */

    this.editAccountForm.get('moc_dates')?.valueChanges.subscribe((selected: string) => {
      if (selected!='Regular'){
        this.editAccountForm.get('moc_start')?.setValidators(Validators.required);
        this.editAccountForm.get('moc_end')?.setValidators(Validators.required);
        this.editAccountForm.get('moc_start')?.enable();
        this.editAccountForm.get('moc_end')?.enable();
        this.editAccountForm.get('moc_end')?.patchValue(null);
        this.editAccountForm.get('moc_start')?.patchValue(null);
      }else{
        this.editAccountForm.get('moc_start')?.clearValidators();
        this.editAccountForm.get('moc_end')?.clearValidators();
        this.editAccountForm.get('moc_start')?.disable();
        this.editAccountForm.get('moc_end')?.disable();
        this.editAccountForm.get('moc_end')?.patchValue(null);
        this.editAccountForm.get('moc_start')?.patchValue(null);
      }
    });
    this.editAccountForm.get('secondary_account')?.valueChanges.subscribe((selected) => {
      const customerPairsEdit = this.editAccountForm.get('customer_pairs_edit') as FormArray;
      customerPairsEdit.clear(); 
      if (selected == '0') {
        customerPairsEdit.push(this.createCustomerPair('first'));
      }       
      this.cdRef.detectChanges();
      if (selected=='1'){
        this.editAccountForm.get('primary_account')?.setValidators(Validators.required);      
        this.editAccountForm.get('primary_account')?.enable();       
      }else{
        this.editAccountForm.get('primary_account')?.clearValidators();
        this.editAccountForm.get('primary_account')?.disable();
        this.editAccountForm.get('primary_account')?.patchValue(null);
      }
    });
    this.ApiMethod({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
  }

   createCustomerPair(el?): FormGroup {    
    if (el){      
    return this.fb.group({
          apo_customer: ['',[Validators.required]],
          modi_customer: ['',[Validators.required]]
        });
    } else{
      return this.fb.group({
          apo_customer: [''],
          modi_customer: ['']
        });       
    }   
  } 

  applyCustomerPairValidators() {
    const customerPairs = this.addAccountForm.get('customer_pairs') as FormArray;
    let selected = this.addAccountForm?.get('secondary_account').value;
    customerPairs.controls.forEach(group => {
    const apoCustomerControl = group.get('apo_customer');
    const modiCustomerControl = group.get('modi_customer');
    if (selected == '0') {
      apoCustomerControl?.setValidators([Validators.required]);
      modiCustomerControl?.setValidators([Validators.required]);
    } else {
      apoCustomerControl?.clearValidators();
      modiCustomerControl?.clearValidators();
    }
    apoCustomerControl?.updateValueAndValidity();
    modiCustomerControl?.updateValueAndValidity();
   });
  }
    applyCustomerPairValidatorsEdit() {
      const customerPairs = this.editAccountForm.get('customer_pairs_edit') as FormArray;
      let selected = this.editAccountForm?.get('secondary_account').value;
      customerPairs.controls.forEach(group => {
      const apoCustomerControl = group.get('apo_customer');
      const modiCustomerControl = group.get('modi_customer');
      if (selected == '0') {
        apoCustomerControl?.setValidators([Validators.required]);
        modiCustomerControl?.setValidators([Validators.required]);
      } else {
        apoCustomerControl?.clearValidators();
        modiCustomerControl?.clearValidators();
      }
      apoCustomerControl?.updateValueAndValidity();
      modiCustomerControl?.updateValueAndValidity();
    });
  }

  get customerPairs(): FormArray {
    return this.addAccountForm.get('customer_pairs') as FormArray;
  }

  get customerPairsEdit(): FormArray {
    return this.editAccountForm.get('customer_pairs_edit') as FormArray;
  }

  getRowIndexesEdit(): number[] {
    const total = this.customerPairsEdit.length;
    const indexes: number[] = [];
    for (let i = 0; i < total; i += 2) {
      indexes.push(i);
    }
    return indexes;
  }

   removeCustomerPairEdit(index: number) {
    if (this.customerPairsEdit.length > 1) {
      this.customerPairsEdit.removeAt(index);
    }
  }

  addCustomerPairEdit() {
     const allFilled = this.editAccountForm?.get('customer_pairs_edit').getRawValue().every(pair =>
      pair.apo_customer.trim() !== "" && pair.modi_customer.trim() !== ""
    );
    if (!allFilled&&this.editAccountForm?.get('customer_pairs_edit').getRawValue()!=undefined){
      //this.file_download.openSnackBar_2('Please give the value before add new customer',2)
      return;
    }
    this.customerPairsEdit.push(this.createCustomerPair());
    this.applyCustomerPairValidatorsEdit();
  }

  getRowIndexes(): number[] {
    const total = this.customerPairs.length;
    const indexes: number[] = [];
    for (let i = 0; i < total; i += 2) {
      indexes.push(i);
    }
    return indexes;
  }

  removeCustomerPair(index: number) {
    if (this.customerPairs.length > 1) {
      this.customerPairs.removeAt(index);
    }
  }
    // Add a new customer pair
  addCustomerPair() {
     const allFilled = this.addAccountForm?.get('customer_pairs').getRawValue().every(pair =>
      pair.apo_customer?.trim() !== "" && pair.modi_customer?.trim() !== ""
    );
    if (!allFilled&&this.addAccountForm?.get('customer_pairs').getRawValue()!=undefined){
      //this.file_download.openSnackBar_2('Please give the value before add new customer',2)
      return;
    }
    this.customerPairs.push(this.createCustomerPair());
    this.applyCustomerPairValidators();
  } 

  filteredPrimaryAccounts() {
    const filter = this.primaryAccountMultiFilterCtrl.value.toLowerCase();
    if (filter!=''&&filter!=null){
      this.filteredprimaryAccounts = this.activePrimaryAccList.filter(role =>
      role.toLowerCase().includes(filter)
     );
    }    
    else{
      this.filteredprimaryAccounts = this.activePrimaryAccList;
    }
  }

  ngAfterViewInit(): void {
    if(this.dataSource)
      this.dataSource.paginator = this.paginator;
  }

  ngOnDestroy(): void {  
  }

  getServerData(event?: PageEvent) {   
    this.ApiMethod({ pageIndex: event.pageIndex + 1, pageSize: event.pageSize,filterParams:this.filterParams });
  }

  ApiMethod(data){
      this.isLoading = true;
      this.api_service.method_get_all_account(data).subscribe((response: any) => { 
          if (response.messageCode==200){  
            this.accountsColumns  = {
              'accountName': 'Account',
              'masterPOD': 'Master POD',
              'childPOD': 'POD',
              'primaryAccount': 'Primary Account',
              'customerName': 'Customer Name',
              'secondaryAccount': 'Secondary Account',
              'mOCDates': 'MOC Dates',
              'mOCStartDay': 'Moc Start Day',
              'mOCEndDay': 'Moc End Day',
              'isActive': 'Active',
              'isActiveStatus': 'Active Status',
            }//response.data.columnHeaders;//, 'accountId', 'refCode'
            this.accountsColumns.mOCStartDay  = "MOC Start";
            this.accountsColumns.mOCEndDay  = "MOC End";
            this.displayedColumns = ['accountName','childPOD',
               'masterPOD',               
                'primaryAccount', 
                'customerName',
                'secondaryAccount', 'mOCDates','mOCStartDay', 'mOCEndDay','isActive', 'isActiveStatus'];
            //this.displayedColumns = response.data.columnKeys;
          this.accountsColumns.isActiveStatus = 'Active Status'; 
          this.activeDataSourceLength = response.data.totalRecordsCount;
          this.activePrimaryAccListForFilter = response.data.accountsDropDownData;
          this.dataSource = new MatTableDataSource(response.data.accountsDetails);
          if (this.paginator)
            this.paginator.length = this.activeDataSourceLength;  
         // this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sortSummary;       
          this.isLoading = false;
          }  else{
            this.dataSource = new MatTableDataSource([]);
          
            this.isLoading =false;
          }     
        },
        (error) => {
          console.error('Login failed:', error);
          this.isLoading = false;
        }
      );   
    }

  resetCustomerPairs() {
    const customerPairs = this.addAccountForm.get('customer_pairs') as FormArray;
    // Clear all existing controls
    while (customerPairs.length !== 0) {
      customerPairs.removeAt(0);
    }
    // Add a single, fresh FormGroup
    customerPairs.push(this.fb.group({
      apo_customer: [''],
      modi_customer: ['']
    }));
  }


  AddAccount(){  
    this.isFromEdit = false;  
    this.addAccountForm.clearValidators();
    this.addAccountForm.updateValueAndValidity();
    this.resetCustomerPairs();
    this.accountIsExist = false;
    this.addAccountForm.reset();
    this.modalRef = this.modalService.show(this.AddAccountPopup, {
      class: 'modal-dialog-centered modal-dialog-add-account',
      ignoreBackdropClick: true
    });
  }

  AccountSubmit(){  
    this.close1();
    const modalBackdrop = document.createElement('bs-modal-backdrop');
    modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
    document.body.appendChild(modalBackdrop);
    this.modalRef = this.modalService.show(this.SaveAccountConfirm, {
      class: 'modal-dialog-centered minpopup',
      ignoreBackdropClick: true
    });    
  }

  saveApiTrigger(){
    this.close1();
    this.isLoading = true;
    let formValues =this.addAccountForm.getRawValue();
    if (this.isFromEdit === true){
      formValues =this.editAccountForm.getRawValue();
    }
   // const resultPairs = formValues.customer_pairs.map(item => `${item.apo_customer}:${item.modi_customer}`);
    let cleanedAPOMODI: any;
    if (this.isFromEdit !== true){
        cleanedAPOMODI = formValues.customer_pairs.filter(item =>
          Object.values(item).some(value => value !== null)
        ); 
    }  else{
       cleanedAPOMODI = formValues.customer_pairs_edit.filter(item =>
          Object.values(item).some(value => value !== null)
        ); 
    } 
   let dataTopass= {
      'account': formValues.account,
      'accountShortName': formValues.account_short_name,
      'masterpod': formValues.master_pod,
      'childpod': formValues.pod,
      'secAcc': formValues.secondary_account==1?'Yes':'No',
      'primaryAcc': formValues.primary_account,
      'custName': formValues.customer_name,
      'custCode': formValues.customer_code,
      'mocDates': formValues.moc_dates,
      'mocStartDay': formValues.moc_start==null?0:formValues.moc_start,
      'mocEndDay': formValues.moc_end==null?0:formValues.moc_end,
      'apoModi':cleanedAPOMODI//formValues.customer_pairs
    }
    if (!this.isFromEdit){
      this.api_service.Save_account(dataTopass).subscribe((resSaveAcc: any)=>{   
        this.isLoading = false;   
        if (!resSaveAcc.error){
          this.file_download.openSnackBar_2(resSaveAcc.data.message,1);
          this.ApiMethod({pageIndex: this.paginator.pageIndex + 1, pageSize: this.paginator.pageSize,filterParams:this.filterParams});
        }else{
         // this.file_download.openSnackBar_2(resSaveAcc.data.message,2);
          this.errorMsgToshow = resSaveAcc.data.message;
          const modalBackdrop = document.createElement('bs-modal-backdrop');
          modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
          document.body.appendChild(modalBackdrop);
          this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            class: 'modal-dialog-centered minpopup',
            ignoreBackdropClick: true
          });
      return;
        }
      })
    }else{
      this.isFromEdit = false;
      this.api_service.update_account(dataTopass).subscribe((resSaveAcc: any)=>{   
        this.isLoading = false;   
        if (!resSaveAcc.error){
          this.file_download.openSnackBar_2(resSaveAcc.data.message,1);
           this.ApiMethod({pageIndex: this.paginator.pageIndex + 1, pageSize: this.paginator.pageSize,filterParams:this.filterParams});
        }else{
          //this.file_download.openSnackBar_2(resSaveAcc.data.message,2);
          this.errorMsgToshow = resSaveAcc.data.message;
          const modalBackdrop = document.createElement('bs-modal-backdrop');
          modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
          document.body.appendChild(modalBackdrop);
          this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            class: 'modal-dialog-centered minpopup',
            ignoreBackdropClick: true
          });
      return;
        }
      })
    }
  }

  editAccount(dataToPass){
    this.isFromEdit = true;
    this.isLoading =true;
    this.api_service.get_Account_toEdit(dataToPass.accountName).subscribe((resSaveAcc: any)=>{   
      this.isLoading = false;
      const fb = new FormBuilder();
      this.editAccountForm.patchValue({
        'account':resSaveAcc.data.accountData[0].accountName,
        'pod':resSaveAcc.data.accountData[0].childPOD,
        'master_pod':resSaveAcc.data.accountData[0].masterPOD,
        'secondary_account':resSaveAcc.data.accountData[0].secondaryAccount=='Yes'?1:0,//secondaryAccount
        'account_short_name':resSaveAcc.data.accountData[0].shortCode,
        'primary_account':resSaveAcc.data.accountData[0].primaryAccount,
        'customer_name':resSaveAcc.data.accountData[0].customerName,
        'customer_code':resSaveAcc.data.accountData[0].refCode,
        'moc_dates':resSaveAcc.data.accountData[0].mOCDates,
        'moc_start':resSaveAcc.data.accountData[0].mOCStartDay,
        'moc_end':resSaveAcc.data.accountData[0].mOCEndDay,
        });
        const customerPairsArray = this.editAccountForm.get('customer_pairs_edit') as FormArray;
      customerPairsArray.clear(); // Clear previous values
      const rawPairs = resSaveAcc.data.aopModiCustomers;
      if (Array.isArray(rawPairs) && rawPairs.length > 0) {
        rawPairs.forEach((item: string) => {
          const parts = item.split(':');
          if (parts.length === 2) {
            const apo = parts[0].trim();
            const modi = parts[1].trim();
            const group = this.createCustomerPairGroup(apo, modi);
            customerPairsArray.push(group);
          } else {
            //console.warn('Invalid pair skipped:', item);
          }
        });
      } 
      this.editAccountForm.setControl('customer_pairs_edit', customerPairsArray);
      this.intialUpdateAccount = {
      account: this.editAccountForm.get('account')?.value,
      pod: this.editAccountForm.get('pod')?.value,
      master_pod: this.editAccountForm.get('master_pod')?.value,
      secondary_account: this.editAccountForm.get('secondary_account')?.value,
      account_short_name: this.editAccountForm.get('account_short_name')?.value,
      primary_account: this.editAccountForm.get('primary_account')?.value,
      customer_name: this.editAccountForm.get('customer_name')?.value,
      customer_code: this.editAccountForm.get('customer_code')?.value,
      moc_dates: this.editAccountForm.get('moc_dates')?.value,
      moc_start: this.editAccountForm.get('moc_start')?.value,
      moc_end: this.editAccountForm.get('moc_end')?.value,
      customer_pairs_edit:  this.editAccountForm.get('customer_pairs_edit')?.getRawValue()
      //moc_start: this.editAccountForm.get('moc_start')?.value,
    };
    
    }) 
    this.modalRef = this.modalService.show(this.EditAccountPopup, {
      class: 'modal-dialog-centered modal-dialog-add-account',
      ignoreBackdropClick: true
    });
  }

  createCustomerPairGroup(apo: string, modi: string): FormGroup {
  return this.fb.group({
    apo_customer: [apo],
    modi_customer: [modi]
  });
}

  close1() {    
    if (this.modalRef)
      this.modalRef.hide();
     const modalBackdrop = document.querySelector('bs-modal-backdrop.modal-backdrop');
    if(modalBackdrop)
      document.body.removeChild(modalBackdrop);  
  }

  checkTextOnly(event: KeyboardEvent){       
      const keyCode = event.keyCode;
      const input = event.target as HTMLInputElement;
      const value = input.value;
      const cursorPosition = input.selectionStart ?? value.length;
      const isLetter = (keyCode >= 65 && keyCode <= 90) || (keyCode >= 97 && keyCode <= 122);
      const isSpace = keyCode === 32;
      const isBackspace = keyCode === 8;
      const isDelete = keyCode === 46;
      const isArrowKey = keyCode >= 37 && keyCode <= 40;
      // Disallow non-letters and non-space characters
      if (!isLetter && !isSpace && !isBackspace && !isDelete && !isArrowKey) {
        event.preventDefault();
        return;
      }
      // Disallow leading space
      if (isSpace && cursorPosition === 0) {
        event.preventDefault();
        return;
      }
      // Disallow consecutive spaces
      if (
        isSpace &&
        (value[cursorPosition - 1] === ' ' || value[cursorPosition] === ' ')
      ) {
        event.preventDefault();
        return;
      }
    }

    checkTextOnlyAndUpper(event: KeyboardEvent) {
      const input = event.target as HTMLInputElement;
      const value = input.value;
      const cursorPosition = input.selectionStart ?? value.length;
      const key = event.key;
      const isLetter = /^[a-zA-Z]$/.test(key);
      const isBackspace = key === 'Backspace';
      const isDelete = key === 'Delete';
      const isArrowKey = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
      // Allow backspace, delete, and arrow keys
      if (isBackspace || isDelete || isArrowKey) return;
      // Disallow space and any character that is not a letter
      if (!isLetter) {
        event.preventDefault();
        return;
      }
      // Build predicted value with uppercase character
      const newChar = key.toUpperCase();
      const predictedValue = value.slice(0, cursorPosition) + newChar + value.slice(cursorPosition);
      // Disallow if predicted length exceeds 4
      if (predictedValue.length > 4) {
        event.preventDefault();
        return;
      }
      // Insert uppercase character manually
      event.preventDefault();
      if (!this.isFromEdit) {
        this.addAccountForm.patchValue({ 'account_short_name': predictedValue });
      } else {
        this.editAccountForm.patchValue({ 'account_short_name': predictedValue });
      }
      // Move cursor manually
      const newCursorPos = cursorPosition + 1;
      input.setSelectionRange(newCursorPos, newCursorPos);
  } 


  
  checkTextNumOnly(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;
    const value = input.value;
    const cursorPosition = input.selectionStart ?? value.length;
    const key = event.key;
    const isAlphanumeric = /^[a-zA-Z0-9&\-_]$/.test(key);
    const isSpace = key === ' ';
    const isBackspace = key === 'Backspace';
    const isDelete = key === 'Delete';
    const isArrowLeft = key === 'ArrowLeft';
    const isArrowRight = key === 'ArrowRight';
    // Block special characters
    if (!isAlphanumeric && !isSpace && !isBackspace && !isDelete && !isArrowLeft && !isArrowRight) {
      event.preventDefault();
      return;
    }
    // Disallow leading space
    if (isSpace && cursorPosition === 0) {
      event.preventDefault();
      return;
    }
    // Disallow consecutive spaces
    if (
      isSpace &&
      (value[cursorPosition - 1] === ' ' || value[cursorPosition] === ' ')
    ) {
      event.preventDefault();
      return;
    }
  }

  validateNotOnlyDigits(event: FocusEvent) {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim();
    // Remove all spaces
    const cleanValue = value.replace(/\s+/g, '');
    if (/^\d+$/.test(cleanValue)) {
      // Only digits → clear the input
      input.value = '';
    }else{
      this.checkAccountIsExist();
    }
  }


    checkAlphaNumericOnly(event){ 
      const keyCode = event.keyCode;
      if ((keyCode != 16) &&
      !(keyCode >= 48 && keyCode <= 57) &&      
        !(keyCode >= 65 && keyCode <= 90) &&    
        !(keyCode === 32)  && !(keyCode === 8)   && !(keyCode === 46)                  // space
      ) {
        event.preventDefault();
      }
    }

    checkAlphaNumericOnlyUpper(event: KeyboardEvent) {
      const input = event.target as HTMLInputElement;
      const value = input.value;
      const cursorPosition = input.selectionStart ?? value.length;
      const key = event.key;
      const isLetter = /^[a-zA-Z]$/.test(key);
      const isDigit = /^[0-9]$/.test(key);
      const isSpace = key === ' ';
      const isBackspace = key === 'Backspace';
      const isDelete = key === 'Delete';
      const isArrowKey = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key);
      // Allow navigation and deletion keys
      if (isBackspace || isDelete || isArrowKey) return;
      // Block anything that's not alphanumeric or space
      if (!isLetter && !isDigit) {
        event.preventDefault();
        return;
      }
      // Build predicted value if key is pressed
      const newChar = isLetter ? key.toUpperCase() : key;
      const predictedValue = value.slice(0, cursorPosition) + newChar + value.slice(cursorPosition);
      // Enforce max length of 6
      if (predictedValue.length > 6) {
        event.preventDefault();
        return;
      }
      // Insert uppercase letter or digit manually
      event.preventDefault();
      if (!this.isFromEdit)
        this.addAccountForm.patchValue({'customer_code':predictedValue});
      else{
        this.editAccountForm.patchValue({'customer_code':predictedValue})
      }
      //input.value = predictedValue;
      input.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
    }


  checkNumbersOnly(event) {
    const keyCode = event.keyCode;
    if (
      !(keyCode >= 48 && keyCode <= 57) &&  // Numbers 0–9
      keyCode !== 8 &&                      // Backspace
      keyCode !== 46                       // Delete
    ) {
      event.preventDefault();
    }
  }

   allowOnlyNumbers(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete'];
    if (
      (event.key >= '0' && event.key <= '9') || 
      allowedKeys.includes(event.key)
    ) {
      // Allow key
    } else {
      event.preventDefault();
    }
  }

  validateRange(form: FormGroup, controlName: string): void {
    const control = form.get(controlName);
    if (!control) return;
    const value = control.value;
    if (value === '') return;
    const numericValue = parseInt(value, 10);
    if (isNaN(numericValue) || numericValue < 1 || numericValue > 31) {
      const trimmed = value.slice(0, -1);
      control.setValue(trimmed, { emitEvent: false });
    }
  }
    
  stopinput(event){
    event.preventDefault()
  }
  getDisplayText(text: string, columnWidth: number): string {
    if (!text) {
      return text;
    }
    return text.length > 15 ? text.substring(0, 15) + '...' : text
  }
  getToolTipText(ttText,column){
    //console.log('dddddd',column);
    if (column=='isActive'||column=='isActiveStatus'){
      if(ttText==0){
        ttText = 'No';
      }else{
        ttText = 'Yes';
      }
    }
    return ttText;
  } 

  enableDisableAccount(datatopass,event){
      this.enableDisableAccountData = datatopass;   
      this.modalRef = this.modalService.show(this.enableDisableAccountPopUp, {
          class: 'modal-dialog-centered minpopup',
          ignoreBackdropClick: true
        });
      return;
    }

    SendApiCallForEnableDisbaled(){
      this.modalRef.hide();
      let headerParams = 
    {
    }
      this.api_service.updateAccountEnaledDisable(headerParams,this.enableDisableAccountData).subscribe((response: any) => { 
        this.filterParams = {};
        this.selectedActiveNew = '2';
        this.selectedRoleNew = 'Account';
        this.filterByRoles = false;
        this.filterByActive = false;
        if (response.error) {
          this.file_download.openSnackBar_2(response.data?.message,2); 
          this.ApiMethod({ pageIndex: this.paginator.pageIndex + 1, pageSize: this.paginator.pageSize,filterParams:this.filterParams});         
        }
        this.file_download.openSnackBar_2(response.data?.message,1);
        this.ApiMethod({pageIndex: this.paginator.pageIndex + 1, pageSize: this.paginator.pageSize,filterParams:this.filterParams});      
         //dUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
      });
    }

    getbtndisbled(){        
      if(this.addAccountForm.invalid||this.accountIsExist)
        return true;
      else{
        return false;
      }  
    }

  getbtndisbledEdit(){  
    if(this.editAccountForm.invalid)
      return true;
    else{     
      const isChanges = this.hasFormChanged();
      if (!isChanges){
        return true;
      }
      return false;
    }  
  }
  hasFormChanged(): boolean {
      const currentFormValue = this.editAccountForm.getRawValue();
      for (const key in this.intialUpdateAccount) {
        if (!this.intialUpdateAccount.hasOwnProperty(key)) continue;
        const initialValue = this.intialUpdateAccount[key];
        const currentValue = currentFormValue[key];
        // Special handling for customer_pairs_edit
        if (key === 'customer_pairs_edit') {
          if (!Array.isArray(currentValue)) return true;
          // Rule: If any entry has BOTH apo and modi filled, consider it a change
          const hasValidFilledPair = currentValue.some((pair: any) => {
            const apo = pair.apo_customer?.trim();
            const modi = pair.modi_customer?.trim();
            return apo && modi;
          });
          if (hasValidFilledPair) {
            return true; // At least one complete pair means change
          } else {
            continue; // All pairs are empty/incomplete, treat as unchanged
          }
        }
        // Array comparison for other fields
        else if (Array.isArray(initialValue) && Array.isArray(currentValue)) {
          if (JSON.stringify(initialValue) !== JSON.stringify(currentValue)) {
            return true;
          }
        }
        // Primitive or object comparison
        else if (initialValue !== currentValue) {
          return true;
        }
      }
      return false; // No changes detected
    }

  DownloadReport(){
    this.isFromEdit = false;
    this.isLoading = true;
      this.http.post(this.baseUrl + '/account/account-details-report', { pageIndex: this.paginator.pageIndex +1, pageSize: this.paginator.pageSize,filterParams:this.filterParams }, {
        responseType: 'blob',
        observe: 'response'
      })    
    .subscribe(response => {
      this.isLoading = false;
      const blob = new Blob([response.body!], { type: 'text/csv' });
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = 'account_details_report.csv';
      if (contentDisposition) {
        const matches = /filename="?([^"]+)"?/.exec(contentDisposition);
        if (matches != null && matches[1]) {
          filename = matches[1];
        }
      } 
      // Create a link and click it
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(link.href);
    }, error => {
      console.error('Error downloading the file', error);
      //alert('Failed to download report.');
    });  
  }

   checkAccountIsExist(){
    this.isLoading = true;
      const accountName = this.addAccountForm.get('account').value;
      if(accountName==''||accountName==null){
        this.accountIsExist = false;
        this.isLoading = false;
        this.addAccountForm.get('account')?.setErrors(null);
        return;
      }else{
          this.api_service.checkAccountNameIsExist(accountName).subscribe((res:any)=>{
          this.accountIsExist = res;
           this.isLoading = false;
          if (this.accountIsExist) {
            this.addAccountForm.get('account')?.setErrors({ accountExists: true }); 
          } else {
            this.addAccountForm.get('account')?.setErrors(null);
          }
        //  this.isunileverMail = true;          
        })
      }
    }


}
