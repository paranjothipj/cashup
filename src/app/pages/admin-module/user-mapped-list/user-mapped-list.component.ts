import { NgClass, NgIf, NgFor } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AfterViewInit, ChangeDetectorRef, Component, HostListener, inject, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { C } from '@fullcalendar/core/internal-common';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { Subject, takeUntil } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { environment } from 'src/environments/environment';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-user-mapped-list',
  templateUrl: './user-mapped-list.component.html',
  styleUrls: ['./user-mapped-list.component.css'],
    standalone: true,
  imports: [MatTableModule, MatTabsModule, MatFormFieldModule,MatPaginatorModule, MatSortModule,
    MatInputModule, MatTooltipModule,
    MatExpansionModule, MatProgressSpinnerModule,
    FormsModule,MatFormFieldModule,NgClass,NgIf,NgFor,MatSlideToggleModule, ReactiveFormsModule,
        MatExpansionModule, MatProgressSpinnerModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatRadioModule,
        MatButtonModule,
        NgxMatSelectSearchModule,
        ReactiveFormsModule,
        MatCheckboxModule,MatIconModule],
})

export class UserMappedListComponent implements OnInit, AfterViewInit , OnDestroy{
  
      
  filterByAccount: boolean = false;
  filterBySmallC: boolean = false; 
  @ViewChild('EnableDisableMapping') EnableDisableMapping: TemplateRef<any>;  
  @ViewChild('AddUserPopup') AddUserPopup: TemplateRef<any>;
  @ViewChild('updateUserPopup') updateUserPopup: TemplateRef<any>;
  @ViewChild('addMappingViaPlusPopup') addMappingViaPlusPopup: TemplateRef<any>;
  @ViewChild('UpdateRolePopup') UpdateRolePopup: TemplateRef<any>;
  @ViewChild('userOnboardConfirmation') userOnboardConfirmation: TemplateRef<any>;
  @ViewChild('userUpdateConfirmation') userUpdateConfirmation: TemplateRef<any>;
  @ViewChild('MappingExistingPopup') MappingExistingPopup: TemplateRef<any>;
  @ViewChild('confirmRoleUpdate') confirmRoleUpdate: TemplateRef<any>;
  readonly dialog = inject(MatDialog);
  addMappingForm: FormGroup;
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('sort1') sortSummary!: MatSort;
  @ViewChild('detailsPaginator') detailsPaginator: MatPaginator;
  @ViewChild('sort2') detailsSort!: MatSort;
   @ViewChild('ActionPendingpoppup') ActionPendingpoppup: TemplateRef<any>;
  displayedColumns: any;
  activeUserColumns : any;  
  isLoading: boolean = false;
  triggerFrom = 'Adduser';  
  errorMsgToshow: string = ''; 
  selectedAccountNew: string ="Account";
  selectedSmallCNew: string ="SmallC";
  selectedIsActive: string ="Active";
  selectedBu: string ="BU";
  filterByRoles: boolean = false;
  filterByBuUnit: boolean = false; 
  modalRef: BsModalRef;
  enableDisableUserMappData: any;
  reloadNeed: boolean = false;
  selectedTab: string = 'Mapped users';
  dataSource: MatTableDataSource<any>;
  detailsDataSource: MatTableDataSource<any>;
  roleFilter: string = '';
  roles: string[] = ['Admin', 'User', 'Viewer', 'Editor', 'Manager','CSP TME Manager'];
  filteredRoles: string[] = [...this.roles];  
  emailIdIsExist: boolean = false;
  selectedRole: string = 'Role';
  accounts: string[] = [
    'Flipkart',
    'Amazon',
    'Blinkit',
    '1 Mg',
    'Nykka',
    'Bigbasket',
  ];
  BuUnitsList: string [] =[];
    smallc: string[] = [
      'HFD',
      'Skin Care',
      'Foods',
      'Makeup',
      'Health Care',
      'Personal Care',
    ];
    emailInput: any;
    addMapFrom: string;
    filteredAccounts: string[] = [...this.accounts];
    filteredSmallc: string[] = [...this.smallc];
    public accountMultiFilterCtrl: FormControl = new FormControl();
    public roleMultiFilterCtrl: FormControl = new FormControl();    
    existMappingSearchTextCtrl: FormControl = new FormControl();;
    public smallcMultiFilterCtrl: FormControl = new FormControl();
    public selectedRoleCtrl: FormControl = new FormControl();
    public selectedAccountNewCtrl: FormControl = new FormControl();
    public selectedIsActiveCtrl: FormControl = new FormControl();
    public selectedSmallCNewCtrl: FormControl = new FormControl();
    protected _onDestroy = new Subject();
    exisitngMappingList: any;
    filteredExistingMappingData: any;
    existMappingSearchText= '';    
    isSelectedAllMapping: boolean= true;
    filterParams:any ={};
    //'account': '','smallC': '','role':'','active':''
    totalItems: number =0;
    mailToPassParams: string = '';
    isEnableApplyFilter: boolean = false;
    showClearbtn: boolean = false;
    baseUrl = environment.baseUrl;
    userForm: FormGroup;
    updateRoleForm: FormGroup;
    triggerOnBoardMail: boolean = true;
    updateUserForm: FormGroup;     
    updateUserFormPlus: FormGroup;     
    isSubmitBtnDisble: boolean = true; 
    intialUpdateUserValue: any;
    intialUpdateUserValuePlus: any;
    ExistingMappingDataOrg: any;  
    removedExistingMappingDataTrack: any =[];  
    role_update_user: string = '';
    isunileverMail: boolean = true;
    ShowExistingMappingDatatoList: any = [];
    isHoldonExisingData: boolean = false;    
    selectAllCheckedAddUser:boolean =false;
    formExistingremoved: boolean =true;
    enablebtnFrommgr: boolean =true;  
    initialMappingState: any[] = [];
    initialMappingStatePlus: any[] = [];
  constructor(private api_service : ApiService,private http: HttpClient,
    private cdRef: ChangeDetectorRef, private file_download : FileDownloadService,private router: Router, private fb: FormBuilder,private modalService: BsModalService,){}

