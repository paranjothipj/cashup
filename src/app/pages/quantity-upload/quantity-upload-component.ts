import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialog, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTable, MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabsModule, MatTabChangeEvent } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { QtyPopupComponent } from './qty-popup/qty-popup.component';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { CustomtoastComponent } from 'src/app/services/customtoast/customtoast.component';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule, NgIf } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { environment } from 'src/environments/environment';
import { MatOptionSelectionChange } from '@angular/material/core';
import { ENTER, COMMA } from '@angular/cdk/keycodes';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { ScrollingModule,CdkVirtualScrollViewport } from '@angular/cdk/scrolling';


@Component({
  selector: 'app-promoqty-upload-edit',
  templateUrl: './quantity-upload-component.html',
  styleUrls: ['./quantity-upload-component.css'],
  standalone: true,
  imports: [
    MatAutocompleteModule,
    MatTableModule,
    MatTabsModule,
    MatFormFieldModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatTooltipModule,
    MatExpansionModule,
    FormsModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatSelectModule,
    CommonModule,
    NgIf,
    MatCheckboxModule,
    MatMenuModule,
    ScrollingModule,
    CdkVirtualScrollViewport
  ],
})

export class QuantityUploadComponent implements OnInit, AfterViewInit {
  errorMessage: any;
  pageTitle: string = '';
  pageTitleData: string[] = ['Home', 'Dashboard', 'Customer', 'Product', ''];
  isUploadFile: boolean;
  isFileSelected: boolean;
  bhpfileselected: boolean = false;
  base64String: any;
  budgetSignOff: boolean = false;
  displayedColumns: string[] = ['month', 'quarter', 'basePack', 'basePackDescription', 'businessGroup', 'smallC', 'salesCategory', 'cspSegment', 'mrp',];
  breadCrumbItems: Array<{}>;
  isLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  Apidata: any;
  Apidata1: any;
  receivedData: any;
  flag: boolean = true;
  currentScrollTop = 0;
  totalItems = 0;
  @ViewChild('template') openUploadTemplate: TemplateRef<any>;
  @ViewChild('handelError') handelErrorTemplate: TemplateRef<any>;
  @ViewChild('tableContainer') tableContainer: ElementRef;
  @ViewChild('uploadedsuccessful_ForReraise') uploadedsuccessful_ForReraiseTemplate: TemplateRef<any>;
  @ViewChild('tabGroup') tabGroup;
  @ViewChild('table', { read: ElementRef }) table: ElementRef;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('handel202Error') handel202ErrorTemplate: TemplateRef<any>;
  @ViewChild('signOffsuccessful') signOffsuccessfulTemplate: TemplateRef<any>;
  @ViewChild('deletePromo') deletePromoTemplate: TemplateRef<any>;
  @ViewChild('DownloadHandler') DownloadHandlerTemplate: TemplateRef<any>;
  @ViewChild('cannotUploadPromo') cannotUploadPromo: TemplateRef<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  // @ViewChild('PromoQtypaginator') paginator: MatPaginator;
  subscription: any;
  selectedMonth: any;
  selectedQuater: any;
  panelOpenState = false;
  defaultTab: any = 1;
  Showfilter_dataApproved = false;
  ApiDetails: any;
  modalRef: BsModalRef;
  selectedTab: string = 'Sign off';
  displayedColumnsA: string[] = ['account', 'smallC', 'plannedTTS', 'workingTTS', 'remark'];
  startX: number;
  startWidth: number;
  currentColumn: string;
  monthQuaterData: any;
  showUploadButton: boolean = false;
  defaultMessage_whenUpload: any;
  QuarterMonth: any;
  quarters: string[];
  uploadableEnable: any;
  uploadableQuarter: string[];
  uploadableMonths: any = [];
  CanCreate: any;
  isDownloadTemp: boolean;
  today = new Date();
  jsonResult: any;
  isReading: boolean = false;
  configSuccess: MatSnackBarConfig = {
    panelClass: 'style-success',
    duration: 1000 * 3,
    horizontalPosition: 'right',
    verticalPosition: 'top',
  };
  isQtySignedOff: any;
  isSignedOff: any;

  errorFilelink: any;
  promofileselected: boolean = false;

