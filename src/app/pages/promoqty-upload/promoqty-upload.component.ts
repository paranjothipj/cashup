import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { CustomtoastComponent } from 'src/app/services/customtoast/customtoast.component';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { environment } from 'src/environments/environment';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatOptionSelectionChange } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { ScrollingModule,CdkVirtualScrollViewport } from '@angular/cdk/scrolling';


@Component({
  selector: 'app-promoqty-upload',
  templateUrl: './promoqty-upload.component.html',
  styleUrls: ['./promoqty-upload.component.css'],
  standalone: true,
  imports: [CdkVirtualScrollViewport,ScrollingModule,MatCheckboxModule, MatMenuModule, MatAutocompleteModule, MatSelectModule, CommonModule, MatTableModule, MatTabsModule, MatFormFieldModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, FormsModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule, MatPaginatorModule],
})

export class PromoqtyUploadComponent implements OnInit,OnDestroy {
  @ViewChild('tabGroup') tabGroup;
  @ViewChild('table', { read: ElementRef }) table: ElementRef;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('template') openUploadTemplate: TemplateRef<any>;
  @ViewChild('handelError') handelErrorTemplate: TemplateRef<any>;
  @ViewChild('handel202Error') handel202ErrorTemplate: TemplateRef<any>;
  @ViewChild('uploadedsuccessful_ForReraise') uploadedsuccessful_ForReraiseTemplate: TemplateRef<any>;
  @ViewChild('signOffsuccessful') signOffsuccessfulTemplate: TemplateRef<any>;
  @ViewChild('postSignOffsuccessful') postSignOffsuccessfulTemplate: TemplateRef<any>;
  @ViewChild('deletePromo') deletePromoTemplate: TemplateRef<any>;
  @ViewChild('DownloadHandler') DownloadHandlerTemplate: TemplateRef<any>;
  @ViewChild('cannotUploadPromo') cannotUploadPromo: TemplateRef<any>;
  @ViewChild('ReuploadModal') ReuploadModalTemplate: TemplateRef<any>;
  @ViewChild('BudgetBreachDetails') BudgetBreachDetails: TemplateRef<any>;

  configSuccess: MatSnackBarConfig = {
    panelClass: 'style-success',
    duration: 1000 * 3,
    horizontalPosition: 'right',
    verticalPosition: 'top',
  };
  errorFilelink: any;
  errorMessage: any;
  baseUrl = environment.baseUrl;
  QuarterMonth: any;
  isDownloadTemp: boolean;
  isUploadFile: boolean;
  isFileSelected: boolean;
  promofileselected: boolean = false;
  base64String: any;
  singlesColumns: any[] = [];
  singlesDisplayedColumns: any = [];
  virtualColumns: any[] = [];
  virtualDisplayedColumns: any[] = [];
  cartColumns: any[] = [];
  cartDisplayedColumns: any[] = [];
  singlesDataSource = new MatTableDataSource<any>();
  virtualComboDataSource = new MatTableDataSource<any>();
  cartDataSource = new MatTableDataSource<any>();
  othersDataSource = new MatTableDataSource<any>(); displayedData: any;
  currentPage = 0;
  pageSize = 25;
  totalDataLength = 0;
  singlesResponseData: any = [];
  virtualResponseData: any = [];
  cartResponseData: any = [];
  othersResponseData: any = [];
  virtualFixedColumns: any;
  virtualScrollableColumns: any;
  virtualFixedColumnsKeys: any;
  virtualScrollableColumnsKeys: any;
  cartFixedColumns: any;
  cartScrollableColumns: any;
  cartFixedColumnsKeys: any;
  cartScrollableColumnsKeys: any;
  singlesFixedColumns: any;
  singlesScrollableColumns: any;
  singlesFixedColumnsKeys: any;
  singlesScrollableColumnsKeys: any;
  othersFixedColumns: any;
  othersScrollableColumns: any;
  othersFixedColumnsKeys: any;
  othersScrollableColumnsKeys: any;
  CanCreateSingles: any;
  CanShowSingles: boolean;
  CanCreateVirtualCombo: any;
  CanShowVirtualCombo: boolean;
  CanCreateCartRules: any;
  CanShowCartRules: boolean;
  CanCreateOthers: any;
  CanShowOthers: boolean;
  isLoading: boolean = true;
  currentScrollTop = 0;
  subscription: any;
  modalRef: BsModalRef;
  selectedIndex: number = 0;
  isPaginatorHidden = false;
  defaultMessage_whenUpload: any;
  quarters: string[];
  CanCreate: any;
  uploadableEnable: any;
  uploadableQuarter: string[];
  uploadableMonths: any;
  DownloadSelectedFileType = 'Regular'
  updatedMRPObject: any[] = [];
  today = new Date();
  monthQuaterData: any;
  cartRulesDataSource: any;
  totalCount: any;
  errorCount: any;
  showUploadButton: any;
  tabType: any;
  isEditing: { [key: number]: boolean } = {};
  isSignedOff: any = 0
  actionType: string ='';
  overBudgetData: any;
  private permissionMappings = [
    { key: 'S', createKey: 'CanCreateSingles', showKey: 'CanShowSingles', createType: 'SP', viewType: 'V' },
    { key: 'V', createKey: 'CanCreateVirtualCombo', showKey: 'CanShowVirtualCombo', createType: 'SP', viewType: 'V' },
    { key: 'C', createKey: 'CanCreateCartRules', showKey: 'CanShowCartRules', createType: 'SP', viewType: 'V' },
    { key: 'O', createKey: 'CanCreateOthers', showKey: 'CanShowOthers', createType: 'SP', viewType: 'V' }
  ];

  isFirstTimeCall: boolean = true;
  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;
  columnWidths = {
    promo_type: 120,
    ref_code: 120,
    customer_code: 150,
    account: 120,
    basepack: 200,
    basepack_desc: 250,
    business_unit: 150,
    small_c: 120,
    brand_desc: 150,
    brand_code: 120,
    csp_bu_segment: 150,
    min_price_band: 120,
    tag: 150,
    dates: 120,
    duration: 150,
    promo_apply_type: 150,
    event_type: 120,
    promo_discount: 150,
    ld_promo_discount: 100,
    additional_promo_discount: 150,
    total_promo_discount: 150,
    quantity: 120,
    mrp: 120,
    budget: 150,
    total_value: 150,
    bhp_tag: 120,
    coe_reco_qty: 150,
    promo_desc: 200,
    quarter: 120,
    month: 120,
    remarks: 200,
    uploaded_by_1: 150
  };
  expandedWidths= {
    promo_type: 120,
    ref_code: 200,
    customer_code: 150,
    account: 120,
    basepack: 400,
    basepack_desc: 400,
    business_unit: 150,
    small_c: 120,
    brand_desc: 400,
    brand_code: 120,
    csp_bu_segment: 150,
    min_price_band: 120,
    tag: 150,
    dates: 400,
    duration: 150,
    promo_apply_type: 150,
    event_type: 120,
    promo_discount: 150,
    ld_promo_discount: 200,
    additional_promo_discount: 150,
    total_promo_discount: 150,
    quantity: 120,
    mrp: 120,
    budget: 150,
    total_value: 150,
    bhp_tag: 120,
    coe_reco_qty: 150,
    promo_desc: 400,
    quarter: 120,
    month: 120,
    remarks: 200,
    uploaded_by_1: 300
  };
  originalWidths: { [key: string]: number } = {};
  totalItems = 0;
  moduleSpecific: any;
  singlesDisplayName: any;
  virtulComboDisplayName: any;
  cartDisplayName: any;
  othersDisplayName: any;
  separatorKeysCodes: number[] = [ENTER, COMMA];
  selectedValues: { [key: string]: string[] } = {};
  myControl = new FormControl();
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('virtualpaginator') virtualpaginator: MatPaginator;
  @ViewChild('cartpaginator') cartpaginator: MatPaginator;
  @ViewChild('otherspaginator') otherspaginator: MatPaginator;
  checkSingleMRP: boolean = false;
  selectedValue: any = []
  filteredData: any[];
  isFilterActive: { [key: string]: boolean } = {
    singles: false,
    combo: false,
    cart: false,
    others: false,
  };
  finalFilterList: any = [];
  filterText: string = '';
  searchTerms: { [key: string]: string } = {};
  selectedColumnKey: string | null = null;
  showMatMenu = false;
  isPromoupload =0;
  constructor(private router: Router,
    private modalService: BsModalService,
    private api_service: ApiService,
    public tbdata: CommondataService,
    private sharedService: ShareMethodService,
    private commonData_Service: CommondataService,
    public Filedownload: FileDownloadService,
    private http: HttpClient,
    private _snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private elementRef: ElementRef,
    private file_download: FileDownloadService,
  ) {

  }