    @HostListener('document:click', ['$event'])
        onDocumentClick(event: MouseEvent): void {
          const targetElement = event.target as HTMLElement;
          if (targetElement.nodeName=='BS-MODAL-BACKDROP' || targetElement.nodeName =='MODAL-CONTAINER'){
            console.log('hodingdata:: ',this.isHoldonExisingData);
            //if(!this.isHoldonExisingData)
              this.close1();
            if(this.selectedTab=='Mapped users'){
             this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams });
            }
          }  
        }
    addUser(){
      if (this.modalRef)
        this.modalRef.hide();
      this.emailIdIsExist = false;
      this.filteredRoles = [...this.roles];
      this.filteredSmallc = [...this.smallc];
      this.filteredAccounts = [...this.accounts];
      this.isunileverMail = true;
      if (this.ShowExistingMappingDatatoList==0){
        this.userForm.reset();
        this.selectedRole ='Role';
       // this.userForm.patchValue({'role':null});
      }else{
        this.ShowExistingMappingDatatoList = [];
        this.filteredExistingMappingData = this.exisitngMappingList;
      }
     
      this.modalRef = this.modalService.show(this.AddUserPopup, { class: 'modal-dialog-centered' });
      console.clear();
    }
    isAllSelectedAccountAddUser(){
      const selected = this.userForm.get('accounts')?.value || [];
      return this.filteredAccounts.length > 0 &&
            this.filteredAccounts.every(smallc => selected.includes(smallc));
    }

    isIndeterminateAccountSelectionAdduser(): boolean {
      const selected = this.userForm.get('smallc_update_user')?.value || [];
      const selectedFiltered = selected.filter(acc => this.filteredSmallc.includes(acc));
      return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredSmallc.length;
    }
    toggleAllSelectionAccountAddUser(): void {
      const control = this.userForm.get('accounts');
      if (!control) return;
      const selected: string[] = control.value || [];
      const filtered: string[] = this.filteredAccounts;
      const allSelected = filtered.every(acc => selected.includes(acc));
      if (allSelected) {
        control.setValue(selected.filter(acc => !filtered.includes(acc)));
      } else {
        control.setValue(Array.from(new Set([...selected, ...filtered])));
      }
    }
    isAllSelectedSmallcAddUser(): boolean {
    const selected = this.userForm.get('smallc')?.value || [];
    return this.filteredSmallc.length > 0 &&
          this.filteredSmallc.every(acc => selected.includes(acc));
  }
   isIndeterminateSmallcSelectionAdduser(): boolean {
    const selected = this.userForm.get('smallc')?.value || [];
    const selectedFiltered = selected.filter(acc => this.filteredSmallc.includes(acc));
    return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredSmallc.length;
  }
    submitUserDetailsToApi(){   
      this.isLoading =true; 
      const accontsArray = this.userForm.value.accounts.filter(item => item !== "All");
      const smallcArray = this.userForm.value.smallc.filter(item => item !== "All");
      let bodyParams ={'UserDetails':{'Email':this.userForm.value.email_create,
        'FirstName':this.userForm.value.firstName,
        'RoleName':this.userForm.value.role,
        'LastName':this.userForm.value.lastName,
        'createdBy': localStorage.getItem('email'),
        'IsManager': this.userForm.value.is_manager?1:0,},
        'account':accontsArray,
        'smallC': smallcArray,
        'onboardMailTrigger': this.triggerOnBoardMail
      }    
      let headerParams = {'account':accontsArray.join(","),
        'smallC': smallcArray.join(",")
      }
      this.api_service.createUser(headerParams,bodyParams).subscribe((res:any)=>{
        this.isLoading =false;  
        if(res.messageCode==200){
           if (res.data.message=='Mapping already exists'){
            this.isHoldonExisingData = true;
            this.ShowExistingMappingDatatoList = JSON.parse(res.data.details);
            this.triggerFrom = 'Adduser'; 
             
          }else{
            // if (res.error){
            //   this.errorMsgToshow = res.data.message;// 'Action is pending';
            //   const modalBackdrop = document.createElement('bs-modal-backdrop');
            //   modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
            //   document.body.appendChild(modalBackdrop);
            //   this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            //     class: 'modal-dialog-centered modal-dialog-enable-disable-mapping'
            //   });
             
            // }
            this.file_download.openSnackBar_2(res.data.message,1);
            this.close1();
            this.userForm.reset();
             if (this.selectedTab =='Unmapped roles'){
              this.getUnMappedRolesDetails();       
              }
            else {
              this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
              }
          }
          //this.file_download.openSnackBar_2(res.message,1);
          //this.userForm.reset();
        }
      });
    }

    toggleAllSelectionSmallcAddUser(){ 
      const control = this.userForm.get('smallc');
      if (!control) return;
      const selected: string[] = control.value || [];
      const filtered: string[] = this.filteredSmallc;
      const allSelected = filtered.every(acc => selected.includes(acc));
      if (allSelected) {
        control.setValue(selected.filter(acc => !filtered.includes(acc)));
      } else {
        control.setValue(Array.from(new Set([...selected, ...filtered])));
      } 
    }
 toggleAllSelectionSmallcUpdateUserPlus(): void {
      const control = this.updateUserFormPlus.get('smallc_update_user');
      if (!control) return;
      const selected: string[] = control.value || [];
      const filtered: string[] = this.filteredSmallc;
      const allSelected = filtered.every(acc => selected.includes(acc));
      if (allSelected) {
        control.setValue(selected.filter(acc => !filtered.includes(acc)));
      } else {
        control.setValue(Array.from(new Set([...selected, ...filtered])));
      }
    }
    toggleAllSelectionSmallcUpdateUser(): void {
      const control = this.updateUserForm.get('smallc_update_user');
      if (!control) return;
      const selected: string[] = control.value || [];
      const filtered: string[] = this.filteredSmallc;
      const allSelected = filtered.every(acc => selected.includes(acc));
      if (allSelected) {
        control.setValue(selected.filter(acc => !filtered.includes(acc)));
      } else {
        control.setValue(Array.from(new Set([...selected, ...filtered])));
      }
    }
    toggleAllSelection() {
      const control = this.userForm.get('accounts');
      if (!control) return;
      const selected = control.value || [];
      const filtered = this.filteredAccounts;
      if (this.isAllSelectedAccountAddUser()) {
        const newSelection = selected.filter((v: string) => !filtered.includes(v));
        control.setValue(newSelection);
      } else {
        const newSelection = Array.from(new Set([...selected, ...filtered]));
        control.setValue(newSelection);
      }
    }

    toggleAllSelectionUpdateUser() {
    const control = this.updateUserForm.get('accounts_user_update');
    if (!control) return;
    const selected = control.value || [];
    const filtered = this.filteredAccounts;
    if (this.isAllSelectedAccountUpdateUser()) {
      const newSelection = selected.filter((v: string) => !filtered.includes(v));
      control.setValue(newSelection);
    } else {
      const newSelection = Array.from(new Set([...selected, ...filtered]));
      control.setValue(newSelection);
    }
  }

   toggleAllSelectionUpdateUserPlus() {
    const control = this.updateUserFormPlus.get('accounts_user_update');
    if (!control) return;
    const selected = control.value || [];
    const filtered = this.filteredAccounts;
    if (this.isAllSelectedAccountUpdateUserplus()) {
      const newSelection = selected.filter((v: string) => !filtered.includes(v));
      control.setValue(newSelection);
    } else {
      const newSelection = Array.from(new Set([...selected, ...filtered]));
      control.setValue(newSelection);
    }
  }
   isAllSelectedAccountUpdateUser(): boolean {
    const selected = this.updateUserForm.get('accounts_user_update')?.value || [];
    return this.filteredAccounts.length > 0 &&
          this.filteredAccounts.every(acc => selected.includes(acc));
  }
    isAllSelectedAccountUpdateUserplus(): boolean {
    const selected = this.updateUserFormPlus.get('accounts_user_update')?.value || [];
    return this.filteredAccounts.length > 0 &&
          this.filteredAccounts.every(acc => selected.includes(acc));
  }
   isIndeterminateSmallCSelection(): boolean {
    const selected = this.updateUserForm.get('smallc_update_user')?.value || [];
    const selectedFiltered = selected.filter(acc => this.filteredSmallc.includes(acc));
    return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredSmallc.length;
  }
  isIndeterminateAccountSelection(): boolean {
    const selected = this.updateUserForm.get('accounts_user_update')?.value || [];
    const selectedFiltered = selected.filter(acc => this.filteredAccounts.includes(acc));
    return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredAccounts.length;
  }
  isAllSelectedSmallcUpdateUser(): boolean {
    const selected = this.updateUserForm.get('smallc_update_user')?.value || [];
    return this.filteredSmallc.length > 0 &&
          this.filteredSmallc.every(acc => selected.includes(acc));
  }

  isAllSelectedSmallcUpdateUsePlus(): boolean {
    const selected = this.updateUserFormPlus.get('smallc_update_user')?.value || [];
    return this.filteredSmallc.length > 0 &&
          this.filteredSmallc.every(acc => selected.includes(acc));
  }
 
    checkMailIdIsExist(){
      const emailid = this.userForm.get('email_create').value;
      if(emailid==''||emailid==null){
        this.emailIdIsExist = false;
        return;
      }
      const emailRegex =/^[a-zA-Z0-9._%+-]+@unilever\.com$/i///^[a-zA-Z0-9._%+-]+@unilever\.com$/; //// /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z0-9]{2,}$/;
      //this.userForm.get('email_create').status=='VALID'&&
      if (emailRegex.test(emailid)){
        let daataTopass = {'email':emailid};
        this.emailIdIsExist =true;
        this.api_service.checkMailIsExist(daataTopass).subscribe((res:any)=>{
          this.emailIdIsExist = res;
          this.isunileverMail = true;
          if (this.emailIdIsExist==true){
            this.userForm.get('email_create').setErrors({invalid: true });
          }
        })
      }else{
        this.isunileverMail = false;
        this.emailIdIsExist =false;
        this.userForm.get('email_create').setErrors({invalid: true });
      }
    }  
    removeAccount(val){
    let accounts = this.userForm.get('accounts')?.value || [];
    accounts = accounts.filter(acc => acc !== val);
   let acaccounts = accounts.filter(acc => acc !== 'All');
   if (acaccounts.length ==0){
    this.userForm.get('accounts')?.markAsPristine();
    this.userForm.get('accounts')?.reset();
    this.userForm.get('accounts')?.setValue([]); 
    this.userForm.get('accounts')?.markAsUntouched(); 
    this.userForm.get('accounts')?.updateValueAndValidity(); 
    this.filteredAccounts = this.accounts;
    this.cdRef.detectChanges();
   }else{
     this.userForm.get('accounts')?.setValue(accounts);
   }
  }

  removeAccountUserUpdate(val){
    let accounts = this.updateUserForm.get('accounts_user_update')?.value || [];
    accounts = accounts.filter(acc => acc !== val);
    let acaccounts = accounts.filter(acc => acc !== 'All');
   if (acaccounts.length ==0){
    this.updateUserForm.get('accounts_user_update')?.markAsPristine();
    this.updateUserForm.get('accounts_user_update')?.reset();
    this.updateUserForm.get('accounts_user_update')?.setValue([]); 
    this.updateUserForm.get('accounts_user_update')?.markAsUntouched(); 
    this.updateUserForm.get('accounts_user_update')?.updateValueAndValidity(); 
     this.filteredAccounts = this.accounts;
    this.cdRef.detectChanges();
   }else{
    this.updateUserForm.get('accounts_user_update')?.setValue(accounts);
   }
  }

   removeAccountUserUpdatePlus(val){
    let accounts = this.updateUserFormPlus.get('accounts_user_update')?.value || [];
    accounts = accounts.filter(acc => acc !== val);
    let acaccounts = accounts.filter(acc => acc !== 'All');
   if (acaccounts.length ==0){
    this.updateUserFormPlus.get('accounts_user_update')?.markAsPristine();
    this.updateUserFormPlus.get('accounts_user_update')?.reset();
    this.updateUserFormPlus.get('accounts_user_update')?.setValue([]); 
    this.updateUserFormPlus.get('accounts_user_update')?.markAsUntouched(); 
    this.updateUserFormPlus.get('accounts_user_update')?.updateValueAndValidity(); 
     this.filteredAccounts = this.accounts;
    this.cdRef.detectChanges();
   }else{
    this.updateUserFormPlus.get('accounts_user_update')?.setValue(accounts);
   }
  }

  removeSmallc(val){
    let smallC = this.userForm.get('smallc')?.value || [];
    smallC = smallC.filter(acc => acc !== val);
    let acsmalce = smallC.filter(acc => acc !== 'All');
   if (acsmalce.length ==0){
    this.userForm.get('smallc')?.markAsPristine();
    this.userForm.get('smallc')?.reset();
    this.userForm.get('smallc')?.setValue([]); 
    this.userForm.get('smallc')?.markAsUntouched(); 
    this.userForm.get('smallc')?.updateValueAndValidity(); 
    this.filteredSmallc = this.smallc;
    this.cdRef.detectChanges();
   }else{
    this.userForm.get('smallc')?.setValue(smallC);}
  }

   removeSmallcUserUpdate(val){
    let smallC = this.updateUserForm.get('smallc_update_user')?.value || [];
    smallC = smallC.filter(acc => acc !== val);
     let acsmalce = smallC.filter(acc => acc !== 'All');
   if (acsmalce.length ==0){
    this.updateUserForm.get('smallc_update_user')?.markAsPristine();
    this.updateUserForm.get('smallc_update_user')?.reset();
    this.updateUserForm.get('smallc_update_user')?.setValue([]); 
    this.updateUserForm.get('smallc_update_user')?.markAsUntouched(); 
    this.updateUserForm.get('smallc_update_user')?.updateValueAndValidity(); 
     this.filteredSmallc = this.smallc;
    this.cdRef.detectChanges();
   }else{
    this.updateUserForm.get('smallc_update_user')?.setValue(smallC);
   }
  }

   removeSmallcUserUpdatePlus(val){
    let smallC = this.updateUserFormPlus.get('smallc_update_user')?.value || [];
    smallC = smallC.filter(acc => acc !== val);
     let acsmalce = smallC.filter(acc => acc !== 'All');
   if (acsmalce.length ==0){
    this.updateUserFormPlus.get('smallc_update_user')?.markAsPristine();
    this.updateUserFormPlus.get('smallc_update_user')?.reset();
    this.updateUserFormPlus.get('smallc_update_user')?.setValue([]); 
    this.updateUserFormPlus.get('smallc_update_user')?.markAsUntouched(); 
    this.updateUserFormPlus.get('smallc_update_user')?.updateValueAndValidity(); 
     this.filteredSmallc = this.smallc;
    this.cdRef.detectChanges();
   }else{
    this.updateUserFormPlus.get('smallc_update_user')?.setValue(smallC);
   }
  }

  updateUserRole(){
    this.close1();
    // this.modalRef.hide();
    if (localStorage.getItem('email')==this.updateRoleForm.get('email_id').value){     
      this.errorMsgToshow = 'Action not allowed';// 'Action is pending';
      const modalBackdrop = document.createElement('bs-modal-backdrop');
      modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
      document.body.appendChild(modalBackdrop);
      this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
        class: 'modal-dialog-centered minpopup'
      });
      return;
    }
    const modalBackdrop = document.createElement('bs-modal-backdrop');
    modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
    document.body.appendChild(modalBackdrop);
    this.modalRef = this.modalService.show(this.confirmRoleUpdate, {
      class: 'modal-dialog-centered modal-dialog-confirm-role-update'
    });    
  }

  ApiCallForUpdateUserRole(){
    let dataTopass = {'Email': this.updateRoleForm.get('email_id').value,
      'oldRole': this.updateRoleForm.get('existing_role').value,
      'newRole': this.updateRoleForm.get('new_role').value,
    };
    this.close1();
    this.api_service.updateUserRole(dataTopass).subscribe((result:any)=>{
      this.isLoading = false;
       if (result.error){
        this.errorMsgToshow = result.data.message;
        this.close1();
         this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
                class: 'modal-dialog-centered minpopup'
              });
        return;  
      }
      this.file_download.openSnackBar_2(result.data.message, 1);
      if (this.selectedTab =='Unmapped roles'){
        this.getUnMappedRolesDetails();       
        }
      else {
        this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
        }
      //this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams });
      //this.ApiMethod(this.selectedMonthData);      
    });
  }
  updateRole(){
    this.filteredRoles = [...this.roles];
    this.updateRoleForm.reset();
    this.updateRoleForm.get('new_role').enable();
    this.updateRoleForm.get('username').enable();
    this.updateRoleForm.get('existing_role').enable();
    this.updateRoleForm.get('new_role').enable();
    this.updateRoleForm.get('is_active').enable();
    this.updateRoleForm.patchValue({'new_role':null});
    this.selectedRole ='Role';    
    this.emailIdIsExist = false;
    this.modalRef = this.modalService.show(this.UpdateRolePopup, { class: 'modal-dialog-centered modal-dialog-update-role' });
    console.clear();  
  }
    getUserDetailsusingMail(){
      const emailid = this.updateRoleForm.get('email_id')?.value || '';
      if (emailid==''){
        this.emailIdIsExist = false;
        this.updateRoleForm.reset();
        return;
      }
      const emailRegex = /^[a-zA-Z0-9._%+-]+@unilever\.com\d*$/i;
      if (this.updateRoleForm.get('email_id').status=='VALID'&&emailRegex.test(emailid)){
        let daataTopass = {'email':emailid};
        this.api_service.getUserDetails(daataTopass).subscribe((res:any)=>{
          if (res.data.message!='User details not available for the user '+emailid){
            this.updateRoleForm.patchValue({
            'username': res.data.userDetails.UserName,
            'existing_role': res.data.userDetails.RoleName,
            'is_active': res.data.userDetails.IsActive==1?'Yes':'No',
            'new_role': null
            });
            this.role_update_user = res.data.userDetails.RoleName;
            this.updateRoleForm.get('username').disable();
            this.updateRoleForm.get('is_active').disable();
            this.updateRoleForm.get('existing_role').disable();
            if (res.data.userDetails.IsActive==0){
              this.updateRoleForm.get('new_role').disable();
            }else {
              this.updateRoleForm.get('new_role').enable()
            }
          setTimeout(() => this.cdRef.detectChanges());
            this.emailIdIsExist = false;
            if (res.data.userDetails.IsActive==0){
              this.updateRoleForm.setErrors({invalid: true });
            }
          }else{
            this.updateRoleForm.patchValue({
            'username': null,
            'existing_role': null,
            'is_active': null,
            'new_role': null
            });
          this.updateRoleForm.get('email_id').setErrors({invalid: true });
            this.emailIdIsExist = true;
          }
        })
      } else{
        this.emailIdIsExist = true;
        this.updateRoleForm.patchValue({
            'username': null,
            'existing_role': null,
            'is_active': null,
            'new_role': null
            });
        this.updateRoleForm.get('email_id').setErrors({invalid: true });
      }   
    }
    checkTextOnly(event){ 
      const keyCode = event.keyCode;
      if ((keyCode != 16) &&
      // !(keyCode >= 48 && keyCode <= 57) &&      // 0-9
        !(keyCode >= 65 && keyCode <= 90) &&      // A-Z
        !(keyCode === 32)  && !(keyCode === 8)   && !(keyCode === 46)                  // space
      ) {
        event.preventDefault();
      }
    }
    stopinput(event){
      event.preventDefault()
    }

  onSubmit() {
    if (this.userForm.valid) {
      this.modalRef.hide();
      const modalBackdrop = document.createElement('bs-modal-backdrop');
      modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
      document.body.appendChild(modalBackdrop);
       this.triggerOnBoardMail = true;
      this.modalRef = this.modalService.show(this.userOnboardConfirmation, { class: 'modal-dialog-centered minpopup' });
    }
  }
  resetFilterCondtion(){
    this.selectedRoleCtrl.setValue('Role');
    this.selectedAccountNewCtrl.setValue('Account');
    this.selectedSmallCNewCtrl.setValue('SmallC');
    this.selectedIsActiveCtrl.setValue('Active');
    if (this.showClearbtn == true){
      this.filterParams ={};
      this.showClearbtn = false;
      this.emailInput ='';
      this.mailToPassParams ='';
      this.isEnableApplyFilter = false;
      this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams });
    }
  }
  
  applyFilterForMappeduser(){
    this.showClearbtn = true;
    this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams });

  }