  displayedData: any;
  currentPage = 0;
  pageSize = 25;
  totalDataLength = 0;
  DownloadSelectedFileType = 'Regular'
  totalCount: any;
  errorCount: any;
  canCreateQuantity: any
  canShowQuantity: any
  private permissionMappings = [
    { key: 'Q', createKey: 'canCreateQuantity', showKey: 'canShowQuantity', createType: 'SP', viewType: 'V' }
  ];

  quantityResponseData: any = [];
  quantityFixedColumns: any;
  quantityScrollableColumns: any;
  quantityFixedColumnsKeys: any;
  quantityScrollableColumnsKeys: any;
  quantityDataSource = new MatTableDataSource<any>();
  quantityPaginator: any;
  columnWidths: { [key: string]: number } = {
    promo_type: 150,
    ref_code: 120,
    customer_code: 150,
    account: 120,
    basepack: 150,
    basepack_desc: 150,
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
    ld_promo_discount: 150,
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
    remarks: 200
  };
  expandedWidths: { [key: string]: number } = {
    promo_type: 150,
    ref_code: 200,
    customer_code: 150,
    account: 120,
    basepack: 150,
    basepack_desc: 400,
    business_unit: 150,
    small_c: 120,
    brand_desc: 250,
    brand_code: 120,
    csp_bu_segment: 150,
    min_price_band: 120,
    tag: 150,
    dates: 120,
    duration: 150,
    promo_apply_type: 150,
    event_type: 120,
    promo_discount: 150,
    ld_promo_discount: 150,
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
    remarks: 200
  };
  originalWidths: { [key: string]: number } = {};

  quantityDisplayName: any;
  CanView: any;
  show_Signoff: any;
  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;
  selectedValues: { [key: string]: string[] } = {};
  myControl = new FormControl();
  separatorKeysCodes: number[] = [ENTER, COMMA];
  isFirstTimeCall: boolean = true;
  isUploadEnabled: boolean = false;

  selectedValue: any = []
  filteredData: any[];
  isFilterActive: boolean = false;
  finalFilterList: any = [];
  filterText: string = '';
  searchTerms: { [key: string]: string } = {};
  selectedColumnKey: string | null = null;
  showMatMenu = false;
  isPromoupload =0;
  actionType: string ='';
  constructor(private _snackBar: MatSnackBar, private file_download : FileDownloadService, public dialog: MatDialog, private modalService: BsModalService, private api_service: ApiService, public tbdata: CommondataService, private sharedService: ShareMethodService, 
    private commonData_Service: CommondataService,
    public Filedownload: FileDownloadService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private elementRef: ElementRef,
  ) {

  }