  ngOnInit() {
    localStorage.removeItem('singlesMRPValues');
    localStorage.removeItem('virtualMRPValues');
    this.actionType = 'SP';
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data&&(data.pagetitle =='PROMOQTYUPLOAD' ||data.pagetitle =='promoqtyupload' || data.pagetitle =='Promo Upload')) {
        this.monthQuaterData = data;
        this.monthQuaterData.pagetitle ='PROMOQTYUPLOAD';
        this.monthQuaterData.pageindex = 0;
        this.monthQuaterData.pageSize = 25;
        this.showUploadButton = data.enableUpload;
        data.reqModule = 'PU';
        data.isMidMonth = false;
        data.emailId = localStorage.getItem('email');;
        this.api_service.getPromoSignedOffStatus(data).subscribe((stadata:any)=>{
          if (stadata.data.isPromoSignedOff==1){
            this.actionType = stadata.data.reqTypeTocall;//'V';
            this.isSignedOff = 1;
            this.isPromoupload= stadata.data.isPromoUploaded;
          }else{
            this.actionType = stadata.data.reqTypeTocall;
            this.isPromoupload= stadata.data.isPromoUploaded;
            this.isSignedOff = 0;
          }
          this.checkCreatePermissions();
          this.getUserPermissionForPromoModule(this.tabType ? this.tabType : 'singles');
          this.setQuarterMonth('promo quantity upload');
          this.applyFilter(this.tabType ? this.tabType : 'singles',[])
        })
       // this.isFirstTimeCall = true;       
      }
    });
  }

  checkKeycode(event: KeyboardEvent,row: any, mrp: any, type: any): void {
    const key = event.key;
    // Block specific keys: 'e', '-', '+'
    const blockedKeys = ['e', '-', '+']; // Using key values instead of keyCode for better readability
    if (blockedKeys.includes(key)) {
      event.preventDefault();
      return; // Exit the function if a blocked key is pressed
    }
  
    // Handle Enter and Tab keys
    if (key === 'Enter' || key === 'Tab') {
      event.preventDefault(); // Prevent default behavior
      // Move focus to the next input element
      this.moveToNextInput(event.target as HTMLElement,row, mrp, type);
    }
  }
  
  // Function to move focus to the next input element
  moveToNextInput(currentElement: HTMLElement,row: any, mrp: any, type: any): void {
    const formElements = Array.from(document.querySelectorAll('input, button, select, textarea, a[href]'));
    const currentIndex = formElements.indexOf(currentElement);
    // Find the next input element in the list
    const nextElement = formElements[currentIndex + 1] as HTMLElement;
    if (nextElement) {
      nextElement.focus(); // Focus on the next input element
      if (nextElement.nodeName!="INPUT"){
        this.updateMRP(row,mrp,type);

      }
    }
  }

  ngAfterViewInit() {
    this.singlesDataSource.paginator = this.paginator;
    this.virtualComboDataSource.paginator = this.virtualpaginator;
    this.cartDataSource.paginator = this.cartpaginator;
    this.othersDataSource.paginator = this.otherspaginator;
  }

  onSubscribeMethod(data: any, reqType) {
    const types = ['singles', 'combo', 'cart', 'others'];
    this.tabType = types[this.selectedIndex];
    if (this.tabType) {
      this.actionType = reqType;
      this.getPromoData(data, this.tabType, this.actionType);
    } else {
      console.warn("Unknown selectedIndex:", this.selectedIndex);
    }
  }

  setQuarterMonth(data: any) {
    this.api_service.callDynamicMethodView(data).subscribe(
      (response) => {
        if (response.user_message.length > 0) {
          this.defaultMessage_whenUpload = response.user_message;
        }
        this.QuarterMonth = response;
        this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message');
        this.commonData_Service.setStorage('quarter', Object.keys(response.enable)[0]);
        this.setupUploadableMonths(response);
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
    this.checkCreatePermissions();
  }

  setupUploadableMonths(response: any) {
    if (response.upload_option == 'enable') {
      this.uploadableEnable = response.enable;
      this.uploadableQuarter = Object.keys(response.enable);
      this.uploadableMonths = Object.values(response.enable)[0];

    }
    if (this.uploadableQuarter) {
      if (this.monthQuaterData && (this.monthQuaterData.quarter === this.uploadableQuarter[0]) && (this.monthQuaterData.month == this.uploadableMonths[0])) {
        this.showUploadButton = true;
        this.cdr.detectChanges();
      }
    }
    else {
      this.showUploadButton = false;
      this.cdr.detectChanges();
    }
  }

  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('108', 'cancreate');
    this.isDownloadTemp = this.CanCreate == 1;
    this.isUploadFile = this.CanCreate == 1;
  }

  reupload() {

    this.modalRef = this.modalService.show(this.ReuploadModalTemplate, { class: 'modal-dialog-centered' });
  }

  async getUserPermissionForPromoModule(tabType: any) {
    const response = this.api_service.getUserPemissionForPromoModule(108);
    this.moduleSpecific = JSON.parse(response[0].module_specific);
    if (!this.isObjectEmpty(this.moduleSpecific)) {
      this.permissionMappings.forEach(async mapping => {
        const permissionLevel = this.moduleSpecific[mapping.key];
        const canCreate = this.checkCreatePermission(permissionLevel);
        const canShow = this.checkViewPermission(permissionLevel);

        // Dynamically set component properties
        this[mapping.createKey] = canCreate;
        this[mapping.showKey] = canShow;
        // Call methods based on permissions
        if (canCreate) {
          if (tabType.charAt(0).toUpperCase() === mapping.key) {
            await this.onSubscribeMethod(this.monthQuaterData, mapping.createType);
          }
        }

        if (!canCreate && canShow) {
          await this.onSubscribeMethod(this.monthQuaterData, mapping.viewType);
        }

        if (canShow) {
          if (tabType.charAt(0).toUpperCase() === mapping.key) {
            await this.onSubscribeMethod(this.monthQuaterData, mapping.viewType);
          }
        }
      }
      );
      this.cdr.detectChanges();
    } else {
      this.isLoading = false;
    }
  }

  checkCreatePermission(permissionLevel: number): boolean {
    // Returns true if the user can upload and sign off
    return permissionLevel === 2;
  }

  showSignOffButton(tab: 'S' | 'V' | 'C' | 'O'): boolean {
    if (this.uploadableQuarter) {
      if (this.monthQuaterData.quarter === this.uploadableQuarter[0] && (this.monthQuaterData.month == this.uploadableMonths[0])) {
        const tabs = ['S', 'V', 'C', 'O'];
        const lastTabWithPermission2 = tabs.reverse().find(t => this.moduleSpecific[t] === 2);
        return lastTabWithPermission2 === tab;
      }
    }
  }

  showNextButton(tab: 'S' | 'V' | 'C' | 'O'): boolean {
    const tabs = ['S', 'V', 'C', 'O'];
    const filteredTabsWithPermission = tabs.filter(t => this.moduleSpecific[t] === 1 || this.moduleSpecific[t] === 2);

    // If there's only one tab with permission 2 or 1, the "Next" button should not be shown
    if (filteredTabsWithPermission.length === 1) {
      return false;
    }

    const lastTabWithPermission = filteredTabsWithPermission.reverse()[0];
    return lastTabWithPermission !== tab && this.moduleSpecific[tab] !== 0;
  }

  isObjectEmpty(obj) {
    return Object.keys(obj).length === 0 && obj.constructor === Object;
  }

  checkViewPermission(permissionLevel: number): boolean {
    // Returns true if the user can see the tab or has upload permissions
    return permissionLevel === 1 || permissionLevel === 2;
  }

  getServerData(event?: PageEvent) {
    this.getPromoData({ pagetitle: 'PROMOQTYUPLOAD', quarter: this.monthQuaterData.quarter, month: this.monthQuaterData.month, pageindex: event.pageIndex + 1, pageSize: event.pageSize },this.tabType,this.actionType);

  }

  async getPromoData(data: any, type: string, action: string) {
    const promoTypeMap = {
      singles: 'S',
      combo: 'V',
      cart: 'C',
      others: 'O',
    };
    const reqTypeMap = {
      SP: 'SP', // still pending 
      D: 'D', // delete
      S: 'S', // sign off 
      V: 'V' // view 
    };
    let promoType = promoTypeMap[type];
    promoType = promoType? promoType:promoTypeMap[this.tabType];
    let reqType = reqTypeMap[action];   
    const year = this.getYear(this.monthQuaterData);
    if ((this.isSignedOff == 0) && reqType == 'V' && this.isPromoupload==1) {
      reqType = 'SP';
    }
    // if (this.isSignedOff==1&&reqType == 'SP'){
    //   reqType = 'V';
    // }

    let payload = {
      emailid: localStorage.getItem('email'),
      quarter: data.quarter,
      month: data.month,
      promoType: promoType,
      reqType: reqType,
      reqModule: 'PU',
      userId: localStorage.getItem('userid'),
      year: year.toString(),
      pagename: 'PU',
      pageindex: data.pageindex,
      pageSize: data.pageSize
        // Added this to show which page user is active
    }
    this.isLoading = true;
    this.api_service.getPromoUploadedData_paginator(payload).subscribe(
      (response: any) => {
        if (response.messageCode == "200") {
          this.isFirstTimeCall = false;
          if ( response.data&& response.data.isSignedOff)
            this.isSignedOff = response.data.isSignedOff;
          if (payload.reqType === 'D') {
            if (promoType == 'S') {
              this.singlesResponseData = [];
              localStorage.removeItem('singlesMRPValues');
            } else if (promoType == 'V') {
              localStorage.removeItem('virtualMRPValues');
              this.virtualResponseData = [];
            }
            if (this.singlesResponseData.length > 0 && this.virtualResponseData.length > 0) {
              let singleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
              let vcMRP = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
              if (singleMRP && vcMRP) {
                this.checkSingleMRP = true;
              } else {
                this.checkSingleMRP = false;
              }
            } else if (this.singlesResponseData.length > 0) {
              this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            }
            else {
              this.checkSingleMRP = false;
            }
            this._snackBar.openFromComponent(CustomtoastComponent, {
              data: { "message": 'Promos deleted successfully', "token": 1 },
              ...this.configSuccess
            });
            if (type === 'singles'||this.tabType.toLowerCase()=='singles') {
              this.singlesResponseData = []
              this.singlesDataSource = new MatTableDataSource([]);
            } else if (type === 'combo'||this.tabType=='virtual') {
              this.virtualResponseData = []
              this.virtualComboDataSource = new MatTableDataSource([]);
            } else if (type === 'cart'||this.tabType=='cart') {
              this.cartResponseData = []
              this.cartDataSource = new MatTableDataSource([]);
            } else if (type === 'others'||this.tabType=='others') {
              this.othersResponseData = []
              this.othersDataSource = new MatTableDataSource([]);
            }
            // Mapping of types to their corresponding data arrays
            const dataMapping = {
              singles: 'singlesResponseData',
              combo: 'virtualResponseData',
              cart: 'cartResponseData',
              others: 'othersResponseData'
            };

            // Clear the corresponding data array if it exists
            if (dataMapping[type]) {
              this[dataMapping[type]] = [];
            }
            this.modalRef.hide();
          }
          if (type === 'singles'||this.tabType.toLowerCase()=='singles') {
            // Handle singles data
            if (response.data && response.data.column_key && response.data.column_names) {

              if (response.data&&response.data.details != null&&response.data.details.length>0) {
                this.setupTableData(response.data, 'singles');
              } else {
                this.singlesResponseData = []
                this.singlesDataSource = new MatTableDataSource([]);
                this.singlesDataSource.data = []; 
                this.checkSingleMRP = false;
              }
            }
            this.isLoading = false;
          } else if (type === 'combo'||this.tabType.toLowerCase()=='virtual'||this.tabType.toLowerCase()=='combo') {
            // Handle combo data
            if (response.data && response.data.column_key && response.data.column_names) {
              if (response.data.details != null&&response.data.details.length>0) {
                this.setupTableData(response.data, 'combo');
              } else {
                this.virtualResponseData = []
                this.virtualComboDataSource = new MatTableDataSource([]);
                this.ToCheckMRPAvail();
              }
            }
            this.isLoading = false;
          } else if (type === 'cart'||this.tabType=='cart') {
            // Handle cart data
            if (response.data && response.data.column_key && response.data.column_names) {
              if (response.data.details != null&&response.data.details.length>0) {
                this.setupTableData(response.data, type);
              } else {
                this.cartResponseData = []
                this.cartDataSource = new MatTableDataSource([]);
                this.ToCheckMRPAvail();
              }
            }
            this.isLoading = false;
          } else if (type === 'others'||this.tabType=='others') {
            // Handle others data
            if (response.data && response.data.column_key && response.data.column_names) {
              if (response.data.details != null) {
                this.setupTableData(response.data, type);
              } else {
                this.othersResponseData = []
                this.othersDataSource = new MatTableDataSource([]);
                this.ToCheckMRPAvail();
              }
            }
            this.isLoading = false;
          }
        } else if (response.messageCode === '201') {
          if (type === 'singles') {
            // Handle singles data
            if (payload.reqType === "D" || payload.reqType === "SP") {
              this.singlesResponseData = []
              this.singlesDataSource = new MatTableDataSource([]);
            }
            this.isLoading = false;
          } else if (type === 'combo') {
            // Handle combo data
            if (payload.reqType === "D" || payload.reqType === "SP") {
              this.virtualResponseData = []
              this.virtualComboDataSource = new MatTableDataSource([]);
            }
            this.isLoading = false;
          } else if (type === 'cart') {
            // Handle cart data
            if (payload.reqType === "D" || payload.reqType === "SP") {
              this.cartResponseData = []
              this.cartDataSource = new MatTableDataSource([]);
            }
            this.isLoading = false;
          } else if (type === 'others') {
            // Handle cart data
            if (payload.reqType === "D" || payload.reqType === "SP") {
              this.othersResponseData = []
              this.othersDataSource = new MatTableDataSource([]);
            }
            this.isLoading = false;
          }
        }
      },
      (error) => {
        // Handle error
        console.error('Request failed:', error);
        this.isLoading = false;
      }
    );
  }
  ToCheckMRPAvail(){
    if (this.singlesResponseData.length > 0 && this.virtualResponseData.length > 0) {
      let singleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
      let vcMRP = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
      if (singleMRP && vcMRP) {
        this.checkSingleMRP = true;
      } else {
        this.checkSingleMRP = false;
      }
    } else if (this.singlesResponseData.length > 0) {
      this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
    }
    else {
      this.checkSingleMRP = false;
    }
  }
  getYear(monthQuaterData: any) {
    if (monthQuaterData) {
      const key = monthQuaterData.quarter;
      const year = key.substring(0, 2); // Extracting "24" from "24-DQ"
      const fullYear = `20${year}`; // Assuming "24" refers to the year 2024
      return fullYear;
    } else {
      const d = new Date();
      let fullYear = d.getFullYear();
      return fullYear;
    }

  }

  ngDoCheck() {
    if(this.singlesDataSource?.data[0]){
      if (this.monthQuaterData?.month.slice(0, 3)!=this.singlesDataSource?.data[0]?.month){
        this.singlesDataSource = new MatTableDataSource<any>();
        this.singlesResponseData = [];
      }
    }
   
    if (this.monthQuaterData?.month.slice(0, 3)!=this.virtualComboDataSource?.data[0]?.month){
      this.virtualComboDataSource = new MatTableDataSource<any>();
      this.virtualResponseData = [];
    }
    if (this.monthQuaterData?.month.slice(0, 3)!=this.cartDataSource?.data[0]?.month){
      this.cartDataSource = new MatTableDataSource<any>();
      this.cartResponseData =[];
    }

  }

  setupTableData(data: any, type: any) {
    if (!data || !data.details || !data.column_key || !data.column_names) {
      this.isLoading = false
      return;
    }
    try {
      let columnKeys = JSON.parse(data.column_key);
      let columnNames = JSON.parse(data.column_names);
      const displayNameMapping = {
        singles: 'singlesDisplayName',
        combo: 'virtulComboDisplayName',
        cart: 'cartDisplayName',
        others: 'othersDisplayName'
      };
      if (displayNameMapping[type]) {
        this[displayNameMapping[type]] = columnNames;
      }

      let fixedColumnKeys = [
        'account', 'basepack', 'basepack_desc',
        'mrp'
      ];

      let displayedColumns = columnKeys.map((key: string) => ({
        key: key,
        displayName: columnNames[key] || key,
        isFixed: fixedColumnKeys.includes(key)
      }));

      const defaultWidth = 500;
      displayedColumns.forEach(data => {
        if (!this.columnWidths[data.key]) {
          this.columnWidths[data.key] = defaultWidth;
        }
      });
      this.totalItems = data.total;
      const columnsToRemove = ['additional_promo_discount', 'promo_type', 'ref_code', 'customer_code'];
      switch (type) {
        case 'singles':
          this.isSignedOff = data.isSignedOff;
          if (localStorage.getItem('singlesMRPValues'))
            this.singlesResponseData = JSON.parse(localStorage.getItem('singlesMRPValues'));
          else
            this.singlesResponseData = this.getSortedPromotionsByIsMrpEdit(data.details);
          //this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
          if (this.singlesResponseData.length > 0 && this.virtualResponseData.length > 0) {
            let singleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            let vcMRP = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            if (singleMRP && vcMRP) {
              this.checkSingleMRP = true;
            } else {
              this.checkSingleMRP = false;
            }
          } else if (this.singlesResponseData.length > 0) {
            this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
          }
          else {
            this.checkSingleMRP = false;
          }
          this.singlesFixedColumns = displayedColumns.filter(col => col.isFixed);
          this.singlesScrollableColumns = displayedColumns.filter(col => !col.isFixed && !columnsToRemove.includes(col.key));
          this.singlesFixedColumnsKeys = this.singlesFixedColumns.map(col => col.key);
          this.singlesScrollableColumnsKeys = this.singlesScrollableColumns.map(col => col.key);
          this.singlesDataSource = new MatTableDataSource<any>(this.singlesResponseData);
          this.paginator.length = this.totalItems;
          this.singlesDataSource.sort = this.sort;
        
          this.cdr.detectChanges();
          this.isLoading = false
          this.updateDisplayedData('singles');
          break;

        case 'combo':
          this.isSignedOff = data.isSignedOff;
          if (localStorage.getItem('virtualMRPValues'))
            this.virtualResponseData = JSON.parse(localStorage.getItem('virtualMRPValues'));
          else
            this.virtualResponseData = this.getSortedPromotionsByIsMrpEdit(data.details);
          if (this.singlesResponseData.length > 0 && this.virtualResponseData.length > 0) {
            let singleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            let vcMRP = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            if (singleMRP && vcMRP) {
              this.checkSingleMRP = true;
            } else {
              this.checkSingleMRP = false;
            }
          } else if (this.singlesResponseData.length > 0) {
            this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
          }
          else {
            this.checkSingleMRP = false;
          }
          //this.checkSingleMRP = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
          this.virtualFixedColumns = displayedColumns.filter(col => col.isFixed);
          this.virtualScrollableColumns = displayedColumns.filter(col => !col.isFixed && !columnsToRemove.includes(col.key));
          this.virtualFixedColumnsKeys = this.virtualFixedColumns.map(col => col.key);
          this.virtualScrollableColumnsKeys = this.virtualScrollableColumns.map(col => col.key);
          this.virtualComboDataSource = new MatTableDataSource<any>(this.virtualResponseData);
          this.virtualpaginator.length = this.totalItems;
          //this.virtualComboDataSource.paginator = this.virtualpaginator;
          this.totalDataLength = data.details.length;
          if (this.virtualComboDataSource) {
            this.virtualComboDataSource.sort = this.sort;
          }
          this.cdr.detectChanges();
          this.isLoading = false;
          this.updateDisplayedData('combo');
          break;
        case 'cart':
          this.isSignedOff = data.isSignedOff;
          this.cartResponseData = (data.details);
          this.cartFixedColumns = displayedColumns.filter(col => col.isFixed);
          this.cartScrollableColumns = displayedColumns.filter(col => !col.isFixed && !columnsToRemove.includes(col.key));
          this.cartFixedColumnsKeys = this.cartFixedColumns.map(col => col.key);
          this.cartScrollableColumnsKeys = this.cartScrollableColumns.map(col => col.key);
          this.cartDataSource = new MatTableDataSource<any>(this.cartResponseData);
         // this.cartDataSource.paginator = this.cartpaginator;
          this.cartpaginator.length = this.totalItems;
          this.totalDataLength = data.details.length;
          if (this.cartDataSource) {
            this.cartDataSource.sort = this.sort;
          }
          if (this.singlesResponseData.length > 0 && this.virtualResponseData.length > 0) {
            let singleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            let vcMRP = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            if (singleMRP && vcMRP) {
              this.checkSingleMRP = true;
            } else {
              this.checkSingleMRP = false;
            }
          } else if (this.singlesResponseData.length > 0) {
            this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
          }
          else {
            this.checkSingleMRP = false;
          }
          this.cdr.detectChanges();
          this.isLoading = false
          this.updateDisplayedData('cart');
          break;
        case 'others':
          this.isSignedOff = data.isSignedOff;
          this.othersResponseData = (data.details);
          this.othersFixedColumns = displayedColumns.filter(col => col.isFixed);
          this.othersScrollableColumns = displayedColumns.filter(col => !col.isFixed && !columnsToRemove.includes(col.key));
          this.othersFixedColumnsKeys = this.othersFixedColumns.map(col => col.key);
          this.othersScrollableColumnsKeys = this.othersScrollableColumns.map(col => col.key);
          this.othersDataSource = new MatTableDataSource<any>(this.othersResponseData);
          //this.othersDataSource.paginator = this.otherspaginator;
          this.otherspaginator.length = this.totalItems;
          this.totalDataLength = data.details.length;
          if (this.othersDataSource) {
            this.othersDataSource.sort = this.sort;
          }
          if (this.singlesResponseData.length > 0 && this.virtualResponseData.length > 0) {
            let singleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            let vcMRP = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
            if (singleMRP && vcMRP) {
              this.checkSingleMRP = true;
            } else {
              this.checkSingleMRP = false;
            }
          } else if (this.singlesResponseData.length > 0) {
            this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
          }
          else {
            this.checkSingleMRP = false;
          }
          this.cdr.detectChanges();
          this.isLoading = false
          this.updateDisplayedData('others');
          break;
      }
    } catch (error) {
      console.error("Error", error.message);
    }
  }

  updateDisplayedData(type: string) {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    // Define a mapping for different types to their respective data and data sources
    const dataMapping = {
      'singles': [this.singlesResponseData, this.singlesDataSource],
      'combo': [this.virtualResponseData, this.virtualComboDataSource],
      'cart': [this.cartResponseData, this.cartDataSource],
      'others': [this.othersResponseData, this.othersDataSource]
    };

    // Use a single line to update displayedData and data source based on type
    const [responseData, dataSource] = dataMapping[type] || [[], { data: [] }];
    this.displayedData = responseData;//responseData.slice(startIndex, endIndex);
    dataSource.data = this.displayedData;
  }

  changePage(event: any, type) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updateDisplayedData(type);
  }

  getSortedPromotionsByIsMrpEdit(data) {
    return data.map(item => {
      if (item.is_mrp_edit === 1) {
        item.isEditing = true;
      } else {
        item.isEditing = false;
      }
      return item;
    }).sort((a, b) => {
      if (a.is_mrp_edit === 1 && b.is_mrp_edit !== 1) return -1;
      if (a.is_mrp_edit !== 1 && b.is_mrp_edit === 1) return 1;
      return 0;
    });
  }

  onTabChange(event: MatTabChangeEvent) {
    this.selectedIndex = event.index;
    const tabName = event.tab.textLabel;
    this.isFilterActive[this.tabType] = false;
    const dataSources: any = {
      singles: this.singlesDataSource,
      combo: this.virtualComboDataSource,
      cart: this.cartDataSource,
      others: this.othersDataSource,
    };
    const dataSource = dataSources[this.tabType];
    this.selectedValue = [];
    dataSource.filter = '';
    this.filteredData = dataSource.data;
    this.finalFilterList = [];
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = '';
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
      }
    }
    let dataToPAss =this.monthQuaterData;
    dataToPAss.reqModule = 'PU';
    dataToPAss.isMidMonth = false;
    dataToPAss.emailId = localStorage.getItem('email');
    this.api_service.getPromoSignedOffStatus(dataToPAss).subscribe((stadata:any)=>{
      if (stadata.data.isPromoSignedOff==1){
        this.actionType = stadata.data.reqTypeTocall;//'V';
        this.isSignedOff = 1;
        this.isPromoupload= stadata.data.isPromoUploaded;
      }else{
        this.actionType = stadata.data.reqTypeTocall;
        this.isPromoupload= stadata.data.isPromoUploaded;
        this.isSignedOff = 0;
      }})
    if (tabName === 'singles') {
      this.tabType = 'singles'; 
      this.getUserPermissionForPromoModule(this.tabType)
    } else if (tabName === 'combo') {
      this.tabType = 'virtual';

      this.getUserPermissionForPromoModule(this.tabType)
    } else if (tabName === 'cart') {
      this.tabType = 'cart';

      this.getUserPermissionForPromoModule(this.tabType)
    } else if (tabName === 'others') {
      this.tabType = 'others';

      this.getUserPermissionForPromoModule(this.tabType)
    }
  }

  nextAction() {
    if (this.selectedIndex < this.tabGroup._tabs.length - 1) {
      this.selectedIndex += 1;
    } else {
      // If it's the last tab, go back to the first tab
      this.selectedIndex = 0;
    }
    this.tabGroup.selectedIndex = this.selectedIndex;
  }

  deleteAction(type: any) {
    this.actionType = 'D';
    this.getPromoData(this.monthQuaterData, type, 'D');
  }

  close() {
    this.modalRef.hide();
  }

  closeWithToast() {
    this.Filedownload.openSnackBar_2("Error file downloaded successfully", 1);
    this.modalRef.hide();
  }
  togglePaginator() {
    this.isPaginatorHidden = !this.isPaginatorHidden;
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file && file.name.endsWith('.csv')) {
      this.errorMessage = '';
      this.base64(event);
      this.isFileSelected = true;
      this.promofileselected = true;
    } else {
      this.isFileSelected = false;
      this.promofileselected = false;
      this.errorMessage = 'Please select a .csv file';
    }
  }

  uploadModal() {
    this.errorMessage = ''
    this.promofileselected = false;
    if (this.isSignedOff != 1 && this.singlesResponseData.length > 0 && this.CanCreateSingles && this.tabType == 'singles') {
      this.reupload();
      return;
    }
    if (this.isSignedOff != 1 && this.virtualResponseData.length > 0 && this.CanCreateVirtualCombo && this.tabType == 'combo') {
      this.reupload();
      return;
    }
    if (this.isSignedOff != 1 && this.cartResponseData.length > 0 && this.CanCreateCartRules && this.tabType == 'cart') {
      this.reupload();
      return;
    }
    if (this.isSignedOff != 1 && this.othersResponseData.length > 0 && this.tabType == 'others') {
      this.reupload();
      return;
    }
    if (this.uploadableQuarter) {
      if (this.monthQuaterData.quarter === this.uploadableQuarter[0] && (this.monthQuaterData.month == this.uploadableMonths[0])
      ) {
        this.modalRef = this.modalService.show(this.openUploadTemplate, {
          class: 'modal-dialog-centered'
        });
      } else {
        this.modalRef = this.modalService.show(this.cannotUploadPromo, {
          class: 'modal-dialog-centered'
        });
      }

    }

  }

  openErrorModal() {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.handelErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }
  open202ErrorModal() {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.handel202ErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }

  clearError() {
    this.errorMessage = '';
  }

  close1() {
    this.modalRef.hide();
  }

  base64(event: any) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onloadend = () => {
      this.base64String = btoa(reader.result as string);
    };
  }

  promoSignOffTemplatePopup() {
    if (this.monthQuaterData.quarter === this.uploadableQuarter[0] && (this.monthQuaterData.month == this.uploadableMonths[0])) {
      this.modalRef = this.modalService.show(this.signOffsuccessfulTemplate, {
        class: 'modal-dialog-centered'
      });
      return;
    } else {
      this.modalRef = this.modalService.show(this.cannotUploadPromo, {
        class: 'modal-dialog-centered'
      });
    }
  }

  customFilterPredicate() {
    return (data: any, filter: string): boolean => {
      const filterArray = JSON.parse(filter);
      return filterArray.every((filterValue: string) => {
        return this.singlesDisplayedColumns.some((column: any) => {
          return data[column].toString().toLowerCase().includes(filterValue);
        });
      });
    };
  }

  exportToCsv(type) {
    this.isLoading = true;
    this.api_service.report_File_downLoad({
      "month": this.monthQuaterData.month,
      "quarter": this.monthQuaterData.quarter,
      "email": localStorage.getItem('email'),
      'request_type': type
    }).subscribe((res: any) => {
      if (res.message_code == "200" || res.message == "File uploaded successfully") {
        let respone = res;       
        var link = document.createElement("a");
        link.setAttribute('download', 'Promo Reports');
        link.href = atob(res.link);
        document.body.appendChild(link);
        link.click();
        link.remove();
        this.file_download.openSnackBar_2("Report downloaded successfully", 1);
        this.isLoading = false;
      } else {
        this.isLoading = false;
      }

    }, (error) => {
      this.isLoading = false;
    });
    // const dataSources = {
    //   singles: this.singlesDataSource,
    //   combo: this.virtualComboDataSource,
    //   cart: this.cartDataSource,
    //   others: this.othersDataSource
    // };
    // const dataSource = dataSources[type];
    // if (dataSource && dataSource.filteredData.length > 0) {
    //   const csvData = this.convertToCSV(type, dataSource.filteredData);
    //   this.downloadCSV(csvData, 'Promo_Report.csv');
    // } else {
    //   this.modalRef = this.modalService.show(this.cannotUploadPromo, {
    //     class: 'modal-dialog-centered'
    //   });
    // }
  }

  convertToCSV(type: string, data: any[]): string {
    let columns: string[] = [];
    let displayNames: { [key: string]: string } = {};

    switch (type) {
      case 'singles':
        columns = [...this.singlesFixedColumnsKeys, ...this.singlesScrollableColumnsKeys];
        displayNames = this.singlesDisplayName // Assuming this is your mapping
        break;
      case 'combo':
        columns = [...this.virtualFixedColumnsKeys, ...this.virtualScrollableColumnsKeys];
        displayNames = this.virtulComboDisplayName; // Assuming this is your mapping
        break;
      case 'cart':
        columns = [...this.cartFixedColumnsKeys, ...this.cartScrollableColumnsKeys];
        displayNames = this.cartDisplayName; // Assuming this is your mapping
        break;
      case 'others':
        columns = [...this.othersFixedColumnsKeys, ...this.othersScrollableColumnsKeys];
        displayNames = this.othersDisplayName; // Assuming this is your mapping
        break;
    }

    // Create CSV headers
    const headers = columns.map(key => displayNames[key] || key);

    // Convert data to CSV
    const csvRows = [];
    csvRows.push(headers.join(',')); // Add headers row

    for (const row of data) {
      const values = columns.map(key => {
        let value = row[key] !== undefined && row[key] !== null ? row[key] : '';
        // If value contains commas, enclose it in double quotes
        if (String(value).includes(',')) {
          value = `"${value}"`;
        }
        return value;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

  downloadCSV(csvData: string, filename: string) {
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    a.click();
    window.URL.revokeObjectURL(url);
    this.Filedownload.openSnackBar_2("Promo downloaded successfully", 1);
  }

  onResizeStart(event: MouseEvent, column: string): void {
    this.resizingColumn = column;
    this.initialX = event.clientX;
    this.initialWidth = this.columnWidths[column];
    document.addEventListener('mousemove', this.onResize.bind(this));
    document.addEventListener('mouseup', this.onResizeEnd.bind(this));
  }

  onResize(event: MouseEvent): void {
    if (this.resizingColumn && this.initialX !== null && this.initialWidth !== null) {
      const deltaX = event.clientX - this.initialX;
      this.columnWidths[this.resizingColumn] = this.initialWidth + deltaX;
    }
  }

  onResizeEnd(): void {
    this.resizingColumn = null;
    this.initialX = null;
    this.initialWidth = null;
    document.removeEventListener('mousemove', this.onResize.bind(this));
    document.removeEventListener('mouseup', this.onResizeEnd.bind(this));
  }

  promoDeleteTemplatePopup() {
    if (this.monthQuaterData.quarter === this.uploadableQuarter[0] && (this.monthQuaterData.month == this.uploadableMonths[0])) {
      this.modalRef = this.modalService.show(this.deletePromoTemplate, {
        class: 'modal-dialog-centered'
      });
      return;
    } else {
      this.modalRef = this.modalService.show(this.cannotUploadPromo, {
        class: 'modal-dialog-centered'
      });
    }
  }

  DownloadTemplate(type) {
    this.isLoading = true;
    if (this.monthQuaterData.quarter === this.uploadableQuarter[0] && (this.monthQuaterData.month == this.uploadableMonths[0])) {
      let email_id = localStorage.getItem("email");
      const baseURL = environment.pyApiurl + `api/ss/promo_template`;

      const typeToTempTypeMap = {
        singles: 'singles',
        combo: 'virtual_combos',
        cart: 'cart_rules',
        others: 'coe'
      };

      const temp_type = typeToTempTypeMap[type];
      const payload = {
        email: email_id,
        temp_type: temp_type,
        quarter: this.monthQuaterData.quarter,
        month: this.monthQuaterData.month
      };
      // Make the POST request
      this.http.post(baseURL, payload).subscribe((response: any) => {
        if (response.link) {
          const link = atob(response.link); // Decode the base64 link
          const fileName = 'Promo_template_download.csv'; // Set the file name with .csv extension
          this.downloadCSVFromLink(link, fileName);
        } else {
          this._snackBar.openFromComponent(CustomtoastComponent, {
            data: { "message": response.message, "token": 2 },
            ...this.configSuccess
          });
          console.error('No link found in the response');
        }
        this.modalRef.hide();
      }, (error) => {
        this.isLoading = false;
        this._snackBar.openFromComponent(CustomtoastComponent, {
          data: { "message": error.message, "token": 2 },
          ...this.configSuccess
        });
        console.error('Error downloading the file', error);
      });
    } else {
      this.isLoading = false;
      this.modalRef = this.modalService.show(this.cannotUploadPromo, {
        class: 'modal-dialog-centered'
      });
    }

  }

  downloadCSVFromLink(link: string, filename: string) {
    this.Filedownload.openSnackBar_2("Template File Downloaded Successfully ", 1);
    const a = document.createElement('a');
    a.setAttribute('href', link);
    a.setAttribute('download', filename);
    document.body.appendChild(a); // Append the anchor element to the document body
    a.click();
    document.body.removeChild(a); // Remove the anchor element from the document body
    this.isLoading = false;
  }

  updateMRP(row: any, mrp: any, type: any) {
    const newMRP = parseFloat(mrp);
    if (newMRP === 0) {
      this._snackBar.openFromComponent(CustomtoastComponent, {
        data: { "message": 'MRP cannot be zero', "token": 2 },
        ...this.configSuccess
      });
      return;
    }
    if (newMRP > 0) {
      let duplicateBasepacks;
      let highestTotalPromoDiscount;

      if (type === 'singles') {
        // Find duplicates with the same basepack
       // duplicateBasepacks = this.singlesResponseData.filter(item => item.basepack.trim() === row.basepack.trim());
       duplicateBasepacks = this.singlesResponseData.filter(item => item.basepack === row.basepack);
        // Get the highest discount irrespective of promo_apply_type
        highestTotalPromoDiscount = Math.max(0, ...duplicateBasepacks
          .map(item => parseFloat(item.total_promo_discount))
        );

      } else if (type === 'combo') {
        // Find duplicates with the same basepack and tag
        duplicateBasepacks = this.virtualResponseData.filter(item => item.basepack === row.basepack && item.tag === row.tag);
        //duplicateBasepacks = this.virtualResponseData.filter(item => (item.basepack.trim() === row.basepack.trim()) &&(item.tag!==null && item.tag.trim() === row.tag.trim()));
       // duplicateBasepacks = this.virtualResponseData.filter(item => (item.basepack.trim() === row.basepack.trim()) &&(item.tag ?item.tag.trim() === row.tag.trim() : row.tag === null));

        // Get the highest discount irrespective of promo_apply_type
        highestTotalPromoDiscount = Math.max(0, ...duplicateBasepacks
          .map(item => parseFloat(item.total_promo_discount))
        );
      }
      //console.log(row.promo_apply_type);row.promo_apply_type=='Abs'&&
      // Ensure that the new MRP is not less than the highest total_promo_discount
      if (newMRP < highestTotalPromoDiscount) {
        this._snackBar.openFromComponent(CustomtoastComponent, {
          data: { "message": `MRP cannot be less than the Total Promo ${highestTotalPromoDiscount}`, "token": 2 },
          ...this.configSuccess
        });
        return;
      }

      // If all conditions are met, update the MRP and set editing to false
      if (type === 'singles') {
        this.singlesResponseData.forEach(item => {
          if (item.basepack === row.basepack) {
            item.mrp = newMRP;
            item.isEditing = false;
          }
        });
        localStorage.setItem('singlesMRPValues', JSON.stringify(this.singlesResponseData));
      } else if (type === 'combo') {
        this.virtualResponseData.forEach(item => {
         // if (item.basepack.trim() === row.basepack.trim()) {
          if (item.basepack === row.basepack && item.tag === row.tag) {
            item.mrp = newMRP;
            item.isEditing = false;
          }
        });
        localStorage.setItem('virtualMRPValues', JSON.stringify(this.virtualResponseData));
      }

      if (newMRP) {
        this.trackupdatedMRPObject(row.basepack, row.tag, type);
      }
    }
  }


  trackupdatedMRPObject(basepack: string, tag, type) {
    if (type === 'singles') {
      const updatedBasePackItems = this.singlesResponseData.filter(item => item.basepack === basepack);
      this.updatedMRPObject = [...this.updatedMRPObject.filter(item => item.basepack !== basepack), ...updatedBasePackItems];
      this.checkIfAllMRPsUpdated(type);
    } else if (type === 'combo') {
      const updatedBasePackItems = this.virtualResponseData.filter(item => item.tag === tag);
      this.updatedMRPObject = [...this.updatedMRPObject.filter(item => item.tag !== tag), ...updatedBasePackItems];
      this.checkIfAllMRPsUpdated(type);
    }
  }

  checkIfAllMRPsUpdated(type: any) {
    if (type === 'singles') {
      const allUpdated = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
      this.checkSingleMRP = allUpdated;
      if (this.virtualResponseData.length > 0) {
        const VCallUpdated = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
        this.checkSingleMRP = VCallUpdated;
      }
      if (allUpdated) {
        this.triggerAPICall(type);
      }
    } else if (type === 'combo') {
      const allUpdated = this.virtualResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
      this.checkSingleMRP = allUpdated;
      if (this.singlesResponseData.length > 0)
        this.checkSingleMRP = this.singlesResponseData.every(item => item.mrp !== '' && item.mrp !== null && item.mrp !== undefined);
      else {
        this.checkSingleMRP = false;
      }
      if (allUpdated) {
        this.triggerAPICall(type);
      }
    }
  }

  triggerAPICall(type: any) {
    // Make your API call here with this.updatedMRPObject
    let promoType: string;
    switch (type) {
      case 'singles':
        promoType = 'S';
        break;
      case 'combo':
        promoType = 'V';
        break;
      case 'cart':
        promoType = 'C';
        break;
      case 'others':
        promoType = 'O';
        break;
      default:
        console.error('Invalid promo type');
        return;
    }
    let headers = {
      email_Id: localStorage.getItem('email'),
      quarter: this.monthQuaterData.quarter,
      month: this.monthQuaterData.month,
      promoType: promoType,
    }

    let payload =
      this.updatedMRPObject.map(item => ({
        "basepack": item.basepack,
        "mrp": item.mrp
      }))
    this.isLoading = true;

    this.api_service.updatePromoPRP(payload, headers).subscribe((response: any) => {
      if (response.messageCode == "200") {
        if (promoType == 'S') {
          localStorage.removeItem('singlesMRPValues');
        } else if (promoType == 'V') {
          localStorage.removeItem('virtualMRPValues');
        }
        this._snackBar.openFromComponent(CustomtoastComponent, {
          data: { "message": response.message, "token": 1 },
          ...this.configSuccess
        });
        this.actionType = 'SP';
        promoType = promoType?promoType:this.tabType;
        this.getPromoData(this.monthQuaterData, promoType, 'SP')
        return;
      }
      if (response.messageCode == "201") {

      }
      if (response.messageCode == "202") {
        ;
        return;
      }
    });
  }

  promoUpload_csv_File() {
    this.modalRef.hide();
    this.uploadFile();
  }

  uploadFile() {
    const year = this.today.getFullYear();
    const payload = {
      username: localStorage.getItem('username'),
      email: localStorage.getItem('email'),
      file: this.base64String,
      quarter: this.uploadableQuarter[0],
      month: this.monthQuaterData.month,
      year: year.toString(),
      file_type: ['singles', 'virtual_combos', 'cart_rules', 'coe'][this.selectedIndex],
      request_type: ['singles', 'virtual_combos', 'cart_rules', 'coe'][this.selectedIndex],
    };
    this.isLoading = true;
    this.api_service.promo_File_Upload(payload).subscribe((response: any) => {
      this.isLoading = false;
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        if (payload.file_type === 'singles') {
          this.actionType = 'SP';
          this.getPromoData(this.monthQuaterData, 'singles', 'SP');
          this._snackBar.openFromComponent(CustomtoastComponent, {
            data: { "message": 'Promos for singles added successfully', "token": 1 },
            ...this.configSuccess
          });
        } else if (payload.file_type === 'virtual_combos') {
          this.actionType = 'SP';
          this.getPromoData(this.monthQuaterData, 'combo', 'SP');
          this._snackBar.openFromComponent(CustomtoastComponent, {
            data: { "message": 'Promos for virtual combos added successfully', "token": 1 },
            ...this.configSuccess
          });
        } else if (payload.file_type === 'cart_rules') {
          this.actionType = 'SP';
          this.getPromoData(this.monthQuaterData, 'cart', 'SP');
          this._snackBar.openFromComponent(CustomtoastComponent, {
            data: { "message": 'Promos for cart rules added successfully', "token": 1 },
            ...this.configSuccess
          });
        }
        else if (payload.file_type === 'others' || payload.file_type === 'coe') {
          this.actionType = 'SP';
          this.getPromoData(this.monthQuaterData, 'others', 'SP');
          this._snackBar.openFromComponent(CustomtoastComponent, {
            data: { "message": 'Promos for others added successfully', "token": 1 },
            ...this.configSuccess
          });
        }
        // this._snackBar.openFromComponent(CustomtoastComponent, {
        //   data: { "message": response.message, "token": 1 },
        //   ...this.configSuccess
        // });
        return;
      }
      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(() => this.openErrorModal(), 500);
        return;
      }
      if (response.message_code == "202") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.errorMessage = response.message;
        setTimeout(() => this.open202ErrorModal(), 500);
        return;
      }
    });
  }

  truncateText(text: string | null | undefined, maxLength: number): string {
    if (!text) {
      return ''; // Return an empty string for null, undefined, or empty values
    }

    if (text.length > maxLength) {
      return text.slice(0, maxLength) + '...';
    }

    return text;
  }

  hasInvalidMRP(type): any {
    if (type === 'singles') {
      return this.singlesResponseData.some(item => item.mrp == null || item.mrp === '');
    } else if (type === 'combo') {
      return this.virtualResponseData.some(item => item.mrp == null || item.mrp === '');
    }
  }

  editMRP(element) {
    element.isEditing = true;
  }

  removeUnderscores(text: string): string {
    let newtext = text ? text.replace(/_/g, ' ') : '';
    let returnstr = newtext.length > 15 ? newtext.substring(0, 15) + '...' : newtext;
   //console.log('rrrrrr::'+text+"::"+newtext);
  return returnstr;
  }

  async triggerSignOFF() {
    const moduleSpecific = this.moduleSpecific;
    const tabNames = ['singles', 'combo', 'cart', 'others'];
    // Wait for all response data to be checked before proceeding
    // for (const tabName of tabNames) {
    //   await this.checkResponseData(tabName);
    // }
    // Define the promoTypeMap
    const promoTypeMap = {
      S: 'S',
      V: 'V',
      C: 'C',
      O: 'O'
    };
    const checkForResponse = {
      S: this.singlesResponseData,
      V: this.virtualResponseData,
      C: this.cartResponseData,
      O: this.othersResponseData,
    }
    // Generate the promoType by concatenating all promo types with permission 2
    const promoType = Object.keys(moduleSpecific)
      .filter(key => moduleSpecific[key] === 2 && promoTypeMap[key] && checkForResponse[key] && checkForResponse[key].length > 0)
      .map(key => promoTypeMap[key])
      .join(',');

    const reqType = 'S';

    let data = this.monthQuaterData;
    const year = this.getYear(this.monthQuaterData);
    let payload = {
      emailid: localStorage.getItem('email'),
      quarter: data.quarter,
      month: data.month,
      promoType: promoType,
      reqType: reqType,
      reqModule: 'PU',
      userId: localStorage.getItem('userid'),
      year: year.toString(),
      pagename: 'PU'  // Added this to show which page user is active
    };
    this.isLoading = true;
    this.api_service.getPromoUploadedData(payload).subscribe(
      (response: any) => {
        this.isLoading = true;
        if (response.messageCode == "200") {
          this.isLoading = true;
          if (response.message=='Promo Signed off Failed due to budget breach'){
            this.overBudgetData = JSON.parse(response.data.breach_budget_result);           
            this.modalRef = this.modalService.show(this.BudgetBreachDetails, {
              class: 'modal-dialog-centered'
            });
            

          }
          else{
            this.modalRef = this.modalService.show(this.postSignOffsuccessfulTemplate, {
              class: 'modal-dialog-centered'
            });
          }         
          this.isLoading = false;
        } else if (response.messageCode === '201') {
          // Handle messageCode 201
          this.isLoading = true;
          this.errorMessage = response.message;
          this.modalRef = this.modalService.show(this.handel202ErrorTemplate, {
            class: 'modal-dialog-centered'
          });
          this.isLoading = false;
        } else if (response.messageCode === '202') {
          // Handle messageCode 201
          this.isLoading = false;
          this.errorMessage = response.message;
          this.modalRef = this.modalService.show(this.handel202ErrorTemplate, {
            class: 'modal-dialog-centered'
          });
        }
      },
      (error) => {
        // Handle error
        console.error('Request failed:', error);
        this.isLoading = false;
      }
    );
  }

  async checkResponseData(tabName: string) {
    if (tabName === 'singles') {
      await this.getUserPermissionForPromoModule(this.tabType);
    } else if (tabName === 'combo') {
      await this.getUserPermissionForPromoModule(this.tabType);
    } else if (tabName === 'cart') {
      await this.getUserPermissionForPromoModule(this.tabType);
    } else if (tabName === 'others') {
      await this.getUserPermissionForPromoModule(this.tabType);
    }
  }

  ngOnDestroy(): void {
    localStorage.removeItem('singlesMRPValues');
    localStorage.removeItem('virtualMRPValues');
    this.sharedService.passSelectedMethod(null);
    this.sharedService.triggerMethod(null);
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
  isTextTruncated(text: string, columnWidth: number): boolean {
    if (!text) {
      return false;
    }
    const characterWidth = 7; // Approximate average character width in pixels
    return text.length * characterWidth > columnWidth;
  }

  getDisplayText(text: string, columnWidth: number): string {
    if (!text) {
      return '';
    }
    const characterWidth = 7; // Approximate average character width in pixels
    const maxLength = Math.floor(columnWidth / characterWidth);
    return text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
  }
  getFilteredOptions(type: any, key: string): string[] {
    const dataSources: any = {
      singles: this.singlesDataSource,
      combo: this.virtualComboDataSource,
      cart: this.cartDataSource,
      others: this.othersDataSource,
    };

    const dataSource = dataSources[type];
    if(dataSource.data){
      let options = this.getUniqueValues(key, dataSource.data); // Update to use filtered data
      options = ['All', ...options];
      const searchTerm = this.searchTerms[key] || '';
      if (!searchTerm) {
        return options;
      }
      return options.filter(option =>
        option.toString().toLowerCase().includes(searchTerm.toString().toLowerCase())
      );
        }
  }
  getUniqueValues(columnKey: string, dataSource?: any): any[] {
    const uniqueValues = [...new Set(dataSource.map(item => item[columnKey])
      .filter(value => value !== null && value !== undefined && value !== ''))];
    return uniqueValues;
  }
  onInputChange(value: string, key: string): void {
    this.searchTerms[key] = value;
  }
  applyFilter(type: any, filterValues: any[]): any[] {
    const dataSources: any = {
      singles: this.singlesDataSource,
      combo: this.virtualComboDataSource,
      cart: this.cartDataSource,
      others: this.othersDataSource,
    };

    const dataSource = dataSources[type];
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = '';
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
      }
    }
    let filteredList: any[] = [];
    this.isFilterActive[type] = filterValues.length > 0 && filterValues.some(colEntry => 
      colEntry.values.length > 0 && 
      !(
        colEntry.values.length === 1 && colEntry.values.includes('All')
      ) && 
      colEntry.values.some(value => 
        typeof value === 'string' ? value.trim() !== '' : value !== undefined && value !== null
      )
    ); 
    if (!this.isFilterActive[type]) {
      this.selectedValue = [];
      dataSource.filter = '';
      this.filteredData = dataSource.data;
      this.finalFilterList = [];
      this.showMatMenu = true;
      this.cdr.detectChanges();
      return dataSource.data;
    }
    if (dataSource) {
      this.finalFilterList = this.selectedValue
      if (Object.keys(filterValues).length > 0) {
        dataSource.filterPredicate = (data: any, filter: string) => {
          return filterValues.every(colEntry => {
            const column = colEntry.column;
            const filterValuesForColumn = colEntry.values;
            if (filterValuesForColumn.includes('All')) {
              return true;
            }
            if (filterValuesForColumn && filterValuesForColumn.length > 0) {
              return filterValuesForColumn.some(filterValue => {
                const dataValue = data[column];
                if (typeof filterValue === 'string') {
                  return dataValue?.toString().toLowerCase() === filterValue.toLowerCase();
                } else {
                  return dataValue?.toString() === filterValue.toString();
                }
              });
            }
            return true;
          });
        };
        // Apply the filter
        dataSource.filter = 'apply_filter';
        filteredList = dataSource.filteredData;
        this.filteredData = filteredList;
        this.updateFilteredOptions(type, this.filteredData);
      } else {
        this.selectedValue = [];
        dataSource.filter = '';
        this.filteredData = dataSource.data;
      }
    }
    return filteredList;
  }
  updateFilteredOptions(type: any, filteredData): void {
    const columntype: any = {
      singles: this.singlesDisplayedColumns,
      combo: this.cartDisplayedColumns,
      cart: this.cartDisplayedColumns,
      others: this.othersDisplayName,
    };
    const column = columntype[type];
    column.forEach(value => {
      this.getUniqueValues(value, filteredData);
    });
  }
  toggleSelection(option: string, column: string,type:any): void {
    const ALL_OPTION = 'All';
    this.selectedValue = this.selectedValue || [];

    let selectedColumnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!selectedColumnEntry) {
      selectedColumnEntry = { column, values: [] };
      this.selectedValue.push(selectedColumnEntry);
    }

    if (option === ALL_OPTION) {
      selectedColumnEntry.values = [ALL_OPTION];
      this.applyFilter(type,this.selectedValue); 
    } else {
      const optionIndex = selectedColumnEntry.values.indexOf(option);

      if (optionIndex === -1) {
        selectedColumnEntry.values.push(option);
        const allIndex = selectedColumnEntry.values.indexOf(ALL_OPTION);
        if (allIndex !== -1) {
          selectedColumnEntry.values.splice(allIndex, 1);
        }
      } else {
        selectedColumnEntry.values.splice(optionIndex, 1);
      }
      if (selectedColumnEntry.values.length === 0) {
        this.selectedValue = this.selectedValue.filter(entry => entry.column !== column);
        this.applyFilter(type,this.selectedValue); 
      }
    }
    this.showMatMenu = true;
    this.selectedValue = this.selectedValue.map(entry => entry.column === column ? selectedColumnEntry : entry);
    this.isApplyButtonEnabled(column);
  }
  isSelected(option: string, column: string): boolean {
    const selectedColumnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!selectedColumnEntry) {
      return option === 'All'; 
    }
    return selectedColumnEntry.values.includes(option);
  }
  selectAllOptions(type: any, column: string): void {
    this.selectedValue = this.selectedValue || [];
    let columnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!columnEntry) {
      columnEntry = { column: column, values: [] };
      this.selectedValue.push(columnEntry);
    }
    if (this.isAllSelected(type, column)) {
      columnEntry.values = [];
    } else {
      const allOptions = this.getFilteredOptions(type, column);
      columnEntry.values = allOptions;
    }
    this.selectedValue = this.selectedValue.map(entry => entry.column === column ? columnEntry : entry);
  }
  isAllSelected(type: any, column: string): boolean {
    const filteredOptions = this.getFilteredOptions(type, column);
    const columnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!columnEntry || !columnEntry.values) {
      this.showMatMenu = false ;
      return false;
    }
    return columnEntry.values.length === filteredOptions.length;
  }
  applySelectedOptions(key: string, menuTrigger: MatMenuTrigger, type: any): void {
    this.applyFilter(type, this.selectedValue)
    menuTrigger.closeMenu();
  }
   getFilterCount(column: string): number {
    if (this.finalFilterList && this.finalFilterList.length > 0) {
      const columnEntry = this.finalFilterList.find(entry => entry.column === column);
      if (columnEntry && columnEntry.values.includes('All')) {
        return 0;
      }
      return columnEntry ? columnEntry.values.length : 0;
    } else {
      return 0;
    }
  }
  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.handleOutsideClick();
    }
  }
  handleOutsideClick() {
    if (this.finalFilterList && this.finalFilterList.length > 0) {
      this.selectedValue = [...this.finalFilterList];
    } else {
      this.selectedValue = [];
      for (let key in this.searchTerms) {
        if (this.searchTerms.hasOwnProperty(key)) {
          this.searchTerms[key] = '';
        }
      }
    }
  }

  onMenuClose() {
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = '';
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
      }
    }
    this.showMatMenu = false;
  }
  isApplyButtonEnabled(column: string): boolean {
    const columnData = this.selectedValue.find(item => item.column === column);
    if (columnData?.values?.length > 0) {
      return true
    } else {
      return false
    }
  }
  trackByColumn(index: number, column: any): string {
    return column.key;
  }
  onMenuOpen(): void {
    this.showMatMenu = true;
}
onResizeToggle(event:any,column: string): void {
  // If the column is expanded, restore the original width
  if (this.originalWidths[column]) {
    this.columnWidths[column] = this.originalWidths[column];
    delete this.originalWidths[column]; // Remove saved original width
  } else {
    // If the column is not expanded, save the original width and expand
    this.originalWidths[column] = this.columnWidths[column];
    this.columnWidths[column] = this.expandedWidths[column] || this.columnWidths[column];
  }
}
navToPromoQty(){
  this.sharedService.passSelectedMethod(this.monthQuaterData);
  this.router.navigate(['/promoqtygrid']);
}


}