ngOnInit() {
  this.exisitngMappingList = []
  this.filteredExistingMappingData = [...this.exisitngMappingList];  
 // this.resetFilterCondtion();
  this.selectedRoleCtrl.setValue('Role');
    this.selectedAccountNewCtrl.setValue('Account');
    this.selectedSmallCNewCtrl.setValue('SmallC');
    this.selectedIsActiveCtrl.setValue('Active');
  this.mailToPassParams = localStorage.getItem('userDetilsToview');
  if (this.mailToPassParams!=null &&this.mailToPassParams!=''){
    this.showClearbtn = true;
    this.isEnableApplyFilter = true;
    this.emailInput = this.mailToPassParams;   
    this.filterParams.email = this.mailToPassParams;

  }
   this.api_service.getRoles().subscribe((resultRoels:any)=>{
        this.roles = Object.values(resultRoels.data);
      //this.roles = JSON.parse(resultRoels.data);
    });
    this.api_service.getAccounts().subscribe((resultAcc:any)=>{
      this.accounts = resultAcc.data;
    });
      this.api_service.getSmallCs().subscribe((resultsmallc:any)=>{
      this.smallc = resultsmallc.data;
    });
    //this.flag = true;
    this.userForm = this.fb.group({
          firstName: [''],
          lastName: [''],
          email_create: [''],
          role: [''],
          accounts: [''],
          is_manager: [true],
          smallc: [''],
    });
    this.updateRoleForm = this.fb.group({
      email_id:[''],
      username:[''],
      existing_role: [''],
      new_role:[null],
      is_active:[''],
      is_manager: []
    })
    this.updateUserForm = this.fb.group({
    email_update_user: ['', [Validators.required, Validators.email]],
        username_update_user: [''],
        role_update_user: [''],
        accounts_user_update: ['',[Validators.required]],
        smallc_update_user: ['',[Validators.required]],
        is_manager_update_user: [true], 
      });
    this.updateUserFormPlus = this.fb.group({
    email_update_user: ['', [Validators.required, Validators.email]],
        username_update_user: [''],
        role_update_user: [''],
        accounts_user_update: ['',[Validators.required]],
        smallc_update_user: ['',[Validators.required]],
        is_manager_update_user: [true], 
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
    this.existMappingSearchTextCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
        this.onExisingMappingSearch();
    });
    this.selectedRoleCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
        if (val !='Role'){
          this.isEnableApplyFilter = true;
          this.filterParams.role =val;
          this.showClearbtn = false;
        }
    });
    this.selectedAccountNewCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
      if (val !='Account'){
        this.isEnableApplyFilter = true;
        this.filterParams.account = val;
        this.showClearbtn = false;

      }
        
    });
    this.selectedSmallCNewCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
        if (val !='SmallC'){
          this.isEnableApplyFilter = true;
          this.filterParams.smallC = val;
          this.showClearbtn = false;
        }      
    });
    this.selectedIsActiveCtrl.valueChanges
      .pipe(takeUntil(this._onDestroy))
      .subscribe((val) => {
      if (val !='Active'){
        this.isEnableApplyFilter = true;
        this.filterParams.active = val;
        this.showClearbtn = false;
      }
       
    });
    this.userForm.get('accounts')?.valueChanges.subscribe((selected: string[]) => {
      if (selected!=null&&this.filteredAccounts.length > 0 &&
        !this.filteredAccounts.every(account => selected.includes(account))) {
        let newacc =selected.filter((acc)=>acc!='All')
        this.userForm.patchValue({'accounts':newacc},{ emitEvent: false });
      }else if(selected!=null&&this.filteredAccounts.length > 0 &&
        this.filteredAccounts.every(account => selected.includes(account))){
          selected.unshift('All');
          this.userForm.patchValue({'accounts':selected},{ emitEvent: false });
        }
    });

    this.userForm.get('smallc')?.valueChanges.subscribe((selected: string[]) => {
      if (selected!=null&&this.filteredSmallc.length > 0 &&
        !this.filteredSmallc.every(account => selected.includes(account))) {
     
        let newacc =selected.filter((acc)=>acc!='All')
        this.userForm.patchValue({'smallc':newacc},{ emitEvent: false });
      }else if(selected!=null&&this.filteredSmallc.length > 0 &&
        this.filteredSmallc.every(account => selected.includes(account))){
          selected.unshift('All');
          this.userForm.patchValue({'smallc':selected},{ emitEvent: false });
        }
    });


     this.updateUserForm.get('accounts_user_update')?.valueChanges.subscribe((selected: string[]) => {
      if (selected!=null&&this.filteredAccounts.length > 0 &&
        !this.filteredAccounts.every(account => selected.includes(account))) {
        this.selectAllCheckedAddUser = false;
        let newacc =selected.filter((acc)=>acc!='All')
        this.updateUserForm.patchValue({'accounts_user_update':newacc},{ emitEvent: false });
      }else if(selected!=null&&this.filteredAccounts.length > 0 &&
        this.filteredAccounts.every(account => selected.includes(account))){
          this.selectAllCheckedAddUser = true;
          selected.unshift('All');
          this.updateUserForm.patchValue({'accounts_user_update':selected},{ emitEvent: false });
        }
      if (selected!=null&&selected.length>0){
      
      }else{
        this.updateUserForm.get('smallc_update_user')?.clearValidators();
      }
      if(selected==null&&this.updateUserForm.get('smallc_update_user')?.value?.length==0){
         this.updateUserForm.get('smallc_update_user')?.clearValidators();
         this.updateUserForm.get('accounts_user_update')?.clearValidators();

      }
    });

    this.updateUserForm.get('smallc_update_user')?.valueChanges.subscribe((selected: string[]) => {
      if (selected!=null&&this.filteredSmallc.length > 0 &&
        !this.filteredSmallc.every(account => selected.includes(account))) {
     
        let newacc =selected.filter((acc)=>acc!='All')
        this.updateUserForm.patchValue({'smallc_update_user':newacc},{ emitEvent: false });
      }else if(selected!=null&&this.filteredSmallc.length > 0 &&
        this.filteredSmallc.every(account => selected.includes(account))){
          selected.unshift('All');
          this.updateUserForm.patchValue({'smallc_update_user':selected},{ emitEvent: false });
        }
      if (selected!=null&&selected.length>0){
       // this.updateUserForm.get('accounts_user_update')?.setValidators(Validators.required);
      }else{
        this.updateUserForm.get('accounts_user_update')?.clearValidators();
      }
       if(selected==null&&this.updateUserForm.get('accounts_user_update')?.value?.length==0){
         this.updateUserForm.get('smallc_update_user')?.clearValidators();
         this.updateUserForm.get('accounts_user_update')?.clearValidators();
      }
    }); 
    /**
     * update user from unmapped roles plus icon
    */


    this.updateRoleForm.get('email_id')?.valueChanges.subscribe((selected: string) => {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@unilever\.com\d*$/;
      if (!emailRegex.test(selected)){
        this.updateRoleForm.get('email_id').setErrors({invalid: true });
      }
    });  
    this.intialUpdateUserValue = {
      is_manager_update_user: this.updateUserForm.get('is_manager_update_user')?.value,
      accounts_user_update: [...(this.updateUserForm.get('accounts_user_update')?.value || [])],
      smallc_update_user: [...(this.updateUserForm.get('smallc_update_user')?.value || [])]
    };
    this.updateUserForm.setValidators(this.accountsAndSmallCComboValidator());
    
    /**For Click Plus icon for add mapping */
    this.updateUserFormPlus.get('accounts_user_update')?.valueChanges.subscribe((selected: string[]) => {
      if (selected!=null&&this.filteredAccounts.length > 0 &&
        !this.filteredAccounts.every(account => selected.includes(account))) {
          this.selectAllCheckedAddUser = false;
          let newacc =selected.filter((acc)=>acc!='All')
          this.updateUserFormPlus.patchValue({'accounts_user_update':newacc},{ emitEvent: false });
        }else if(selected!=null&&this.filteredAccounts.length > 0 &&
          this.filteredAccounts.every(account => selected.includes(account))){
          this.selectAllCheckedAddUser = true;
          selected.unshift('All');
          this.updateUserFormPlus.patchValue({'accounts_user_update':selected},{ emitEvent: false });
        }
        if (selected!=null&&selected.length>0){
          
        }else{
          this.updateUserFormPlus.get('smallc_update_user')?.clearValidators();
        }
        if(selected==null&&this.updateUserFormPlus.get('smallc_update_user')?.value?.length==0){
          this.updateUserFormPlus.get('smallc_update_user')?.clearValidators();
          this.updateUserFormPlus.get('accounts_user_update')?.clearValidators();
        }
      });

    this.updateUserFormPlus.get('smallc_update_user')?.valueChanges.subscribe((selected: string[]) => {
      if (selected!=null&&this.filteredSmallc.length > 0 &&
        !this.filteredSmallc.every(account => selected.includes(account))) {
     
        let newacc =selected.filter((acc)=>acc!='All')
        this.updateUserFormPlus.patchValue({'smallc_update_user':newacc},{ emitEvent: false });
      }else if(selected!=null&&this.filteredSmallc.length > 0 &&
        this.filteredSmallc.every(account => selected.includes(account))){
          selected.unshift('All');
          this.updateUserFormPlus.patchValue({'smallc_update_user':selected},{ emitEvent: false });
        }
      if (selected!=null&&selected.length>0){
       // this.updateUserForm.get('accounts_user_update')?.setValidators(Validators.required);
      }else{
        this.updateUserFormPlus.get('accounts_user_update')?.clearValidators();
      }
       if(selected==null&&this.updateUserFormPlus.get('accounts_user_update')?.value?.length==0){
         this.updateUserFormPlus.get('smallc_update_user')?.clearValidators();
         this.updateUserFormPlus.get('accounts_user_update')?.clearValidators();
      }
    }); 
   
    this.intialUpdateUserValuePlus = {
      is_manager_update_user: this.updateUserFormPlus.get('is_manager_update_user')?.value,
      accounts_user_update: [...(this.updateUserFormPlus.get('accounts_user_update')?.value || [])],
      smallc_update_user: [...(this.updateUserFormPlus.get('smallc_update_user')?.value || [])]
    };
    this.updateUserFormPlus.setValidators(this.accountsAndSmallCComboValidatorPlus());
    /**End for add mapping using for plus icon */
    console.log();
 this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams });

}

  accountsAndSmallCComboValidator(): ValidatorFn {
    return (form: AbstractControl): ValidationErrors | null => {
      const accounts = form.get('accounts_user_update')?.value || [];
      const smallc = form.get('smallc_update_user')?.value || [];
      const accSelected = accounts.length > 0 && !accounts.includes('All');
      const smallcSelected = smallc.length > 0 && !smallc.includes('All');
      // Must select both or none
      if ((accSelected && !smallcSelected) || (!accSelected && smallcSelected)) {
        return { comboInvalid: true };
      }
      return null;
    };
  }

   accountsAndSmallCComboValidatorPlus(): ValidatorFn {
    return (form: AbstractControl): ValidationErrors | null => {
      const accounts = form.get('accounts_user_update')?.value || [];
      const smallc = form.get('smallc_update_user')?.value || [];
      const accSelected = accounts.length > 0 && !accounts.includes('All');
      const smallcSelected = smallc.length > 0 && !smallc.includes('All');
      // Must select both or none
      if ((accSelected && !smallcSelected) || (!accSelected && smallcSelected)) {
        return { comboInvalid: true };
      }
      return null;
    };
  }
  ngOnDestroy(): void {
    //this.sharedService.triggerMethod$.unsubscribe();
  
  }
  exportToCsv() {
    // ["roleName", "smallC", "accountName","businessUnitDesc"]
      let convertedData = this.detailsDataSource.filteredData .map(item => ({
        roleName: item.roleName,
        smallC: item.smallC,
        accountName: item.accountName,
        businessUnitDesc: item.businessUnitDesc  
      })); 
      const csvData = this.convertToCSV(convertedData);
      this.downloadCSV(csvData, 'Unmapped_roles_List_Report.csv');   
  }

  convertToCSV(data: any[]): string {
    const header = this.displayedColumns.map(col => this.activeUserColumns[col]).join(',');
    const rows = data.map(row => {
      return this.displayedColumns.map(col => row[col]).join(',');
    });
    return [header, ...rows].join('\r\n');
  }

  downloadCSV(csvData: string, filename: string) {
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    a.click();
    window.URL.revokeObjectURL(url);
    this.file_download.openSnackBar_2("Report downloaded successfully", 1);
  }

  DownloadReport(){

    this.http.post(this.baseUrl + '/user/download-user-business-mapping-report', { pageIndex: this.paginator.pageIndex +1, pageSize: this.paginator.pageSize,filterParams:this.filterParams }, {
  responseType: 'blob',
  observe: 'response'
})
    // this.http.get(this.baseUrl+'/user/download-user-business-mapping-report', {
    //   responseType: 'blob',  
    //   observe: 'response'
    // })
    .subscribe(response => {
      const blob = new Blob([response.body!], { type: 'text/csv' });
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = 'User_mappings_report.csv';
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

  onExisingMappingSearch() {
    const text = this.existMappingSearchTextCtrl.value.toLowerCase();
    if (text!=''&&text!=null){
      this.filteredExistingMappingData = this.exisitngMappingList.filter(item =>
            item.customerName.toLowerCase().includes(text) ||
            item.subCategoryDesc.toLowerCase().includes(text)
          );
    }else{
      this.filteredExistingMappingData = this.ExistingMappingDataOrg;
    }
    
  }

  filterRoles() {
    const filter = this.roleMultiFilterCtrl.value.toLowerCase();
    if (filter!=''&&filter!=null){
      this.filteredRoles = this.roles.filter(role =>
      role.toLowerCase().includes(filter)
     );
    }    
    else{
      this.filteredRoles = this.roles
    }
  }
 filterAccount(){
     const filter =  this.accountMultiFilterCtrl.value.toLowerCase();
     if (filter!=''&&filter!=null){
         this.filteredAccounts = this.accounts.filter(role =>
        role.toLowerCase().includes(filter)
      );
     }else{
      this.filteredAccounts = this.accounts
     }
     
  }
  filterSmallC(){    
    const filter =  this.smallcMultiFilterCtrl.value.toLowerCase();
    if(filter!=''&&filter!=null){
       this.filteredSmallc = this.smallc.filter(role =>
      role.toLowerCase().includes(filter)
    );
    }else{
      this.filteredSmallc = this.smallc;
    }
  }

  extractEmails(input: string): string[] {
    if (!input) return [];
    const rawEmails = input.split(/[\s,]+/);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return rawEmails
      .map(email => email.trim())
      .filter(email => emailRegex.test(email));
  }

  checkmailSearch(event){
    let extractedMail = this.extractEmails(event.target.value);
    if (extractedMail.length==0)
      return;
    this.mailToPassParams = extractedMail.join(",");
    this.filterParams.email = extractedMail.join(",");
    this.isEnableApplyFilter = true;  
    this.showClearbtn = true; 
    this.applyFilterForMappeduser();
  }
  ngAfterViewInit(): void {   
    if (this.dataSource){
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sortSummary;
    }
    if (this.detailsDataSource){
      this.detailsDataSource.paginator = this.detailsPaginator;
      this.detailsDataSource.sort = this.detailsSort;
    }
    //this.cdRef.detectChanges();
      // this.dataSourceWithPageSize.paginator = this.paginatorPageSize;
  }
  getMappedUserDetails(paginateData){
    this.isLoading = true;
   //  let pagine = {pageindex: paginateData.pageIndex, pageSize:paginateData.pageSize };
     this.api_service.get_user_business_mapping_details(paginateData).subscribe((response: any) => {    
        if (response.messageCode==200){   
          localStorage.removeItem('userDetilsToview'); 
         // this.mailToPassParams = '';      
          this.displayedColumns =  response.data.columnKeys;
          this.activeUserColumns =response.data.columnHeaders;
          this.displayedColumns = ["email","userName","roleName","customerName","businessUnitDesc", "subCategoryDesc","cspSegmentDesc","isActive","isActiveStatus"]
          this.activeUserColumns = {"userName": "User name","email": "Email ID","roleName": "Role",
            "customerName": "Account","businessUnitDesc": 'Business unit',"subCategoryDesc": "Small C",
            "cspSegmentDesc": "CSP Segment","isActive": "Active","isActiveStatus": "Active Status"
        }        
        this.dataSource = this.dataSource = new MatTableDataSource(response.data.businessMappingData);
        this.totalItems = response.data.totalRecordsCount;
        if (this.paginator)
          this.paginator.length =  this.totalItems;  
        this.isLoading = false;
        }else{
          this.dataSource = new MatTableDataSource([]);
          this.isLoading = false;
        }
      });
  }
  getServerData(event?: PageEvent) {   
    this.getMappedUserDetails({ pageIndex: event.pageIndex + 1, pageSize: event.pageSize,filterParams:this.filterParams });
  }
  getUnMappedRolesDetails(){
    this.isLoading = true;
    this.api_service.get_unmapped_roles(null).subscribe((response: any) => {    
      if (response.messageCode==200){        
        this.displayedColumns =  response.data.columnKeys;
        this.activeUserColumns =response.data.columnHeaders;
        this.displayedColumns =  ["roleName", "smallC", "accountName","businessUnitDesc"]
        this.activeUserColumns = {"smallC": "Small C","roleName": "Role","accountName": "Account","businessUnitDesc": "Business Unit"}
      //this.dataSource = this.dataSource = new MatTableDataSource(response.data.businessMappingData);
        this.detailsDataSource = new MatTableDataSource(response.data.roleBusinessMappingData);
        this.BuUnitsList = response.data.buList;
        if (this.detailsPaginator)
          this.detailsPaginator.length = response.data.roleBusinessMappingData.length;
        this.detailsDataSource.paginator = this.detailsPaginator;
        this.detailsDataSource.filterPredicate = this.customFilterPredicateUnMappedRoles();
        this.detailsDataSource.sort = this.detailsSort;
        this.isLoading = false;
      }else{
        this.detailsDataSource = new MatTableDataSource([]);
        this.isLoading = false;
      }
    });
  }

  removeFilter(){
    this.selectedRole = 'Role';
    this.selectedAccountNew = 'Account';
    this.selectedSmallCNew = 'SmallC';
    this.selectedBu = 'BU';
    this.filterByAccount = false;
    this.filterBySmallC = false;
    this.filterByBuUnit = false;
    this.filterByRoles = false;
    this.detailsDataSource.filter = JSON.stringify({ rolename: '', accounts: '', smallc: '', buunit: '' });
    
    this.cdRef.detectChanges();
  }

  customFilterPredicateUnMappedRoles(): (data: any, filter: string) => boolean {    
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { rolename,accounts,smallc,buunit} = filterCriteria;
      if (rolename==''&&accounts==''&&smallc==''&&buunit=='') return true;     
      const roleMatches = !this.filterByRoles|| !rolename|| data.roleName.toLowerCase() === rolename.toLowerCase();
      const accountMatches = !this.filterByAccount || !accounts || data.accountName.toLowerCase() === accounts.toLowerCase();
      const smallCMatches = !this.filterBySmallC || !smallc || data.smallC.toLowerCase() === smallc.toLowerCase();
      const buMatches = !this.filterByBuUnit || !buunit || data.businessUnitDesc.toLowerCase() === buunit.toLowerCase();  
      return roleMatches && accountMatches && smallCMatches && buMatches;
    };
    return filterFunction;
  }

  applyFilter2(fromfilter,selValue){
    let rolename = this.selectedRole;
    let accounts = this.selectedAccountNew; 
    let smallc = this.selectedSmallCNew;  
    let buunit = this.selectedBu;  
    if (fromfilter =='role'){
      this.filterByRoles = true;
    }
    if (fromfilter =='account'){
      this.filterByAccount = true;
    } if(fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    if(fromfilter =='buUnit'){
      this.filterByBuUnit = true;
    }
    this.detailsDataSource.filter = JSON.stringify({ rolename,accounts,smallc,buunit});
    //this.cdRef.detectChanges();
  }

  onTabChange(event: MatTabChangeEvent) {
      this.selectedTab = event.tab.textLabel;
      this.selectedAccountNew = 'Account';
      this.selectedSmallCNew= 'SmallC';
      this.selectedIsActive= 'Active';
      this.selectedRole= 'Role';
      this.selectedRoleCtrl.setValue('Role');
      this.selectedAccountNewCtrl.setValue('Account');
      this.selectedSmallCNewCtrl.setValue('SmallC');
      this.selectedIsActiveCtrl.setValue('Active');
      this.filterParams = {};
      this.filterByAccount = false;
      this.filterBySmallC = false;
      this.emailInput = '';
      this.isEnableApplyFilter = false;  
      this.showClearbtn = false; 
      if (this.selectedTab =='Unmapped roles'){
       this.getUnMappedRolesDetails();       
      }
     else {
       this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
      }
    }

    addMappingViaPlusPopupOpen(mapData){
      this.updateUserFormPlus.reset();
      this.emailIdIsExist = false;
      this.filteredRoles = [...this.roles];
      this.filteredSmallc = [...this.smallc];
      this.filteredAccounts = [...this.accounts];
      this.existMappingSearchTextCtrl.setValue('');
      this.filteredExistingMappingData =[];
      this.removedExistingMappingDataTrack = [];
       if(this.modalRef)
          this.modalRef.hide();
     // if (from=='umroles'){
        this.addMapFrom = 'umroles';
        this.updateUserFormPlus.patchValue({
          'role_update_user':mapData.roleName,
          'accounts_user_update':[mapData.accountName],
          'smallc_update_user':[mapData.smallC],
        })       
      this.modalRef = this.modalService.show(this.addMappingViaPlusPopup, { class: 'modal-dialog-centered modal-dialog-update-user' });
      console.clear();
    }

    addmappUser(from?,mapData?){  
      // if (this.modalRef) 
      // this.modalRef.hide();  
      this.close1(); 
     console.log('add mappuser',from);
     this.existMappingSearchTextCtrl.setValue('');
      this.emailIdIsExist = false;
      this.filteredRoles = [...this.roles];
      this.filteredSmallc = [...this.smallc];
      this.filteredAccounts = [...this.accounts];
      if (from=='umroles'){
        this.addMapFrom = 'umroles';
        this.updateUserForm.patchValue({
          'role_update_user':mapData.roleName,
          'accounts_user_update':[mapData.accountName],
          'smallc_update_user':[mapData.smallC],
        })

      } else{
          if (this.ShowExistingMappingDatatoList.length==0){
            this.updateUserForm.reset();
            this.updateUserForm.get('email_update_user')?.setValidators(Validators.required);      
            this.updateUserForm.get('role_update_user').enable();
            this.updateUserForm.get('username_update_user').enable();
            this.updateUserForm.patchValue({'role_update_user':null});
            this.filteredExistingMappingData = [];
            this.filteredExistingMappingData = [];
            if(this.modalRef){
            this.modalRef.hide();
          }
        } else{
          this.filteredExistingMappingData = this.exisitngMappingList;   
        }   

      }
       
      this.modalRef = this.modalService.show(this.updateUserPopup, { class: 'modal-dialog-centered modal-dialog-update-user' });
      console.clear();
    }

    getUserDetailsusingMailForUpdateUser() {
      const emailid = this.updateUserForm.get('email_update_user')?.value;
      if (!emailid || emailid.trim() === '') {
        this.emailIdIsExist = false;
        this.filteredExistingMappingData = [];
        this.updateUserForm.reset();
        return;
      }
      const emailRegex = /^[a-zA-Z0-9._%+-]+@unilever\.com\d*$/i;
      if (this.updateUserForm.get('email_update_user')?.status === 'VALID' && emailRegex.test(emailid)) {
        this.isLoading = true;
        const dataToPass = { email: emailid };
        this.api_service.getUserDetails(dataToPass).subscribe((res: any) => {
          const userDetails = res?.data?.userDetails;
          if (userDetails && res.data.message !== 'User details not available for the user ' + emailid) {
            const isManager = !!userDetails.IsManager;
            // 1. Patch form with user details
            this.updateUserForm.patchValue({
              username_update_user: userDetails.UserName,
              role_update_user: userDetails.RoleName,
              is_manager_update_user: isManager,
              smallc_update_user: [],
              accounts_user_update: []
            });
            this.role_update_user = userDetails.RoleName;
            this.updateUserForm.get('username_update_user')?.disable();
            this.updateUserForm.get('role_update_user')?.disable();
            this.emailIdIsExist = false;
            document.getElementById('exisiting_mapp_search').focus();
            // 2. Set mapping-related data
            const mappings = res.data.userBusinessMappingDetails || [];
            const mappedList = mappings.map(user => ({
              customerName: user.customerName,
              subCategoryDesc: user.subCategoryDesc,
              businessMappingId: user.businessMappingId,
              is_selected: true
            }));

            this.ExistingMappingDataOrg = [...mappedList];
            this.filteredExistingMappingData = [...mappedList];
            this.exisitngMappingList = [...mappedList];
            this.isSelectedAllMapping = mappedList.length > 0;

            this.initialMappingState = JSON.parse(JSON.stringify(mappedList));
            // 3. Reset tracking state
            this.removedExistingMappingDataTrack = [];
            // 4. Store initial form values (used in getBtnDisables)
            this.intialUpdateUserValue = {
              is_manager_update_user: isManager,
              accounts_user_update: [],
              smallc_update_user: []
            };
            this.isLoading = false;
            // Reset form flags
            this.updateUserForm.markAsPristine();
            this.updateUserForm.markAsUntouched();
          } else {
            // No user found – reset form
            this.isLoading = false;
            this.emailIdIsExist = true;
            this.role_update_user = '';
            this.filteredExistingMappingData = [];
            this.ExistingMappingDataOrg = [];
            this.exisitngMappingList = [];
            this.isSelectedAllMapping = false;
            this.removedExistingMappingDataTrack = [];
            this.initialMappingState = [];
            this.updateUserForm.patchValue({
              username_update_user: null,
              role_update_user: null,
              smallc_update_user: [],
              accounts_user_update: []
            });
          }
        });
      } else {
        // Invalid email – reset form
        this.isLoading = false;
        this.emailIdIsExist = true;
        this.role_update_user = '';
        this.filteredExistingMappingData = [];
        this.ExistingMappingDataOrg = [];
        this.exisitngMappingList = [];
        this.isSelectedAllMapping = false;
        this.removedExistingMappingDataTrack = [];
        this.initialMappingState = [];

        this.updateUserForm.patchValue({
          username_update_user: null,
          role_update_user: null,
          smallc_update_user: [],
          accounts_user_update: []
        });
      }
    }

    getUserDetailsusingMailForUpdateUserPlus() {
      const emailid = this.updateUserFormPlus.get('email_update_user')?.value;
      if (!emailid || emailid.trim() === '') {
        this.emailIdIsExist = false;
        this.filteredExistingMappingData = [];
         this.updateUserFormPlus.patchValue({
              username_update_user: null,
              role_update_user: null,
              is_manager_update_user: null,
              //smallc_update_user: [],
              //accounts_user_update: []
            });
        //this.updateUserFormPlus.reset();
        return;
      }
      const emailRegex = /^[a-zA-Z0-9._%+-]+@unilever\.com\d*$/i;
      if (this.updateUserFormPlus.get('email_update_user')?.status === 'VALID' && emailRegex.test(emailid)) {
        const dataToPass = { email: emailid };
        this.api_service.getUserDetails(dataToPass).subscribe((res: any) => {
          const userDetails = res?.data?.userDetails;
          if (userDetails && res.data.message !== 'User details not available for the user ' + emailid) {
            const isManager = !!userDetails.IsManager;
            // 1. Patch form with user details
            this.updateUserFormPlus.patchValue({
              username_update_user: userDetails.UserName,
              role_update_user: userDetails.RoleName,
              is_manager_update_user: isManager,
              //smallc_update_user: [],
              //accounts_user_update: []
            });
            this.role_update_user = userDetails.RoleName;
            this.updateUserFormPlus.get('username_update_user')?.disable();
            this.updateUserFormPlus.get('role_update_user')?.disable();
            this.emailIdIsExist = false;
            document.getElementById('exisiting_mapp_search').focus();
            // 2. Set mapping-related data
            const mappings = res.data.userBusinessMappingDetails || [];
            const mappedList = mappings.map(user => ({
              customerName: user.customerName,
              subCategoryDesc: user.subCategoryDesc,
              businessMappingId: user.businessMappingId,
              is_selected: true
            }));

            this.ExistingMappingDataOrg = [...mappedList];
            this.filteredExistingMappingData = [...mappedList];
            this.exisitngMappingList = [...mappedList];
            this.isSelectedAllMapping = mappedList.length > 0;
            this.initialMappingStatePlus = [];
            this.initialMappingStatePlus = JSON.parse(JSON.stringify(mappedList));
            // 3. Reset tracking state
            this.removedExistingMappingDataTrack = [];
            // 4. Store initial form values (used in getBtnDisables)
            this.intialUpdateUserValuePlus = {
              is_manager_update_user: isManager,
              accounts_user_update: [],
              smallc_update_user: []
            };

            // Reset form flags
            this.updateUserFormPlus.markAsPristine();
            this.updateUserFormPlus.markAsUntouched();
          } else {
            // No user found – reset form
            this.emailIdIsExist = true;
            this.role_update_user = '';
            this.filteredExistingMappingData = [];
            this.ExistingMappingDataOrg = [];
            this.exisitngMappingList = [];
            this.isSelectedAllMapping = false;
            this.removedExistingMappingDataTrack = [];
            this.initialMappingStatePlus = [];
            this.updateUserFormPlus.patchValue({
              username_update_user: null,
              role_update_user: null,
             // smallc_update_user: [],
              //accounts_user_update: []
            });
          }
        });
      } else {
        // Invalid email – reset form
        this.emailIdIsExist = true;
        this.role_update_user = '';
        this.filteredExistingMappingData = [];
        this.ExistingMappingDataOrg = [];
        this.exisitngMappingList = [];
        this.isSelectedAllMapping = false;
        this.removedExistingMappingDataTrack = [];
        this.initialMappingStatePlus = [];

        this.updateUserFormPlus.patchValue({
          username_update_user: null,
          role_update_user: null,
         // smallc_update_user: [],
          //accounts_user_update: []
        });
      }
    }

    enableDisableMapping(datatopass,event,inde){
      this.enableDisableUserMappData = datatopass;
      if ((localStorage.getItem('email')==this.enableDisableUserMappData.email)){
        //this.file_download.openSnackBar_2('Action not allowed', 2);
        this.reloadNeed = true;
          this.errorMsgToshow = 'Action not allowed';// 'Action is pending';
          const modalBackdrop = document.createElement('bs-modal-backdrop');
          modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
          document.body.appendChild(modalBackdrop);
          this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            class: 'modal-dialog-centered minpopup'
          });
        //this.isLoading = true;
        //this.getMappedUserDetails({ pageIndex: this.paginator.pageIndex + 1, pageSize: this.paginator.pageSize,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams});
        return;
      }
      this.modalRef = this.modalService.show(this.EnableDisableMapping, {
        class: 'modal-dialog-centered minpopup'
      });
      
      //EnableDisableMapping
    }

  updateUserSubmit(fromm?){
    if (this.modalRef){
      this.modalRef.hide();
    }
    this.addMapFrom = fromm;//umroles
    const modalBackdrop = document.createElement('bs-modal-backdrop');
    modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
    document.body.appendChild(modalBackdrop);  
    this.ShowExistingMappingDatatoList = [];  
    this.modalRef = this.modalService.show(this.userUpdateConfirmation, { class: 'modal-dialog-centered minpopup' });
//userUpdateConfirmation
  }
  submitApiCallUpdateUser(){
  //  if(this.modalRef){
  //   this.modalRef.hide();
  //    const modalBackdrop = document.querySelector('bs-modal-backdrop.modal-backdrop');
  //   if(modalBackdrop){
  //     console.log('ddddddddsdfd');
  //     document.body.removeChild(modalBackdrop);

  //   }
  //    //this.modalRef.hide();
  //   }
  this.close1();
    this.isLoading =true;
    let headerParams;
    let bodyParams ;
    if (this.addMapFrom == 'umroles'){
      const accontsArray = this.updateUserFormPlus.value.accounts_user_update.filter(item => item !== "All");
      const smallcArray = this.updateUserFormPlus.value.smallc_update_user.filter(item => item !== "All");
      const removedMapping = this.filteredExistingMappingData.filter(item=>item.is_selected==false)
      headerParams = 
      {'mappedAccounts':accontsArray.join(","),
        'mappedSmallC': smallcArray.join(","),
        'Email':this.updateUserFormPlus.value.email_update_user,
        'roleName': this.role_update_user,
      }
      bodyParams = {
        'mappedAccounts':accontsArray,
        'mappedSmallC': smallcArray,
        'removed_existing_mapping':removedMapping,
        'is_manager':this.updateUserFormPlus.value.is_manager_update_user?1:0
      }
    }else{      
        const accontsArray = this.updateUserForm.value.accounts_user_update.filter(item => item !== "All");
        const smallcArray = this.updateUserForm.value.smallc_update_user.filter(item => item !== "All");
        const removedMapping = this.filteredExistingMappingData.filter(item=>item.is_selected==false)
        headerParams = 
        {'mappedAccounts':accontsArray.join(","),
          'mappedSmallC': smallcArray.join(","),
          'Email':this.updateUserForm.value.email_update_user,
          'roleName': this.role_update_user,
        }
        bodyParams = {
          'mappedAccounts':accontsArray,
          'mappedSmallC': smallcArray,
          'removed_existing_mapping':removedMapping,
          'is_manager':this.updateUserForm.value.is_manager_update_user?1:0
        }
    }
    this.api_service.updateUser(headerParams,bodyParams).subscribe((res:any)=>{
      if(res.messageCode==200){
        this.isLoading =false; 
        //this.file_download.openSnackBar_2(res.data?res.data.message:res.message,1);
       // return;
        if (res.data.message=='Mapping already exists'){
          
          this.isHoldonExisingData = true;
          this.triggerFrom = 'UpdateUser'; 
          this.ShowExistingMappingDatatoList = JSON.parse(res.data.details);
   
         const modalBackdrop = document.createElement('bs-modal-backdrop');
              modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
              document.body.appendChild(modalBackdrop);
          this.modalService.show(this.MappingExistingPopup, { class: 'modal-dialog-centered minpopup' });
          return;  
        }else{
          this.isLoading =false;  
           if (res.error){
            this.close1();
              this.errorMsgToshow = res.data.message;// 'Action is pending';
              //this.ShowExistingMappingDatatoList = JSON.parse(res.data.details);
              const modalBackdrop = document.createElement('bs-modal-backdrop');
              modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
              document.body.appendChild(modalBackdrop);
              this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
                class: 'modal-dialog-centered minpopup'
              });
              return;             
            } 
          this.isHoldonExisingData = false;       
          this.ShowExistingMappingDatatoList = [];
          this.file_download.openSnackBar_2(res.data.message,1);
          this.close1();
          this.userForm.reset();
          if (this.selectedTab =='Unmapped roles'){
            this.getUnMappedRolesDetails();       
            }
          else {
            this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
            }
          //this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams })
        }
      }{
        this.isLoading =false;
        this.close1();
      }
    });    
  }
    unselectAllMapping(event){
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked){
this.filteredExistingMappingData = this.exisitngMappingList.map(user => ({
            customerName: user.customerName,
            subCategoryDesc: user.subCategoryDesc,
            businessMappingId: user.businessMappingId,
            is_selected: true
          }));
    }else{
      this.filteredExistingMappingData = this.exisitngMappingList.map(user => ({
            customerName: user.customerName,
            subCategoryDesc: user.subCategoryDesc,
            businessMappingId: user.businessMappingId,
            is_selected: false
          }));
    }
    this.exisitngMappingList = this.filteredExistingMappingData;
    this.removedExistingMappingDataTrack = [];
    this.removedExistingMappingDataTrack = this.filteredExistingMappingData.filter(updatedItem => {
      const originalItem = this.ExistingMappingDataOrg.find(
        o => o.businessMappingId === updatedItem.businessMappingId
      );
      return originalItem && originalItem.is_selected !== updatedItem.is_selected;
    });

    
   // if (this.removedExistingMappingDataTrack.length>0){