  ngOnInit() {

    this.subscription = this.sharedService.triggerMethod$.subscribe((data:any) => {
      console.log('555555555555555',data);
      if (data){      
      data.pagetitle= 'QTYUPLOAD';
      data.pageindex = 0;
      data.pageSize = 25;
      data.reqModule = 'QU';
      data.isMidMonth = false;
      data.emailId = localStorage.getItem('email');;
      this.monthQuaterData = data;  
      this.api_service.getPromoSignedOffStatus(data).subscribe((stadata:any)=>{
       if (stadata.data.isPromoQtySignedOff==1){
        this.actionType = stadata.data.reqTypeTocall;
        this.isQtySignedOff = 1;
        this.isPromoupload= stadata.data.isPromoQtyUploaded;
         }else{
        this.actionType = stadata.data.reqTypeTocall;
        this.isQtySignedOff = 1;
        this.isPromoupload= stadata.data.isPromoQtyUploaded;       
       }
       this.getUserPermissionForPromoModule();
       this.setQuarterMonth('quantity upload');
       this.applyFilter([]);
       console.log('ttttttttttttt',this.monthQuaterData);
       if (this.monthQuaterData&&(this.monthQuaterData.pagetitle =='QTYUPLOAD'||this.monthQuaterData.pagetitle =='Quantity Upload')){
         this.getConsolidatedPromoData(data, this.actionType,'ALL');
         this.isUploadEnabled = data.enableUpload;
 
       }
      })   
      }
    });
  }
getServerData(event?: PageEvent) {
    this.flag = true;
    this.getConsolidatedPromoData({ pagetitle: 'QTYUPLOAD', quarter: this.monthQuaterData.quarter, month: this.monthQuaterData.month, pageindex: event.pageIndex + 1, pageSize: event.pageSize },'V','ALL');

  }
  ngAfterViewInit() {
    this.quantityDataSource.paginator = this.paginator;
    if (this.paginator)
      this.paginator.length = this.quantityDataSource.data.length;
  }
  getConsolidatedPromoData(data: any, type: string, action: string) {
    const reqTypeMap = {
      SP: 'SP',
      S: 'S',
      V: 'V'
    };
    let reqType = reqTypeMap[type];
    let promoType = action;
    const year = this.getYear(this.monthQuaterData);
    // if ((this.isQtySignedOff == 0) && reqType == 'V' && !this.isFirstTimeCall) {
    //   reqType = 'SP';
    // }
    // if ((this.isQtySignedOff == 0) && reqType == 'V' && this.isPromoupload==1) {
    //   reqType = 'SP'; //need to check if showing iissue
    // }
    let payload = {
      email_Id: localStorage.getItem('email'),
      quarter: data.quarter,
      month: data.month,
      promoType: promoType,
      reqType: reqType,
      reqModule: 'QU',
      year: year.toString(),
      pagename: 'QU',
      pageindex: data.pageindex,
      pageSize: data.pageSize,
      pagetitle: data.pagetitle
       // Added this to show which page user is active
    }
    this.isLoading = true;
    this.api_service.getPromoUploadedData_paginator(payload).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (response.messageCode == "200") {
          this.showMatMenu = true;
          this.isFirstTimeCall = false;//response.data.
          if (response.data&&response.data!=null&&response.data.details &&response.data.details.length>0&& response.data.column_key && response.data.column_names) {
          // this.show_Signoff = Object.values(response.data.details).every((value:any) => value.quantity > 0);
           this.show_Signoff = Object.values(response.data.details).every((value: any) =>
  value.promo_type === 'cart_rules' || value.quantity > 0
); 
           this.totalItems = response.data.total;
            this.setupTableData(response.data);
          }else{        
            this.quantityDataSource = new MatTableDataSource<any>();
            this.quantityResponseData = [];
          }
        } else if (response.messageCode === '201') {
          this.quantityDataSource = new MatTableDataSource<any>();
          this.quantityDataSource.paginator = this.paginator;
        }
      },
      (error) => {
        // Handle error
        this.quantityDataSource = new MatTableDataSource<any>();
        this.quantityDataSource.paginator = this.paginator;
        console.log('Request failed:', error);
      }
    );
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
    if((this.uploadableQuarter&&this.monthQuaterData)&&(this.monthQuaterData.quarter  ==  this.uploadableQuarter[0] )&& (this.monthQuaterData.month == this.uploadableMonths?.[0] || this.uploadableMonths?.[0] == null || this.uploadableMonths?.[0] == undefined)){
      this.showUploadButton = true;
      this.cdr.detectChanges();
    } else {
      this.showUploadButton = false;
      this.cdr.detectChanges();
    }
  }
  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('109', 'cancreate');
    this.isDownloadTemp = this.CanCreate == 1;
    this.isUploadFile = this.CanCreate == 1;
  }

  async getUserPermissionForPromoModule() {
    this.CanCreate = this.api_service.getUserPemission('109', 'cancreate');
    this.CanView = this.api_service.getUserPemission('109', 'canview');
    this.isDownloadTemp = this.CanCreate == 1;
    this.isUploadFile = this.CanCreate == 1;
  }
  checkCreatePermission(permissionLevel: number): boolean {
    // Returns true if the user can upload and sign off
    return permissionLevel === 2;
  }

  checkViewPermission(permissionLevel: number): boolean {
    // Returns true if the user can see the tab or has upload permissions
    return permissionLevel === 1 || permissionLevel === 2;
  }
  async getPromoData(data: any, type: string, action: string) {
    console.log('ssssssssssssss',action);
    const reqTypeMap = {
      SP: 'SP',
      S: 'S',
      V: 'V'
    };
    const reqType = reqTypeMap[action];
    const year = this.getYear(this.monthQuaterData);
    let payload = {
      emailid: localStorage.getItem('email'),
      quarter: data.quarter,
      month: data.month,
      promoType: 'ALL',
      reqType: reqType,
      userId: localStorage.getItem('userid'),
      reqModule: 'QU',
      year: year.toString(),
      pagename: 'QU',   // Added this to show which page user is active
      pageindex: data.pageindex,
      pageSize: data.pageSize,
      pagetitle: data.pagetitle
    }
    this.isLoading = true;
    this.api_service.getPromoUploadedData_paginator(payload).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (response.messageCode == "200") {
          if (type === 'quantity' && action != 'S') {
            // Handle quantity data
            if (response.data && response.data.details!=null&& response.data.column_key && response.data.column_names) {
            // this.show_Signoff = Object.values(response.data.details).every((value:any) => value.quantity >0);
             this.show_Signoff = Object.values(response.data.details).every((value: any) =>
  value.promo_type === 'cart_rules' || value.quantity > 0
); 
            this.totalItems = response.data.total;
             this.setupTableData(response.data);
            } else {
              this.quantityDataSource = new MatTableDataSource<any>();
              this.quantityDataSource.data = [];
              this.quantityResponseData = [];
            }
          }
          if (action == 'S') {//While click sign off btn clicked
            this.sharedService.passSelectedMethod(this.monthQuaterData);
            this.Filedownload.openSnackBar_2("Quantities added successfully ", 1);
            this.router.navigate(['/promoqtygrid']);
          }
        } else if (response.messageCode === '201') {
          if (type === 'quantity') {
            // Handle singles data
            this.quantityResponseData = []
            this.isLoading = false;
          }
        }
      },

      (error) => {
        // Handle error
        console.log('Request failed:', error);
        this.isLoading = false;
      }
    );
  }
  getYear(monthQuaterData: any) {
    let fullYear;
    if (monthQuaterData) {
      let key = monthQuaterData.quarter;
      if (typeof monthQuaterData.quarter == 'object')
        key = monthQuaterData.quarter.quarter;
      const d = new Date();
      if (key) {
        const year = key.substring(0, 2); // Extracting "24" from "24-DQ"
        fullYear = `20${year}`; // Assuming "24" refers to the year 2024
      } else {
        fullYear = d.getFullYear();
      }
    }
    else {
      const d = new Date();
      let year = d.getFullYear();
      fullYear = year;
    }
    return fullYear;
  }
  updateDisplayedData(type: string) {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    // Define a mapping for different types to their respective data and data sources
    const dataMapping = {
      'quantity': [this.quantityResponseData, this.quantityDataSource],
    };

    // Use a single line to update displayedData and data source based on type
    const [responseData, dataSource] = dataMapping[type] || [[], { data: [] }];
    //  this.displayedData = responseData.slice(startIndex, endIndex);
    dataSource.data = responseData;
  }

  setupTableData(data: any) {
    if (!data || !data.details || !data.column_key || !data.column_names) {
      return;
    }
    try {
      let columnKeys = JSON.parse(data.column_key);
      let columnNames = JSON.parse(data.column_names);
      let fixedColumnKeys = [
        'promo_type', 'account', 'basepack', 'basepack_desc',
        'mrp'
      ];

      let displayedColumns = columnKeys.map((key: string) => ({
        key: key,
        displayName: columnNames[key] || key,
        isFixed: fixedColumnKeys.includes(key)
      }));
      const columnsToRemove = ['additional_promo_discount', 'ref_code'];
      this.quantityDisplayName = displayedColumns
      this.isQtySignedOff = data.isQtySignedOff;  
      this.isSignedOff = data.isSignedOff; 
      this.quantityFixedColumns = displayedColumns.filter(col => col.isFixed);
      this.quantityScrollableColumns = displayedColumns.filter(col => !col.isFixed && !columnsToRemove.includes(col.key));
      this.quantityFixedColumnsKeys = this.quantityFixedColumns.map(col => col.key);
      this.quantityScrollableColumnsKeys = this.quantityScrollableColumns.map(col => col.key);
      if (data.details) {
        this.quantityResponseData = (data.details);
        this.quantityDataSource = new MatTableDataSource<any>(data.details);
        this.paginator.length = this.quantityDataSource.data.length;
        this.paginator.length = this.totalItems;
        this.totalDataLength = data.details.length;
      } else {
        this.quantityDataSource = new MatTableDataSource<any>();
        this.quantityDataSource.data = [];
      }
      // this.updateDisplayedData('quantity');
      if (this.quantityDataSource) {
        this.quantityDataSource.sort = this.sort;
      }
      this.cdr.detectChanges();
    } catch (error) {
      console.log("Error", error.message);
    }
  }

  changePage(event: any, type) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updateDisplayedData(type);
  }

  deleteAction(type: any) {
    this.getPromoData(this.monthQuaterData, type, 'D')
  }

  close() {
    this.modalRef.hide();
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
    if (this.monthQuaterData.quarter === this.uploadableQuarter[0] && (this.monthQuaterData.month == this.uploadableMonths[0])) {

      this.modalRef = this.modalService.show(this.openUploadTemplate, {
        class: 'modal-dialog-centered'
      });
    } else {
      this.isLoading = false;
      this.modalRef = this.modalService.show(this.cannotUploadPromo, {
        class: 'modal-dialog-centered'
      });
    }

  }

  rejectedRequest_Raise() {
    this.modalRef.hide();
    this.modalRef = this.modalService.show(this.uploadedsuccessful_ForReraiseTemplate, {
      class: 'modal-dialog-centered'
    });
  }
  openErrorModal() {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.handelErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }
  open202ErrorModal() {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.handel202ErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }

  errorPopup() {
    this.modalRef = this.modalService.show(this.handelErrorTemplate, {
      class: 'modal-dialog-centered'
    });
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
    this.modalRef = this.modalService.show(this.signOffsuccessfulTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }
  movetoPromoqtyGrid(type) {
    this.getPromoData(this.monthQuaterData, type, 'S');// need to confirm y this function was called?   
    //this.sharedService.passSelectedMethod(this.monthQuaterData);//need to check how the data was passed to qty grid page
    //this.router.navigate(['/promoqtygrid']);
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  exportToCsv(type) {
    this.isLoading = true;
    this.api_service.report_File_downLoad({
      "month": this.monthQuaterData.month,
      "quarter": this.monthQuaterData.quarter,
      "email": localStorage.getItem('email'),
      'request_type': 'Promo_Grid'
    }).subscribe((res: any) => {
      if (res.message_code == "200" || res.message == "File uploaded successfully") {
        let respone = res;
        var link = document.createElement("a");
        link.setAttribute('download', 'dpReports');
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
    // if (this.quantityDataSource) {
    //   const dataSources = {
    //     quantity: this.quantityDataSource,
    //   };
    //   const dataSource = dataSources[type];
    //   if (dataSource && dataSource.filteredData) {
    //     const csvData = this.convertToCSV(type, dataSource.filteredData);
    //     this.downloadCSV(csvData, 'PromoQuantity_Report.csv');

    //   } else {
    //     console.log("Data source is empty or undefined.");
    //   }
    // } else {
    //   this.isLoading = false;
    //   this.modalRef = this.modalService.show(this.cannotUploadPromo, {
    //     class: 'modal-dialog-centered'
    //   });
    // }
  }


  convertToCSV(type: string, data: any[]): string {
    let columns: string[] = [];
    let displayNames: { [key: string]: string } = {};

    switch (type) {
      case 'quantity':
        columns = [...this.quantityFixedColumnsKeys, ...this.quantityScrollableColumnsKeys];
        displayNames = this.quantityDisplayName // Assuming this is your mapping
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
    this.isLoading = false;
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

  onPageChange(event: any) {
    // Store the current scroll position
    this.currentScrollTop = this.tableContainer.nativeElement.scrollTop;
    // Delay setting the scroll position to allow the table to update
    setTimeout(() => {
      this.tableContainer.nativeElement.scrollTop = this.currentScrollTop;
    }, 0);
  }
  promoDeleteTemplatePopup() {
    this.modalRef = this.modalService.show(this.deletePromoTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }
  DownloadTemplate() {
    if (this.monthQuaterData.quarter === this.uploadableQuarter[0] && (this.monthQuaterData.month == this.uploadableMonths[0])) {
      let email_id = localStorage.getItem("email");
      const baseURL = environment.pyApiurl + `api/ss/promo_quantity_template`;

      const payload = {
        email: email_id,
        quarter: this.monthQuaterData.quarter,
        month: this.monthQuaterData.month
      };
      // Make the POST request
      this.http.post(baseURL, payload).subscribe((response: any) => {
        if (response.link) {
          const link = atob(response.link); // Decode the base64 link
          const fileName = 'Promo_Quantity_template_download.csv'; // Set the file name with .csv extension
          this.downloadCSVFromLink(link, fileName);
        } else {
          console.log('No link found in the response');
        }
        this.modalRef.hide();
      }, (error) => {
        console.log('Error downloading the file', error);
      });
    } else {
      this.isLoading = false;
      this.modalRef = this.modalService.show(this.cannotUploadPromo, {
        class: 'modal-dialog-centered'
      });
    }
  }

  downloadCSVFromLink(link: string, filename: string) {
    const a = document.createElement('a');
    a.setAttribute('href', link);
    a.setAttribute('download', filename);
    document.body.appendChild(a); // Append the anchor element to the document body
    a.click();
    document.body.removeChild(a); // Remove the anchor element from the document body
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

    };
    this.isLoading = true;
    // this.openDialog();
    this.api_service.promoQuantityFileUpload(payload).subscribe((response: any) => {
      this.isLoading = false;
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        this.quantityDataSource = new MatTableDataSource<any>();
        this.quantityDataSource.data = [];
        this.quantityResponseData = [];
        this.totalItems =0;
        this.getPromoData(this.monthQuaterData, 'quantity', 'SP')
        this._snackBar.openFromComponent(CustomtoastComponent, {
          data: { "message": 'Quantity file uploaded successfully', "token": 1 },
          ...this.configSuccess
        });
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
  hasInvalidRemarks() {
    return true;
  }

  hasValidQuantity(): boolean {
    return this.quantityResponseData.every(item => item.quantity > 0);
  }

  openDialog() {
    const dialogRef = this.dialog.open(QtyPopupComponent, {
      width: '600px',
      height: '400px',
      position: { right: '2%', bottom: '1%' },
      data: { type: 'maximize', data: this.jsonResult },
    });

    dialogRef.afterClosed().subscribe((result) => {
      console.log('The dialog was closed');
    });
  }
  removeUnderscores(text: string): string {
    return text ? text.replace(/_/g, ' ') : '';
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
  getFilteredOptions(key: string): string[] {
    if(this.quantityDataSource?.data){
      let options = this.getUniqueValues(key, this.quantityDataSource.data); // Update to use filtered data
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
  applyFilter(filterValues: any[]): any[] {
    const dataSource = this.quantityDataSource;
    this.showMatMenu = false;
    let filteredList: any[] = [];
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = '';
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
      }
    }
    this.isFilterActive = filterValues.length > 0 && filterValues.some(colEntry => 
      colEntry.values.length > 0 && 
      !(
        colEntry.values.length === 1 && colEntry.values.includes('All')
      ) && 
      colEntry.values.some(value => 
        typeof value === 'string' ? value.trim() !== '' : value !== undefined && value !== null
      )
    );
     if (!this.isFilterActive) {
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
        this.updateFilteredOptions(this.filteredData);
      } else {
        this.selectedValue = [];
        dataSource.filter = '';
        this.filteredData = dataSource.data;
      }
    }
    return filteredList;
  }
  updateFilteredOptions(filteredData): void {
    this.displayedColumns.forEach(value => {
      this.getUniqueValues(value, filteredData);
    });
    this.displayedColumnsA.forEach(value => {
      this.getUniqueValues(value, filteredData);
    });
  }
  toggleSelection(option: string, column: string): void {
    const ALL_OPTION = 'All';
    this.selectedValue = this.selectedValue || [];
    
    let selectedColumnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!selectedColumnEntry) {
      selectedColumnEntry = { column, values: [] };
      this.selectedValue.push(selectedColumnEntry);
    }
  
    if (option === ALL_OPTION) {
      selectedColumnEntry.values = [ALL_OPTION];
      this.applyFilter(this.selectedValue); 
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
        this.applyFilter(this.selectedValue); 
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

  isAllSelected(column: string): boolean {
    const filteredOptions = this.getFilteredOptions(column);
    const columnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!columnEntry || !columnEntry.values) {
      this.showMatMenu = false ;
      return false;
    }
    return columnEntry.values.length === filteredOptions.length;
  }
  applySelectedOptions(key: string, menuTrigger: MatMenuTrigger): void {
    this.applyFilter(this.selectedValue)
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
  
}



