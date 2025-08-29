import { Component, ElementRef, TemplateRef, ViewChild , CUSTOM_ELEMENTS_SCHEMA, HostListener, OnInit, AfterViewInit, OnDestroy, ChangeDetectorRef, inject  } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule , ReactiveFormsModule, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { Router } from '@angular/router';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { BrowserModule } from '@angular/platform-browser';
import { DateUtilityPipe } from 'src/app/services/date-utility.pipe';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatCardModule } from '@angular/material/card';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { NgClass, NgFor, NgIf } from '@angular/common';

import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import { MatDialog } from '@angular/material/dialog';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatOptionSelectionChange } from '@angular/material/core';

@Component({
  selector: 'app-user-list',
  templateUrl: './users-list.component.html',
  styleUrls: ['./users-list.component.css'],
  standalone: true,
  imports: [MatTableModule, MatButtonModule, MatTabsModule, MatFormFieldModule,MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, MatProgressSpinnerModule,
  FormsModule,NgClass,NgIf,NgFor,MatSlideToggleModule, ReactiveFormsModule, MatRadioModule,
      MatFormFieldModule,
      MatInputModule,
      MatSelectModule,
      MatRadioModule,
      MatButtonModule,
      NgxMatSelectSearchModule,
      ReactiveFormsModule,
      MatCheckboxModule     
  ],
  
})
export class UsersListComponent implements OnInit, AfterViewInit , OnDestroy {
  @ViewChild('AddUserPopup') AddUserPopup: TemplateRef<any>;
  @ViewChild('updateUserPopup') updateUserPopup: TemplateRef<any>;
  @ViewChild('UpdateRolePopup') UpdateRolePopup: TemplateRef<any>;
  @ViewChild('userOnboardConfirmation') userOnboardConfirmation: TemplateRef<any>;
  @ViewChild('userUpdateConfirmation') userUpdateConfirmation: TemplateRef<any>;
  @ViewChild('EnableDisableMapping') EnableDisableMapping: TemplateRef<any>;
  @ViewChild('ActionPendingpoppup') ActionPendingpoppup: TemplateRef<any>;
  @ViewChild('confirmRoleUpdate') confirmRoleUpdate: TemplateRef<any>;
   @ViewChild('searchInputExising') searchInputExising!: ElementRef;
   @ViewChild('smallFocus') smallFocus!: ElementRef;
  displayedColumns: any;
  activeUserColumns : any;
  existingMappingDisplayedName : any;
  existingMappingColumnsName : any;
  isLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  detailsDataSource: MatTableDataSource<any>;
  smallCSelction = new FormControl('');
  Apidata: any = [];
  enableDisableUserData : any;
  activeDataSourceLength: number = 0;
  inactiveDataSourceLength: number = 0;
  flag : boolean = true;
  columnWidths: { [key: string]: number } = {};
  listOfMonths: string[] = [];
  currentlyOpenDropdown: string | null = null;
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('sort1') sortSummary!: MatSort;
  @ViewChild('detailsPaginator') detailsPaginator: MatPaginator;
  @ViewChild('sort2') detailsSort!: MatSort;
  subscription: Subscription;
  selectedRoleNew: string ="Role";
  selectedMaangerNew: string ="Manager";
  emailTosearch: any;
  modalRef: BsModalRef;
  reloadNeed: boolean= false;
  isSelectedAllMapping: boolean= true;
  selectedTab: string = 'Active Users';
  errorMessage: any;
  userRollId: string;
  CanApprove: any;
  CanCreate: any;
  displayMessage: string = '';
  filterByRoles: boolean = false;
  filterByEmails: boolean = false;
  filterByManager: boolean = false; 
  selectedMonthData: any; 
  readonly dialog = inject(MatDialog);
  userForm: FormGroup;
  updateRoleForm: FormGroup;
  triggerOnBoardMail: boolean = true;
  roleFilter: string = '';
  @ViewChild('searchBox') searchBox: any;
  roles: string[] = [];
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
  emailInput: any;
  filteredAccounts: string[] = [...this.accounts];
  filteredSmallc: string[] = [...this.smallc];
  public accountMultiFilterCtrl: FormControl = new FormControl();
  public roleMultiFilterCtrl: FormControl = new FormControl();
  public smallcMultiFilterCtrl: FormControl = new FormControl();
  protected _onDestroy = new Subject();
  emailIdIsExist: boolean = false;
  selectedTabIndex = 0;
  updateUserForm: FormGroup;
  isSubmitBtnDisble: boolean = false;
  filteredExistingMappingData: any;  
  ExistingMappingDataOrg: any;  
  removedExistingMappingDataTrack: any =[];  
  exisitngMappingListCopy: any;
  existMappingSearchTextCtrl: FormControl = new FormControl();;
  exisitngMappingList: any;
  role_update_user: string = '';
  isunileverMail: boolean = true;
  ShowExistingMappingDatatoList: any = [];
  isHoldonExisingData: boolean = false;
  selectAllCheckedAddUser:boolean =false;
  intialUpdateUserValue: any;
  formExistingremoved: boolean =true;
  enablebtnFrommgr: boolean =true;
  initialMappingState: any[] = [];
  originalActiveUserData: any[] = [];
  originalInActiveUserData: any[] = [];
  errorMsgToshow: string = '';
  constructor(private modalService: BsModalService, 
    private api_service : ApiService,
    public tbdata: CommondataService ,  
    private sharedService: ShareMethodService,
    private router: Router,
    private file_download : FileDownloadService,
    private CommonData : CommondataService,
    private cdRef: ChangeDetectorRef,
    private fb: FormBuilder,
    private dialog1: MatDialog,
    private elementRef: ElementRef
  ) {    
    
       
  }
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const targetElement = event.target as HTMLElement;
    if (targetElement.nodeName=='BS-MODAL-BACKDROP' || targetElement.nodeName =='MODAL-CONTAINER'){
      this.close1();
      if(this.enableDisableUserData!=null){
        this.ApiMethod(null);
      }
    }  
  }
  checkmailSearch(event){
    this.emailTosearch = this.extractEmails(event.target.value);
    console
    if(this.selectedTab =='Active Users'){
      if (this.emailTosearch.length==0){
        this.filterByEmails =false;
      }
      this.applyFilter2('email','');
    }
    else{
      if (this.emailTosearch.length==0){
        this.filterByEmails =false;
      }
      this.applyFilterInactive('email','');     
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
  enableDisableMapping(datatopass,event){
    this.enableDisableUserData = datatopass;
    if (localStorage.getItem('email')==this.enableDisableUserData.Email){
      //this.ApiMethod(null);
      //this.file_download.openSnackBar_2('Action not allowed', 2);
      this.reloadNeed = true;
          this.errorMsgToshow = 'Action not allowed';// 'Action is pending';
          const modalBackdrop = document.createElement('bs-modal-backdrop');
          modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
          document.body.appendChild(modalBackdrop);
          this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            class: 'modal-dialog-centered minpopup'
          });
      return;

    }

    this.modalRef = this.modalService.show(this.EnableDisableMapping, {
      class: 'modal-dialog-centered modal-dialog-enable-disable-mapping'
    });
  }

  disableEnableApiCall(){
    this.modalRef.hide();
    this.isLoading = true;
    if (this.selectedTab=='Active Users'){
      this.api_service.setUsInactive_user(this.enableDisableUserData).subscribe((result:any)=>{
        this.isLoading = false;
        if (result.error){
          this.errorMsgToshow = result.data.message;// 'Action is pending';
          const modalBackdrop = document.createElement('bs-modal-backdrop');
          modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
          document.body.appendChild(modalBackdrop);
          this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            class: 'modal-dialog-centered modal-dialog-enable-disable-mapping'
          });
          return;
        }
        this.file_download.openSnackBar_2(result.message, 1);
      this.selectedTabIndex = 1;
      this.filterByEmails =false;
      this.emailInput = '';
      this.enableDisableUserData = null;
      this.ApiMethod(this.selectedMonthData);
      });
    }else {
      this.api_service.setUsReactive_user(this.enableDisableUserData).subscribe((result:any)=>{
        this.isLoading = false;
        this.file_download.openSnackBar_2(result.data.message, 1);
        this.ApiMethod(this.selectedMonthData);
        this.filterByEmails =false;
        this.emailInput = '';
        this.selectedTabIndex = 0;;
        //this.roles = JSON.parse(resultRoels.data);
      });
    }        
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
      this.ApiMethod(this.selectedMonthData);      
    });
  }
  removeFilter(){
    this.selectedRoleNew = 'Role';
    this.selectedMaangerNew = 'Manager';
    this.filterByRoles = false;
    this.filterByEmails = false;
    this.filterByManager = false;
    this.emailTosearch = [];
    this.emailInput = '';
    if (this.selectedTab =='Active Users'){
      this.dataSource.filter = JSON.stringify({});
    }
    else{
      this.detailsDataSource.filter = JSON.stringify({});
    }
    this.flag = true
    this.ApiMethod(this.selectedMonthData);
  }

  
  applyFilter2(fromfilter, selValue) {
    const emailList = Array.isArray(this.emailTosearch) ? this.emailTosearch.map(e => e.toLowerCase()) : [];

    if (fromfilter === 'role') {
      this.filterByRoles = true;
    } else if (fromfilter === 'manager') {
      this.filterByManager = true;
    } else if (fromfilter === 'email') {
       if (emailList.length > 0) {
        this.filterByEmails = true;
       }
    }
    const rolename = this.selectedRoleNew?.trim().toLowerCase() || '';
    const manager = this.selectedMaangerNew !== undefined && this.selectedMaangerNew !== '' 
      ? parseInt(this.selectedMaangerNew) 
      : null;
    
    let filtered = [...this.originalActiveUserData];

    // Apply Manager filter if valid
    if (manager !== null && !isNaN(manager)) {
      filtered = filtered.filter(user => user.IsManager === manager);
    }

    // Apply Role filter if value is given
    if (rolename&&rolename!='role') {
      filtered = filtered.filter(user =>
        user.RoleName?.toLowerCase() === rolename
      );
      // Or use includes for partial match:
      // user.RoleName?.toLowerCase().includes(rolename)
    }

    // Apply Email filter if list is provided
    if (emailList.length > 0) {
      filtered = filtered.filter(user =>
        emailList.includes(user.Email?.toLowerCase())
      );
    }
    if (this.paginator) {
      this.paginator.firstPage(); // Reset paginator
    }

    this.dataSource.data = filtered;
    this.cdRef.detectChanges();
  }

  applyFilterInactive(fromfilter,selValue){    
    const emailList = Array.isArray(this.emailTosearch) ? this.emailTosearch.map(e => e.toLowerCase()) : [];
  if (fromfilter === 'role') {
    this.filterByRoles = true;
  } else if (fromfilter === 'manager') {
    this.filterByManager = true;
  } else if (fromfilter === 'email') {
    if (emailList.length>0)
      this.filterByEmails = true;
  }
  const rolename = this.selectedRoleNew?.trim().toLowerCase() || '';
  const manager = this.selectedMaangerNew !== undefined && this.selectedMaangerNew !== '' 
    ? parseInt(this.selectedMaangerNew) 
    : null;

  let filtered = [...this.originalInActiveUserData];

  // Apply Manager filter if valid
  if (manager !== null && !isNaN(manager)) {
    filtered = filtered.filter(user => user.IsManager === manager);
  }

  // Apply Role filter if value is given
  if (rolename&&rolename!='role') {
    filtered = filtered.filter(user =>
      user.RoleName?.toLowerCase() === rolename
    );
    // Or use includes for partial match:
    // user.RoleName?.toLowerCase().includes(rolename)
  }

  // Apply Email filter if list is provided
  if (emailList.length > 0) {
    filtered = filtered.filter(user =>
      emailList.includes(user.Email?.toLowerCase())
    );
  }

  this.detailsDataSource.data = filtered;
    this.cdRef.detectChanges();
  }
  
 customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { rolename, manager,email} = filterCriteria;
      if (this.filterByRoles && this.filterByManager){
        
        // const RoleNameMathces = rolename ? data.RoleName?.toLowerCase() === rolename.toLowerCase(): true;
        // const matchesSmallC = manager? parseInt(data.IsManager)==parseInt(manager): true;
        // return RoleNameMathces  && matchesSmallC;
        const RoleNameMathces = ( data.RoleName?.toLowerCase() === rolename.toLowerCase()&& parseInt(data.IsManager)==parseInt(manager));
        // const matchesSmallC = manager? parseInt(data.IsManager)==parseInt(manager): true;
        return RoleNameMathces;//  && matchesSmallC;
      }
      else if(this.filterByRoles){
        const RoleNameMathces = rolename ? data.RoleName.toLowerCase()===rolename.toLowerCase() : true;
        return RoleNameMathces;
      }  
      else if (this.filterByManager){
        console.log('mgr::',manager+'::data::'+data.IsManager+'::email::'+data.Email);
        const matchesSmallC = manager ? parseInt(data.IsManager) === parseInt(manager) : true;      
        return matchesSmallC;
      } else if (this.filterByEmails&&email!=''){
        console.log('emaild check');
       const matchesEmail =  Array.isArray(email) && email.length > 0
        ? email.map((e: string) => e.toLowerCase()).includes(data.Email?.toLowerCase())
        : true;     
       // const matchesEmail = email.length>0 ?  email.includes(data.Email.toLowerCase()) : true;      
        return matchesEmail;
      }else if(this.filterByEmails&&email==''){
        return data;
      }
    };
    return filterFunction;
  }

  customFilterPredicateDetails(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { rolename, manager,email} = filterCriteria;
       if (this.filterByRoles && this.filterByManager){
          //const RoleNameMathces = rolename ? data.RoleName?.toLowerCase() === rolename.toLowerCase(): true;
         // const matchesSmallC = manager !== undefined && manager !== null? data.IsManager === (manager === 'true' || manager === true || manager === '1' ? 1 : 0): true;
          //const matchesSmallC = manager? parseInt(data.IsManager)==parseInt(manager): true; 
          const RoleNameMathces = ( data.RoleName?.toLowerCase() === rolename.toLowerCase()&& parseInt(data.IsManager)==parseInt(manager));
         return RoleNameMathces;//  && matchesSmallC;
        }
      else if(this.filterByRoles){
        const RoleNameMathces = rolename ? data.RoleName.toLowerCase()===rolename.toLowerCase() : true;
        return RoleNameMathces;
      }  
      else if (this.filterByManager){
        const matchesSmallC = manager ? data.IsManager=== manager:true;      
        return matchesSmallC;
      } else if (this.filterByEmails&&email!=''){
        const matchesEmail =  Array.isArray(email) && email.length > 0
        ? email.map((e: string) => e.toLowerCase()).includes(data.Email?.toLowerCase())
        : true;      
        return matchesEmail;
      }else if(this.filterByEmails&&email==''){
        return data;
      }
    };
    return filterFunction;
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

  ngOnInit() {
    this.CanApprove = this.api_service.getUserPemission('104','canapprove');
    this.CanCreate = this.api_service.getUserPemission('104','cancreate');
    this.userRollId = localStorage.getItem('roleid');   
    this.onTriggerMethod(null);    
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
    this.flag = true;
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
        username_update_user: [null,[Validators.required]],
        role_update_user: [null,[Validators.required]],
        accounts_user_update: [],
        smallc_update_user: [],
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

    this.userForm.get('accounts')?.valueChanges.subscribe((selected: string[]) => {
      if (selected!=null&&this.filteredAccounts.length > 0 &&
        !this.filteredAccounts.every(account => selected.includes(account))) {
        this.selectAllCheckedAddUser = false;
        let newacc =selected.filter((acc)=>acc!='All')
        this.userForm.patchValue({'accounts':newacc},{ emitEvent: false });
      }else if(selected!=null&&this.filteredAccounts.length > 0 &&
        this.filteredAccounts.every(account => selected.includes(account))){
          this.selectAllCheckedAddUser = true;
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
        console.log('dddddddddddddd',selected);
        // this.updateUserForm.get('smallc_update_user')?.setValidators(Validators.required);
       // this.updateUserForm.get('smallc_update_user').setErrors({invalid:true})
      }else{
        this.updateUserForm.get('smallc_update_user')?.clearValidators();
        //this.updateUserForm.get('smallc_update_user').setErrors(null);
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
    this.updateRoleForm.get('email_id')?.valueChanges.subscribe((selected: string) => {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@unilever\.com\d*$/i;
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

  toggleAllSelectionSmallcUpdateUser(): void {
    const control = this.updateUserForm.get('smallc_update_user');
    if (!control) return;
    const selected: string[] = control.value || [];
    const filtered: string[] = this.filteredSmallc;
    const allSelected = filtered.every(acc => selected.includes(acc));
    // if (allSelected) {
    //   control.setValue(selected.filter(acc => !filtered.includes(acc)));
    // } else {
    //   control.setValue(Array.from(new Set([...selected, ...filtered])));
    // }
    if (allSelected) {
        const newSelection = selected.filter(item => !filtered.includes(item));
        control.setValue(newSelection);

      } else {

        const newSelection = Array.from(new Set([...selected, ...filtered]));

        control.setValue(newSelection);

      }
      control.markAsDirty();
      control.markAsTouched(); 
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
 
  isAllSelectedAccountAddUser(){
    const selected = this.userForm.get('accounts')?.value || [];
    return this.filteredAccounts.length > 0 &&
           this.filteredAccounts.every(smallc => selected.includes(smallc));
  }

  toggleAllSelection() {
    const control = this.userForm.get('accounts');
    if (!control) return;
    const selected = control.value || [];
    const filtered = this.filteredAccounts;
    if (this.isAllSelectedAccountAddUser()) {
      const newSelection = selected.filter((v: string) => !filtered.includes(v));
      const new1selection = newSelection.filter((ite)=>ite!='All')
      control.setValue(new1selection);
     // control.setValue(newSelection);
      console.log(' un selected',new1selection);
    } else {
      console.log('selected',selected);

      const newSelection = Array.from(new Set([...selected, ...filtered]));
      control.setValue(newSelection);
    }
  }
 
  toggleAllSelectionUpdateUser(): void {
    const control = this.updateUserForm.get('accounts_user_update');
    if (!control) return;
    const selected: string[] = control.value || [];
    const filtered: string[] = this.filteredAccounts;
    const allSelected = filtered.every(acc => selected.includes(acc));
    // if (allSelected) {
    //   control.setValue(selected.filter(acc => !filtered.includes(acc)));
    // } else {
    //   control.setValue(Array.from(new Set([...selected, ...filtered])));
    // }
    if (allSelected) {
        const newSelection = selected.filter(item => !filtered.includes(item));
        control.setValue(newSelection);
        console.log("UserAcc1",newSelection);
      } else {
        const newSelection = Array.from(new Set([...selected, ...filtered]));
        console.log("UserAcc2",newSelection);
        control.setValue(newSelection);
      }

      
      control.markAsDirty();
      control.markAsTouched();
  }


  isAllSelectedAccountUpdateUser(): boolean {
    const selected = this.updateUserForm.get('accounts_user_update')?.value || [];
    return this.filteredAccounts.length > 0 &&
          this.filteredAccounts.every(acc => selected.includes(acc));
  }
  isAllSelectedSmallcUpdateUser(): boolean {
    const selected = this.updateUserForm.get('smallc_update_user')?.value || [];
    return this.filteredSmallc.length > 0 &&
          this.filteredSmallc.every(acc => selected.includes(acc));
  }
  isIndeterminateAccountSelection(): boolean {
    const selected = this.updateUserForm.get('accounts_user_update')?.value || [];
    const selectedFiltered = selected.filter(acc => this.filteredAccounts.includes(acc));
    return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredAccounts.length;
  }
  isIndeterminateSmallcSelectionAdduser(): boolean {
    const selected = this.userForm.get('smallc')?.value || [];
    const selectedFiltered = selected.filter(acc => this.filteredSmallc.includes(acc));
    return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredSmallc.length;
  }
 
  isIndeterminateSmallCSelection(): boolean {
    const selected = this.updateUserForm.get('smallc_update_user')?.value || [];
    const selectedFiltered = selected.filter(acc => this.filteredSmallc.includes(acc));
    return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredSmallc.length;
  }

  isAllSelectedSmallcAddUser(): boolean {
    const selected = this.userForm.get('smallc')?.value || [];
    return this.filteredSmallc.length > 0 &&
          this.filteredSmallc.every(acc => selected.includes(acc));
  }

  isIndeterminateAccountSelectionAdduser(): boolean {
    const selected = this.userForm.get('smallc_update_user')?.value || [];
    const selectedFiltered = selected.filter(acc => this.filteredSmallc.includes(acc));
    return selectedFiltered.length > 0 && selectedFiltered.length < this.filteredSmallc.length;
  }
  checkMailIdIsExist(){
    const emailid = this.userForm.get('email_create').value;
    if(emailid==''||emailid==null){
      this.emailIdIsExist = false;
      return;
    }
    const emailRegex =/^[a-zA-Z0-9._%+-]+@unilever\.com$/i;///^[a-zA-Z0-9._%+-]+@unilever\.com$/;
    //this.userForm.get('email_create').status=='VALID'&&
    ////^[a-zA-Z0-9._%+-]+@unilever\.com*$/;// /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z0-9]{2,}$/;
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
          'username': '',
          'existing_role': '',
          'is_active': '',
          'new_role': ''
          });
        this.updateRoleForm.setErrors({invalid: true });
          this.emailIdIsExist = true;
        }
      })
    }else{
      this.emailIdIsExist = true;
      this.updateRoleForm.patchValue({
            'username': '',
            'existing_role': '',
            'is_active': '',
            'new_role': ''
            });
      this.updateRoleForm.get('email_id').setErrors({invalid: true });
    }    
  }
  setAsInactive(){
    if(this.updateRoleForm.get('is_active').value == 'No'){
      this.file_download.openSnackBar_2('Please activate the user then update the new role',2);
    }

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
       // this.smallFocus.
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

        // Reset form flags
        this.updateUserForm.markAsPristine();
        this.updateUserForm.markAsUntouched();
         this.isLoading = false;
       // this.searchInputExising.nativeElement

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

  filterAccount(){
    const filter =  this.accountMultiFilterCtrl.value.toLowerCase();
    if (filter!=''&&filter!='null'){
      this.filteredAccounts = this.accounts.filter(role =>
        role.toLowerCase().includes(filter)
      );
    }else{
      this.filteredAccounts = this.accounts;
    }
  }

  filterSmallC(){    
    if (this.smallcMultiFilterCtrl.value!=''&&this.smallcMultiFilterCtrl.value!=null){
      const filter =  this.smallcMultiFilterCtrl.value.toLowerCase();
      this.filteredSmallc = this.smallc.filter(role =>
        role.toLowerCase().includes(filter)
      );
    }  else{
      this.filteredSmallc = this.smallc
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
  navToUserMapping(details,column){
    if (column=='Email'){
      localStorage.setItem('userDetilsToview',details.Email);
      this.router.navigate(['update-users']); 
    }
  }
  submitUserDetailsToApi(){   
   // this.close1();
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
            this.existingMappingDisplayedName = JSON.parse(res.data.column_headers);        
            this.existingMappingColumnsName = JSON.parse(res.data.column_key); 
            console.log('aaaaaaaaaa',this.existingMappingColumnsName); 
            console.log('bbbbbbbbbbb',this.existingMappingDisplayedName); 

            this.ShowExistingMappingDatatoList = JSON.parse(res.data.details); 
            return;         
          }else{
            this.isLoading =false;
            // if (res.error){
            //   this.errorMsgToshow = res.data.message;// 'Action is pending';
            //   const modalBackdrop = document.createElement('bs-modal-backdrop');
            //   modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
            //   document.body.appendChild(modalBackdrop);
            //   this.modalRef = this.modalService.show(this.ActionPendingpoppup, {
            //     class: 'modal-dialog-centered modal-dialog-enable-disable-mapping'
            //   });
            //   return;
             
            // }
            this.isHoldonExisingData = false;
            this.file_download.openSnackBar_2(res.data.message,1);
            this.close1();
            this.userForm.reset();
            this.ApiMethod(null);
           // this.updateUserForm.reset();
          }
      //  this.file_download.openSnackBar_2(res.message,1);
      }else{
        //this.isHoldonExisingData = false;
           // this.file_download.openSnackBar_2(res.data.message,1);

      }
    });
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
  close1() {
    this.modalRef.hide();
    if (!this.isHoldonExisingData)
      this.ShowExistingMappingDatatoList = [];
    const modalBackdrop = document.querySelector('bs-modal-backdrop.modal-backdrop');
    if(modalBackdrop)
      document.body.removeChild(modalBackdrop);
    if (this.reloadNeed){
this.ApiMethod(null);
this.reloadNeed = false;
    }
  }

  filterRoles() {
    const filter = this.roleMultiFilterCtrl.value.toLowerCase();
    if(filter!=''&&filter!=null){
      this.filteredRoles = this.roles.filter(role =>
        role.toLowerCase().includes(filter)
     );
    }else{
      this.filteredRoles = this.roles;
    }
   
  }
  onTabChange(event: MatTabChangeEvent) {
    this.selectedTab = event.tab.textLabel;
    this.selectedRoleNew = 'Role';
    this.selectedMaangerNew= 'Manager';
    this.filterByRoles = false;
    this.filterByManager = false;
    this.filterByEmails = false;
    this.emailInput = '';
    this.ApiMethod(null);    
  }

  close() {
    this.modalRef.hide();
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
    this.cdRef.detectChanges();   
      // this.dataSourceWithPageSize.paginator = this.paginatorPageSize;
  }

  onRoleChange(event: MatSelectChange): void {
    if(this.updateRoleForm.get('is_active').value == 'No'){
      this.updateRoleForm.get('new_role')?.setErrors({ invalid: true });
     // this.file_download.openSnackBar_2('Please activate the user then update the new role',2);
    }
  }

  addUser(){
    this.emailIdIsExist = false;
    this.filteredRoles = [...this.roles];
    this.filteredSmallc = [...this.smallc];
    this.filteredAccounts = [...this.accounts];
    this.isunileverMail = true;
    if (this.ShowExistingMappingDatatoList.length==0){
      this.userForm.reset();
      this.selectedRole ='Role';
      this.userForm.patchValue({'role':null});
    }else{
      this.ShowExistingMappingDatatoList = [];
      this.filteredExistingMappingData = this.exisitngMappingList;
    }
    this.modalRef = this.modalService.show(this.AddUserPopup, { class: 'modal-dialog-centered' });
    console.clear();
  }

  updateUserPopupOpen(){   
    this.existMappingSearchTextCtrl.setValue(''); 
    this.emailIdIsExist = false;
    this.filteredRoles = [...this.roles];
    this.filteredSmallc = [...this.smallc];
    this.filteredAccounts = [...this.accounts];
    if (this.ShowExistingMappingDatatoList.length==0){
      this.updateUserForm.reset();
       this.updateUserForm.get('email_update_user')?.setValidators(Validators.required);      
      this.updateUserForm.get('role_update_user').enable();
      this.updateUserForm.get('username_update_user').enable();
      this.updateUserForm.patchValue({'role_update_user':null});
      this.filteredExistingMappingData = [];
    }   else{

      this.filteredExistingMappingData = this.exisitngMappingList;
    }
    this.modalRef = this.modalService.show(this.updateUserPopup, { class: 'modal-dialog-centered ' });
    //console.clear();

  }
  updateRole(){
    this.filteredRoles = [...this.roles];
    this.updateRoleForm.reset();
    this.selectedRole ='Role';    
    this.emailIdIsExist = false;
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

 
  ApiMethod(data){
    this.isLoading = true;
    this.displayedColumns = ["Email", "FirstName", "LastName", "IsManager", "RoleName",'CreatedOn','UpdatedOn','IsActive','IsActiveStatus'];
    //this.displayedColumns = ["email_id", "first_name", "last_name", "Is_manager", "role_name", "onboard_time", "updated_time", "is_active",'active_status'];
    this.activeUserColumns ={'Email': 'Email ID', 'FirstName': 'First Name', 'LastName': 'Last Name', 'IsManager': 'Manager', 'RoleName': 'Role','CreatedOn':'Onboarded Timestamp','UpdatedOn':'Updated Timestamp','IsActive':'Active','IsActiveStatus':'Active Status'};
    this.api_service.method_get_all_user(data).subscribe((response: any) => {        
        this.displayMessage = '';
        if (response.messageCode==200){
        this.inactiveDataSourceLength = response.data.inActiveUsers.length; 
        if (this.detailsPaginator)
          this.detailsPaginator.length = response.data.inActiveUsers.length; 
        this.originalActiveUserData = response.data.activeUsers;
        this.originalInActiveUserData = response.data.inActiveUsers;
        this.activeDataSourceLength = response.data.activeUsers.length;
        this.dataSource = new MatTableDataSource(response.data.activeUsers);
        if (this.paginator)
          this.paginator.length = response.data.activeUsers.length;  
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sortSummary;
      //  this.dataSource.filterPredicate = this.customFilterPredicate();
        this.detailsDataSource = new MatTableDataSource(response.data.inActiveUsers);
        this.detailsDataSource.paginator = this.detailsPaginator;
       // this.detailsDataSource.filterPredicate = this.customFilterPredicateDetails();
        this.detailsDataSource.sort = this.detailsSort;
        this.isLoading = false;
        }  else{
          this.dataSource = new MatTableDataSource([]);
          this.detailsDataSource = new MatTableDataSource([]);
          this.isLoading =false;
        }     
      },
      (error) => {
        console.error('Login failed:', error);
        this.isLoading = false;
      }
    );   
  }
  
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this._onDestroy.next(0);
    this._onDestroy.complete();
  }

  exportToCsv() {
    if (this.selectedTab=='Inactive Users') {
      let convertedData = this.detailsDataSource.filteredData.map(item => ({
        Email: item.Email,
        FirstName: item.FirstName,
        LastName: item.LastName,
        RoleName: item.RoleName,
        UpdatedOn: item.UpdatedOn,
        CreatedOn: item.CreatedOn,
        IsActive: item.IsActive==0?'No':'Yes',
        IsActiveStatus: item.IsActiveStatus==0?'No':'Yes',
        IsManager: item.IsManager==0?'No':'Yes',
  
      })); 
      const csvData = this.convertToCSV(convertedData);
      this.downloadCSV(csvData, 'InActive_User_List_Report.csv');
    }else if (this.selectedTab=='Active Users') { 
       let convertedData = this.dataSource.filteredData.map(item => ({
        Email: item.Email,
        FirstName: item.FirstName,
        LastName: item.LastName,
        RoleName: item.RoleName,
        UpdatedOn: item.UpdatedOn,
        CreatedOn: item.CreatedOn,
        IsActive: item.IsActive==0?'No':'Yes',
        IsActiveStatus: item.IsActiveStatus==0?'No':'Yes',
        IsManager: item.IsManager==0?'No':'Yes',
  
      })); 
      const csvData = this.convertToCSV(convertedData);  
      this.downloadCSV(csvData, 'Active_User_List_Report.csv');
    } 
     else {
      console.error("Data source is empty or undefined.");
    }
  }  
  
  convertToCSV(data: any[]): string {
    const header = this.displayedColumns.map(col => this.activeUserColumns[col]).join(',');
    const rows = data.map(row => {
      return this.displayedColumns.map(col => row[col]).join(',');
    });
    return [header, ...rows].join('\r\n');
  }
  
  escapeCSV(value: any): string {
    if (value == null) {
      return '';
    }
    if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
      value = value.replace(/"/g, '""');
      return `"${value}"`;
    }
    return value.toString();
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
  
  onTriggerMethod(data: any) {
    this.ApiMethod(data);
  }  

  onResizeStart(event: MouseEvent, column: string) {
    const startX = event.pageX;
    const startWidth = this.columnWidths[column];
    const mouseMoveHandler = (moveEvent: MouseEvent) => {
      const newWidth = startWidth + (moveEvent.pageX - startX);
      if (newWidth > 50) { // Minimum column width
        this.columnWidths[column] = newWidth;
      }
    };
  }

  getDisplayText(text: string, columnWidth: number): string {
    if (!text) {
      return text;
    }
    return text.length > 15 ? text.substring(0, 15) + '...' : text
  }
  getToolTipText(ttText,column){
    if (column=='IsManager'||column=='IsActive'||column=='IsActiveStatus'){
      if(ttText==0){
        ttText = 'No';
      }else{
        ttText = 'Yes';
      }
    }
    return ttText;
  }
  updateUserSubmit(){
    if (this.modalRef){
      this.modalRef.hide();
    }
    const modalBackdrop = document.createElement('bs-modal-backdrop');
    modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
    document.body.appendChild(modalBackdrop);  
    this.ShowExistingMappingDatatoList = [];
   // this.ShowExistingMappingDatatoList = [];  
    this.modalRef = this.modalService.show(this.userUpdateConfirmation, { class: 'modal-dialog-centered minpopup' });
//userUpdateConfirmation
  }

  submitApiCallUpdateUser(){
   // if(this.modalRef){
    //  this.modalRef.hide();
    //}
    this.isLoading =true;
    const accontsArray = this.updateUserForm.value.accounts_user_update.filter(item => item !== "All");
    const smallcArray = this.updateUserForm.value.smallc_update_user.filter(item => item !== "All");
    const removedMapping = this.filteredExistingMappingData.filter(item=>item.is_selected==false)
    let headerParams = 
    {'mappedAccounts':accontsArray.join(","),
      'mappedSmallC': smallcArray.join(","),
      'Email':this.updateUserForm.value.email_update_user,
      'roleName': this.role_update_user,
    }
    let bodyParams = {
      'mappedAccounts':accontsArray,
      'mappedSmallC': smallcArray,
      'removed_existing_mapping':removedMapping,
      'is_manager':this.updateUserForm.value.is_manager_update_user?1:0
    }
    
    this.api_service.updateUser(headerParams,bodyParams).subscribe((res:any)=>{
      if(res.messageCode==200){
        //this.file_download.openSnackBar_2(res.data?res.data.message:res.message,1);
       // return;
        if (res.data.message=='Mapping already exists'){
          this.isLoading =false;
          this.isHoldonExisingData = true;
          // this.modalService.show(this.ShowExistingMapping, {
          //   class: 'modal-dialog-centered modal-dialog-enable-disable-mapping'
          // });
          this.ShowExistingMappingDatatoList = JSON.parse(res.data.details);
          console.log('dddddddddd',JSON.parse(res.data.details));
          return;  
        }else{
          this.isLoading =false;
          if (res.error){
            this.close1();
              this.errorMsgToshow = res.data.message;// 'Action is pending';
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
          this.updateUserForm.reset();
          this.ApiMethod(null);
        }
      }else{
        this.isLoading =false;
        this.close1();
      }
    });
    
  }

  unselectAllMapping(event:Event){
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
    this.removedExistingMappingDataTrack = [];
    this.exisitngMappingList = this.filteredExistingMappingData;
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


  closeWithId(){
    this.modalService.hide(this.modalRef?.id);
  }

  getBtnDisables(){
    this.cdRef.detectChanges();
    const formValid = this.updateUserForm.valid;
    const email = this.updateUserForm.get('email_update_user')?.value?.trim();
    const username = this.updateUserForm.get('username_update_user')?.value?.trim();

    console.log("formValid", formValid);
    // if (!formValid || !email) return true;

    if (!email) return true;
    if (!username) return true;

    const currentAccounts = this.updateUserForm.get('accounts_user_update')?.value || [];
    const currentSmallC = this.updateUserForm.get('smallc_update_user')?.value || [];
    const currentToggle = this.updateUserForm.get('is_manager_update_user')?.value;
    console.log('smallc length',currentSmallC.length+":::"+currentAccounts.length);

    const accSelected = currentAccounts.length > 0;// && !currentAccounts.includes('All');
    const smallcSelected = currentSmallC.length > 0;// && !currentSmallC.includes('All');
    const bothSelected = accSelected && smallcSelected;
    console.log('both selected',bothSelected);
    const bothEmpty = !accSelected && !smallcSelected;
    const toggleChanged = this.intialUpdateUserValue?.is_manager_update_user !== currentToggle;
    const accountsChanged = JSON.stringify(this.intialUpdateUserValue?.accounts_user_update || []) !== JSON.stringify(currentAccounts);
    const smallcChanged = JSON.stringify(this.intialUpdateUserValue?.smallc_update_user || []) !== JSON.stringify(currentSmallC);
    const mappingChanged = this.removedExistingMappingDataTrack.length > 0;
//console.log('accountsChanged::',accountsChanged+"::"+smallcChanged);
    const anyFieldChanged = toggleChanged || accountsChanged || smallcChanged || mappingChanged;
    if (!anyFieldChanged) return true;
    if (bothSelected) return false;
    if (bothEmpty && (toggleChanged || mappingChanged)) return false;
   // if(smallcChanged&&accountsChanged)return false
    return true;
  }

  updateUserToggle(){
 
  const initialToggle = this.intialUpdateUserValue?.is_manager_update_user;
  const currentToggle = this.updateUserForm.get('is_manager_update_user')?.value;
  this.enablebtnFrommgr = (initialToggle === currentToggle); // true means unchanged
  }

  tableWrapperHeight(): string {
    const rowCount = this.filteredExistingMappingData?.length || 0;
    return rowCount <= 1 ? '25px' : '75px'; 
  }
  tableWrapperMarginRight(): boolean {
    const rowCount = this.filteredExistingMappingData?.length || 0;
    return rowCount <= 3 ? true : false;
  }

  getDisplayTextopt(text: string): string {
    if (!text) {
      return text;
    }
    return text.length > 12 ? text.substring(0, 12) + '...' : text
  }
}