//this.isSubmitBtnDisble = this.removedExistingMappingDataTrack.length==0?true:false;
    this.formExistingremoved = this.removedExistingMappingDataTrack.length==0?true:false;

  }

   unselectAllMappingPlus(event){
    const isChecked = (event.target as HTMLInputElement).checked;
    if (isChecked){
this.filteredExistingMappingData = this.exisitngMappingList.map(user => ({
            customerName: user.customerName,
            subCategoryDesc: user.subCategoryDesc,
            businessMappingId: user.businessMappingId,
            is_selected: true
          }));
    }else{
      this.filteredExistingMappingData = this.exisitngMappingList.map(user => ({
            customerName: user.customerName,
            subCategoryDesc: user.subCategoryDesc,
            businessMappingId: user.businessMappingId,
            is_selected: false
          }));
    }
    this.exisitngMappingList = this.filteredExistingMappingData;
    this.removedExistingMappingDataTrack = [];
    this.removedExistingMappingDataTrack = this.filteredExistingMappingData.filter(updatedItem => {
      const originalItem = this.ExistingMappingDataOrg.find(
        o => o.businessMappingId === updatedItem.businessMappingId
      );
      return originalItem && originalItem.is_selected !== updatedItem.is_selected;
    });

    
   // if (this.removedExistingMappingDataTrack.length>0){
//this.isSubmitBtnDisble = this.removedExistingMappingDataTrack.length==0?true:false;
    this.formExistingremoved = this.removedExistingMappingDataTrack.length==0?true:false;

  }
  
  // unselectMapping(event,elitem,indexval){
  //   const isChecked = (event.target as HTMLInputElement).checked;
  //   if (isChecked){
  //       this.filteredExistingMappingData[indexval].is_selected = true;
  //     }else{
  //       this.filteredExistingMappingData[indexval].is_selected =false;
  //   }
  //   this.isSelectedAllMapping = this.filteredExistingMappingData.every(item=>item.is_selected==true);
  //   this.removedExistingMappingDataTrack = [];
  //   this.removedExistingMappingDataTrack = this.filteredExistingMappingData.filter(updatedItem => {
  //     const originalItem = this.ExistingMappingDataOrg.find(
  //       o => o.businessMappingId === updatedItem.businessMappingId
  //     );
  //     return originalItem && originalItem.is_selected !== updatedItem.is_selected;
  //   });
  //     this.formExistingremoved = this.removedExistingMappingDataTrack.length==0?true:false;
  //  // this.isSubmitBtnDisble = this.removedExistingMappingDataTrack.length==0?true:false;
  // }

  unselectMapping(event: Event, elitem: any, indexval: number): void {
  const isChecked = (event.target as HTMLInputElement).checked;

  // 1. Update the current checkbox state
  this.filteredExistingMappingData[indexval].is_selected = isChecked;

  // 2. Update "Select All" checkbox state
  this.isSelectedAllMapping = this.filteredExistingMappingData.every(item => item.is_selected);

  // 3. Detect changes compared to the initial mapping state (deep clone)
  this.removedExistingMappingDataTrack = this.filteredExistingMappingData.filter(updatedItem => {
    const originalItem = this.initialMappingState.find(
      o => o.businessMappingId === updatedItem.businessMappingId
    );
    return originalItem && originalItem.is_selected !== updatedItem.is_selected;
  });

  console.log('removedExistingMappingDataTrack:', this.removedExistingMappingDataTrack);

  // 4. Force Angular to check button state update
  this.cdRef.detectChanges();
}   

unselectMappingPlus(event: Event, elitem: any, indexval: number): void {
  const isChecked = (event.target as HTMLInputElement).checked;

  // 1. Update the current checkbox state
  this.filteredExistingMappingData[indexval].is_selected = isChecked;

  // 2. Update "Select All" checkbox state
  this.isSelectedAllMapping = this.filteredExistingMappingData.every(item => item.is_selected);

  // 3. Detect changes compared to the initial mapping state (deep clone)
  this.removedExistingMappingDataTrack = this.filteredExistingMappingData.filter(updatedItem => {
    const originalItem = this.initialMappingStatePlus.find(
      o => o.businessMappingId === updatedItem.businessMappingId
    );
    return originalItem && originalItem.is_selected !== updatedItem.is_selected;
  });

  console.log('removedExistingMappingDataTrack:', this.removedExistingMappingDataTrack);

  // 4. Force Angular to check button state update
  this.cdRef.detectChanges();
}

    SendApiCallForEnableDisbaled(){
      this.modalRef.hide();
      let headerParams = 
    {
    }
      this.api_service.updateUserMappingDisable(headerParams,this.enableDisableUserMappData).subscribe((response: any) => { 
        if (response.error) {
           this.errorMsgToshow = response.data.message;
          const modalBackdrop = document.createElement('bs-modal-backdrop');
          modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
          document.body.appendChild(modalBackdrop);
          this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            class: 'modal-dialog-centered minpopup'
          });
          return;
        }
        this.file_download.openSnackBar_2(response.data.message,1);
          this.emailInput = '';
          this.isEnableApplyFilter = false;
          this.showClearbtn = false;
          this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams});
      });
    }

   onRoleChange(event: MatSelectChange): void {
      if(this.updateRoleForm.get('is_active').value == 'No'){
        this.updateRoleForm.get('new_role')?.setErrors({ invalid: true });
       // this.file_download.openSnackBar_2('Please activate the user then update the new role',2);
      }
    }
  

   close1() {
    if (!this.isHoldonExisingData)
      this.ShowExistingMappingDatatoList = [];
    if (this.modalRef)
      this.modalRef.hide();
     const modalBackdrop = document.querySelector('bs-modal-backdrop.modal-backdrop');
    if(modalBackdrop)
      document.body.removeChild(modalBackdrop);
    if(this.reloadNeed){
      this.getMappedUserDetails({ pageIndex: this.paginator.pageIndex + 1, pageSize: this.paginator.pageSize,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams});
      this.reloadNeed = false;
    }
  }

   getDisplayText(text: string, columnWidth: number): string {
    if (!text) {
      return text;
    }
    return text.length > 15 ? text.substring(0, 15) + '...' : text
  }
  getToolTipText(ttText,column){
    if (column=='isActive' ||column=='isActiveStatus'){
      if(ttText==0){
        ttText = 'No';
      }else{
        ttText = 'Yes';
      }
    }
    return ttText;
  }


   
  getBtnDisables(){
   // console.log('qqqqq',this.isSubmitBtnDisble+'frommgr'+this.enablebtnFrommgr+":::"+this.formExistingremoved+'ivalid'+this.updateUserForm.valid);
   // let retunval = true;
    const formValid = this.updateUserForm.valid;
    const email = this.updateUserForm.get('email_update_user')?.value?.trim();
    const username = this.updateUserForm.get('username_update_user')?.value?.trim();
   // if (!formValid || !email) return true;
    if (!email) return true;
    if (!username) return true;
    const currentAccounts = this.updateUserForm.get('accounts_user_update')?.value || [];
    const currentSmallC = this.updateUserForm.get('smallc_update_user')?.value || [];
    console.log('currentSmallC',currentSmallC)
    const currentToggle = this.updateUserForm.get('is_manager_update_user')?.value;
    const accSelected = currentAccounts.length > 0;// && !currentAccounts.includes('All');
    const smallcSelected = currentSmallC.length > 0;// && !currentSmallC.includes('All');
    const bothSelected = accSelected && smallcSelected;
    const bothEmpty = !accSelected && !smallcSelected;
    const toggleChanged = this.intialUpdateUserValue?.is_manager_update_user !== currentToggle;
    const accountsChanged = JSON.stringify(this.intialUpdateUserValue?.accounts_user_update || []) !== JSON.stringify(currentAccounts);
    const smallcChanged = JSON.stringify(this.intialUpdateUserValue?.smallc_update_user || []) !== JSON.stringify(currentSmallC);
    const mappingChanged = this.removedExistingMappingDataTrack.length > 0;
    const anyFieldChanged = toggleChanged || accountsChanged || smallcChanged || mappingChanged;
    console.log('accountsChanged::',accountsChanged+"::"+smallcChanged+"boothSelected::"+bothSelected+'any ch::'+anyFieldChanged);
    if (!anyFieldChanged) return true;
    if (bothSelected) return false;
    if (bothEmpty && (toggleChanged || mappingChanged)) return false;
   // if(anyFieldChanged&&!smallcChanged&&accountsChanged) return false;
    //if(smallcChanged&&accountsChanged) return false;
    return true;  
  }

  getBtnDisablesplus(){
   // console.log('qqqqq',this.isSubmitBtnDisble+'frommgr'+this.enablebtnFrommgr+":::"+this.formExistingremoved+'ivalid'+this.updateUserForm.valid);
   // let retunval = true;
    const formValid = this.updateUserFormPlus.valid;
    const email = this.updateUserFormPlus.get('email_update_user')?.value?.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@unilever\.com\d*$/i;    
    const username = this.updateUserFormPlus.get('username_update_user')?.value?.trim();
    if (!emailRegex.test(this.updateUserFormPlus.get('email_update_user')?.value))
      return true;
    if (this.emailIdIsExist)
      return true;
   // if (!formValid || !email) return true;
    if (!email) return true;
    if (!username) return true;
    const currentAccounts = this.updateUserFormPlus.get('accounts_user_update')?.value || [];
    const currentSmallC = this.updateUserFormPlus.get('smallc_update_user')?.value || [];
    console.log('currentSmallC',currentSmallC)
    const currentToggle = this.updateUserFormPlus.get('is_manager_update_user')?.value;
    const accSelected = currentAccounts.length > 0;// && !currentAccounts.includes('All');
    const smallcSelected = currentSmallC.length > 0;// && !currentSmallC.includes('All');
    const bothSelected = accSelected && smallcSelected;
    const bothEmpty = !accSelected && !smallcSelected;
    const toggleChanged = this.intialUpdateUserValuePlus?.is_manager_update_user !== currentToggle;
    const accountsChanged = JSON.stringify(this.intialUpdateUserValuePlus?.accounts_user_update || []) !== JSON.stringify(currentAccounts);
    const smallcChanged = JSON.stringify(this.intialUpdateUserValuePlus?.smallc_update_user || []) !== JSON.stringify(currentSmallC);
    const mappingChanged = this.removedExistingMappingDataTrack.length > 0;
    const anyFieldChanged = toggleChanged || accountsChanged || smallcChanged || mappingChanged;
    console.log('accountsChanged::',accountsChanged+"::"+smallcChanged+"boothSelected::"+bothSelected+'any ch::'+anyFieldChanged+':mappingChanged::'+mappingChanged);
    if (!anyFieldChanged) return true;
    if (bothSelected) return false;
    if (bothEmpty && (toggleChanged || mappingChanged)) return false;
   // if(anyFieldChanged&&!smallcChanged&&accountsChanged) return false;
    //if(smallcChanged&&accountsChanged) return false;
    return true;  
  }
  updateUserToggle(){   
    const initialToggle = this.intialUpdateUserValue?.is_manager_update_user;
    const currentToggle = this.updateUserForm.get('is_manager_update_user')?.value;
    this.enablebtnFrommgr = (initialToggle === currentToggle); // true means unchanged    
  }

    navToUserMapping(details,column){
    if (column=='email'){
       this.mailToPassParams = details.email;//localStorage.getItem('userDetilsToview');
       this.emailInput =this.mailToPassParams;
       this.isEnableApplyFilter= true;
       this.showClearbtn = true;
       this.filterParams.email = this.mailToPassParams;
       this.getMappedUserDetails({pageIndex: 1, pageSize: 25,filterParams:this.filterParams,'emailToDetails': this.mailToPassParams });

     // localStorage.setItem('userDetilsToview',details.Email);
      //this.router.navigate(['update-users']); 
    }
  }

  tableWrapperHeight(): string {
    const rowCount = this.filteredExistingMappingData?.length || 0;
    return rowCount <= 1 ? '25px' : '75px';  // Adjust values as needed
  }
  tableWrapperMarginRight(): boolean {
    const rowCount = this.filteredExistingMappingData?.length || 0;
    return rowCount <= 3 ? true : false;
  }

   updateUserTogglePlus(){   
    const initialToggle = this.intialUpdateUserValue?.is_manager_update_user;
    const currentToggle = this.updateUserForm.get('is_manager_update_user')?.value;
    this.enablebtnFrommgr = (initialToggle === currentToggle); // true means unchanged    
  }

   getDisplayTextopt(text: string): string {
    if (!text) {
      return text;
    }
    return text.length > 12 ? text.substring(0, 12) + '...' : text
  }
  
}
