import { CdkVirtualScrollViewport } from "@angular/cdk/scrolling";
import { CommonModule, NgIf } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, NgZone, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatExpansionModule } from "@angular/material/expansion";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatPaginator, MatPaginatorModule } from "@angular/material/paginator";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { MatTableDataSource, MatTableModule } from "@angular/material/table";
import { MatTabChangeEvent, MatTabsModule } from "@angular/material/tabs";
import { MatTooltipModule } from "@angular/material/tooltip";
import { Router } from "@angular/router";
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";
import { ApiService } from "src/app/services/api.service";
import { CommondataService } from "src/app/services/commondata.service";
import { FileDownloadService } from "src/app/services/file-download.service";
import { ShareMethodService } from "src/app/services/share-method.service";

@Component({
  selector: "app-cv-revision",
  templateUrl: "./cv-revision.component.html",
  styleUrls: ["./cv-revision.component.css"],
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: true,
  imports: [
    MatTableModule,
    MatTabsModule,
    MatFormFieldModule,
    MatPaginatorModule,
    MatSortModule,
    MatInputModule,
    MatTooltipModule,
    MatExpansionModule,
    CommonModule,
    FormsModule,
    NgIf,
    CdkVirtualScrollViewport
  ],
})
export class CvRevisionComponent implements OnInit {
  d_month : any;
  detailsDataSource: MatTableDataSource<any>;
  @ViewChild("detailsPaginator") detailsPaginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  detaileddisplayedColumns: string[] = [];
  detailColumns: any;
  detailData: MatTableDataSource<any>;
  apiResponse: any;
  displayedColumnsDetails: string[] = [
    "customer_name",
    "bhp_type",
    "tts_m1",
    "tts_m2",
    "tts_m3",
    "tts_qtr",
    "m1_budget",
    "m2_budget",
    "m3_budget",
    "total_budget",
    "m1_mgp",
    "m2_mgp",
    "m3_mgp",
    "total_qgp",
  ];
  SingOffed_month : any;
  have_Data_SignedOff_Not_Done : any;
  errorFilelink: any;
  errorMessage: any;
  QuarterMonth: any;
  pageTitle: string = "";
  pageTitleData: string[] = ["Home", "Dashboard", "Customer", "Product", ""];
  isDownloadTemp: boolean;
  isUploadFile: boolean;
  isFileSelected: boolean;
  currentRoute: any;
  listofUploadModules: string[] = ["MRP", "DP", "BHP"];
  UmodalData: any;
  ttPath: any;
  CurPath: any;
  bhpfileselected: boolean = false;
  base64String: any;
  budgetSignOff: boolean = false;
  showView: boolean = false;
  selectedMonth: any;
  selectedQuater: any;
  panelOpenState = false;
  defaultTab: any = 1;
  Showfilter_dataApproved = false;
  displayedColumns: string[] = [
    "request_id",
    "email_id",
    "sub_category",
    "csp_segment",
    "requested_date",
    "action_date",
    "action",
  ];
  displayedColumnsChild: string[] = [
    "customer_name",
    "basepack",
    "basepack_desc",
    "business_unit",
    "sub_category",
    "csp_segment",
    "quarter",
    "month",
    "year",
  ];
  breadCrumbItems: Array<{}>;

  dataSource: MatTableDataSource<any>;
  dataSourceChild: MatTableDataSource<any>;
  // dataSource = new MatTableDataSource(ELEMENT_DATA);
  // this paginators are for table data
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('simpleErrorModal_202') simpleErrorTemplate: TemplateRef<any>;
  @ViewChild('handelError_Link_201') handelErrorTemplate: TemplateRef<any>;

  @ViewChild('paginatorCV', { static: false }) paginatorCV: MatPaginator;

  isLoading: boolean = false;
  Apidata: any;
  ApiDetails: any;
  columnWidths: { [key: string]: number } = {};
  modalRef: BsModalRef;
  selectedTab: string = "Sign off";
  totalCount: any = "";
  errorCount: any = "";
  simpleerrorMessage: any = "";
  selectedFile: any;
  showerrorMessage: boolean = false;
  resMessage: any = "";
  request_id: any = "";
  approver_mail_id: any = "";
  month: any = "";
  cut_off_date: any = "";
  defaultMessage_whenUpload: string = "";
  loading: boolean = false;
  quarters: string[] = [];
  CanCreate: any;
  uploadableQuarter: any;
  uploadableMonths: any;
  uploadableEnable: any;
  subscription: any;
  flag: boolean = true;
  displayMessage: string = "";
  showUpload_Button: any;
  bhps: string[] = ["BHP", "Non-BHP", "All"];
  accounts: string[] = ["Amazon", "Flipkart"];
  smallC: string[] = [];
  buSegment: string[] = [];
  selectedBhp: string = "ALL";
  selectedAccount: string = "Account";
  selectedSmallC: string = "Small C";
  selectedbuSegment: string = "Select BU Segment";
  filterByBHPType: boolean = false;
  filterByAccount: boolean = false;
  filterByBuSegment: boolean = false;
  filterBySmallC: boolean = false;
  userRoleId: string = "";
  isUploadEnabled: boolean = false;
  show_ADD_CV: any;
  Enabled_Quater: any;
  selectedQuarter_ForView: any;
  uploaded_Budget_Quarter: string[];
  showTooltip : any = [];
  CVRevsionDecreasedAccList: any;

  columnDefinitions_forshowtooltip = [
    { columnDef: 'revM1', header: 'Rev M1 MGP', cell: (element: any) => `${element.revM1}` },
    { columnDef: 'revM2', header: 'Rev M2 MGP', cell: (element: any) => `${element.revM2}` },
    { columnDef: 'revM3', header: 'Rev M3 MGP', cell: (element: any) => `${element.revM3}` },
    { columnDef: 'cvM1', header: 'CV M1', cell: (element: any) => `${element.cvM1}` },
    { columnDef: 'cvM2', header: 'CV M2', cell: (element: any) => `${element.cvM2}` },
    { columnDef: 'cvM3', header: 'CV M3', cell: (element: any) => `${element.cvM3}` },
    { columnDef: 'm1Status', header: 'M1 status', cell: (element: any) => `${element.m1Status}` },
    { columnDef: 'm2Status', header: 'M2 status', cell: (element: any) => `${element.m2Status}` },
    { columnDef: 'm3Status', header: 'M3 status', cell: (element: any) => `${element.m3Status}` },
  ];
  
  tooltipMapping = {
    'Rev M1 MGP': 'Value as per previous CV revision ',
    'Rev M2 MGP': 'Value as per previous CV revision ',
    'Rev M3 MGP': 'Value as per previous CV revision ',
    'CV M1': 'Value basis Accounts team input',
    'CV M2': 'Value basis Accounts team input',
    'CV M3': 'Value basis Accounts team input',
    'M1 status': 'Approved: CV as per input Rejected: CV rev to MGP',
    'M2 status': 'Approved: CV as per input Rejected: CV rev to MGP',
    'M3 status': 'Approved: CV as per input Rejected: CV rev to MGP',
    'DP rev M1': 'Value as per DP revision',
    'DP rev M2': 'Value as per DP revision',
    'DP rev M3': 'Value as per DP revision',
    'DP Rev Qtr': 'Value as per DP revision'
  };
  

  @ViewChild('addingcvFile') addingcvTemplate: TemplateRef<any>;
  @ViewChild('handelError_Link_201') handelError_Link_201Template: TemplateRef<any>;
  @ViewChild('simpleErrorModal_202') simpleErrorModal_202Template: TemplateRef<any>;
  @ViewChild('uploadingAnotherFile') uploadingAnotherFileTemplate: TemplateRef<any>;
  @ViewChild('sendingForSignOff') sendingForSignOffTemplate: TemplateRef<any>;
  @ViewChild('ConfirmSignOff') ConfirmSignOffTemplate: TemplateRef<any>;
  @ViewChild('CheckCVDecreasedTemplate') CheckCVDecreasedTemplate: TemplateRef<any>;
  CanCreate_CV : boolean = false;



  isfileselected: boolean;
  fileName: string;

  cvRevisioncolumns: string [] =[];
  OriginaldataSourceForCV_Revision: MatTableDataSource<unknown, MatPaginator>;
  orginalApiResponse: any;

  constructor(
    private ngZone: NgZone,
    private modalService: BsModalService,
    private cd: ChangeDetectorRef,
    private api_service: ApiService,
    private router: Router,
    private commonData_Service: CommondataService,
    private sharedService: ShareMethodService,
    private file_download: FileDownloadService,
    
  ) {}
  
  columnDefinitions: any[] = [];
  displayedColumns_forCV_Revision: string[] = [];
  dataSourceForCV_Revision: any;
  showSignoff : boolean = false;
  ngOnInit(): void {
    this.api_service.register_CvRevisionComponent(this);
    this.subscription = this.sharedService.triggerMethod$.subscribe((data) => {
      this.dataforSignOff_Refresh = data;
      if (data){
        this.onTriggerMethod(data);
        this.flag = true;
        this.isUploadEnabled = data.enableUpload;
        if (this.flag == true) {
          this.flag = false;
        }
      }
      this.CanCreate_CV = this.api_service.getUserPemission('119', 'cancreate');
    });
    this.userRoleId = localStorage.getItem("roleid");
    this.pageTitle = localStorage.getItem("tts-path");
    //throw new Error('Method not implemented.');
    this.setquarter_Month("cvrevision");
    this.selectedBhp = "BHP tag";
    this.commonData_Service.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    });
  }

  dataforSignOff_Refresh: any;
  onTriggerMethod(data: any) {
    if (data){
      this.flag = true;
      data.pagetitle = this.router.url.replace("/", "").toUpperCase();
      if (
        data.pagetitle == "CV Revision" ||
        (data.pagetitle == "CVREVISION" && this.flag == true)
      ) {
        this.flag = true;
        this.defaultApiMethod(data);
      }
    }   
  }

  applyFilter2(fromfilter, selValue) {
    let bhpType = this.selectedBhp;
    let accountname = this.selectedAccount;
    let smallC = this.selectedSmallC;
    let buSegment = this.selectedbuSegment;
    if (fromfilter == "bhp") {
      this.filterByBHPType = true;
    }
    if (fromfilter == "account") {
      this.filterByAccount = true;
    }
    if (fromfilter == "buSegment") {
      this.filterByBuSegment = true;
    }
    if (fromfilter == "smallC") {
      this.filterBySmallC = true;
    }
    this.dataSourceForCV_Revision.filter = JSON.stringify({
      bhpType,
      accountname,
      buSegment,
      smallC,
    });
    // this.detailsDataSource.filter = JSON.stringify({ accountname, bhpType });
  }

  customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, bhpType,buSegment, smallC} = filterCriteria;      
      if(this.userRoleId !='2') {
        if (this.filterByBHPType && this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.smallC.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces && matchesBhpType && matchesSmallC;
        }
        else if (this.filterByBHPType  && this.filterBySmallC){       
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return matchesBhpType && matchesSmallC;
        }else if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
           
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces  && matchesSmallC;
        }
        else if (this.filterByBHPType && this.filterByAccount){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          return AccountNameMathces && matchesBhpType;
        }else if(this.filterByBHPType){
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          return matchesBhpType;
        }else if(this.filterByAccount){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          return AccountNameMathces;
        }  
        else if (this.filterBySmallC){
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        }   
      }
      if (this.userRoleId =='2') {
        if((this.filterByBuSegment) && (this.filterByBHPType)) {
            const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()==buSegment: true;//buSegment ? data.csp_segment.toLowerCase().includes(buSegment.toLowerCase()) : true;              
            return matchesBhpType&&buSegmentMathces;
          }else if (this.filterByBuSegment){
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()===buSegment: true;//buSegment ? data.csp_segment.includes(buSegment) : true;
           // buSegment? data.csp_segment==buSegment: true;
            return buSegmentMathces;
          } else if (this.filterByBHPType){
            const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;
            return matchesBhpType;
          }
      }      
    };
    return filterFunction;
  }

  removeFilter(): void {
    this.ngZone.run(() => {
      this.dataSourceForCV_Revision.filter = JSON.stringify({});
      this.selectedBhp = "BHP tag";
      this.selectedAccount = "Account";
      this.selectedbuSegment = "Select BU Segment";
      this.selectedSmallC = 'Small C'
      this.filterByBHPType = false;
      this.filterByAccount = false;
      this.filterByBuSegment = false;
      this.filterBySmallC = false;
      this.cd.detectChanges();
    });
  } 

  setquarter_Month(data: any) {
    this.api_service.callDynamicMethodView(data).subscribe(
      (response) => {
        this.uploaded_Budget_Quarter = Object.keys(response.enable);
        if (response.user_message.length > 0) {
          this.defaultMessage_whenUpload = response.user_message;
          this.showView = true;
        } else {
          this.showView = false;
        }
        //this.setupUploadOptions(response);
        this.QuarterMonth = response;
        this.quarters = Object.keys(this.QuarterMonth).filter(
          (key) =>
            key !== "upload_option" &&
            key !== "enable" &&
            key !== "FileType" &&
            key !== "user_message"
        );
        //this.setDefaultQuarterAndMonth();
        this.commonData_Service.setStorage(
          "quarter",
          Object.keys(response.enable)[0]
        );
        this.setupUploadableMonths(response);
      },
      (error) => {
        console.error("Error fetching data:", error);
      }
    );
    this.checkCreatePermissions();
  }

  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission("105", "cancreate"); // 119
    this.isDownloadTemp = this.CanCreate == 1;
    this.isUploadFile = this.CanCreate == 1;
  }

  setupUploadableMonths(response: any) {
    if (response.upload_option == "enable") {
      this.uploadableEnable = response.enable;
      this.uploadableQuarter = Object.keys(response.enable);
      this.uploadableMonths = Object.values(response.enable)[0];
      if (this.uploadableMonths?.length == 3) {
        //this.uploadableMonths.unshift('ALL');
      }
    }
  }

  uploadCVFile(){
    this.isLoading = false;
    this.isFileSelected = false;
    this.showerrorMessage = false;
    this.fileName = '';
    this.clearError();

    if (this.d_month == this.uploadableMonths[0] && this.showSignoff === false && Array.isArray(this.apiResponse?.details) && this.apiResponse.details.length > 0) {
      // Show modal for uploading another file
      this.modalRef = this.modalService.show(this.uploadingAnotherFileTemplate, {
        class: 'modal-dialog-centered budget-upload-width-modal custom-modal-size',
        animated: true // Enable animations
      });
      return;
    } else {
      // Show modal for adding CV
      this.modalRef = this.modalService.show(this.addingcvTemplate, {
        class: 'modal-dialog-centered budget-upload-width-modal custom-modal-size',
        animated: true // Enable animations
      });
      return;
    }
    
    

  }

  handelErrorPopup_201() {
    this.isLoading = false;
    this.modalRef = this.modalService.show(this.handelError_Link_201Template, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  simpleErrorPopup_202() {
    this.isLoading = false;
    this.modalRef = this.modalService.show(this.simpleErrorModal_202Template, {
      class: 'modal-dialog-centered'
    });
    return;
  }
  signoffQuarter : any;
  defaultApiMethod(data?: any) {
    //console.log(data)
    // pagetitle = BUDGET SIGNOFF for this page
    this.isLoading = true;    
    if (this.flag == true) {
      this.flag = false;
      data = {
        quarter: data.quarter,
      };
      this.signoffQuarter = data;
      //console.log(data.quarter);
      this.selectedQuarter_ForView = data.quarter;    
      console.log('3333333333333333');  
      this.api_service.Default_api_CV_revision(data).subscribe(
        (response: any) => {
          setTimeout(() => {
            this.flag = true;
          }, 200);
          this.isLoading = false;
          //this.flag = false;
          if (response.data.details == null) {
            this.displayMessage = "";
            return;
          } else {
            this.displayMessage = "data";
          }
          if (response.messageCode == "200") {
            this.d_month = response.data.d_month;
            let monthindex = this.dataforSignOff_Refresh.monthsinqtr.indexOf(this.dataforSignOff_Refresh.monthsToUpload[0])
            this.CVRevsionDecreasedAccList = [];
            let newVar = response.data.details;
            response.data.details.forEach(entry=>{
              if (monthindex==0){               
                if(parseFloat(entry.m1_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m1?.replace(/,/g, ''))&&parseFloat(entry.m3_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m3?.replace(/,/g, ''))&&parseFloat(entry.m2_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m2?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month = ['M1','M2','M3'];
                  this.CVRevsionDecreasedAccList.push(ee);
                }
               
                else if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m3?.replace(/,/g, ''))&&parseFloat(entry.m2_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m2?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M2','M3'];
                  if (parseFloat(entry.m3_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m3_mgp?.replace(/,/g, '')))){
                    ee.month = ['M2'];
                  }else if(parseFloat(entry.m2_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m2_mgp?.replace(/,/g, '')))){
                    ee.month = ['M3'];
                  }
                  this.CVRevsionDecreasedAccList.push(ee);
                }
                else if(parseFloat(entry.m1_rev_mgp.replace(/,/g, ''))<parseFloat(entry.dp_rev_m1.replace(/,/g, ''))&&parseFloat(entry.m3_rev_mgp.replace(/,/g, ''))<parseFloat(entry.dp_rev_m3.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M1','M3'];
                  if (parseFloat(entry.m3_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m3_mgp?.replace(/,/g, '')))){
                    ee.month =['M1'];
                  }else if(parseFloat(entry.m1_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m1_mgp?.replace(/,/g, '')))){
                    ee.month =['M3'];
                  }
                  this.CVRevsionDecreasedAccList.push(ee);
                }
                else if(parseFloat(entry.m1_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m1?.replace(/,/g, ''))&&parseFloat(entry.m2_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m2?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M1','M2'];
                  if (parseFloat(entry.m2_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m2_mgp?.replace(/,/g, '')))){
                    ee.month =['M1'];
                  }else if(parseFloat(entry.m1_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m1_mgp?.replace(/,/g, '')))){
                    ee.month =['M2'];
                  }
                  this.CVRevsionDecreasedAccList.push(ee);
                }
                else if(parseFloat(entry.m1_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m1?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M1'];
                  if(parseFloat(entry.m1_rev_mgp?.replace(/,/g, '')) !=  (parseFloat(entry.m1_mgp?.replace(/,/g, '')))){
                    ee.month =['M1'];
                    this.CVRevsionDecreasedAccList.push(ee);
                  }
                }
                else if(parseFloat(entry.m2_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m2?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M2'];
                  if (parseFloat(entry.m2_rev_mgp?.replace(/,/g, '')) !=  (parseFloat(entry.m2_mgp?.replace(/,/g, '')))){
                   this.CVRevsionDecreasedAccList.push(ee);
                  }
                }
                else if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m3?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M3'];
                  if (parseFloat(entry.m3_rev_mgp?.replace(/,/g, '')) !=  (parseFloat(entry.m3_mgp?.replace(/,/g, '')))){
                    this.CVRevsionDecreasedAccList.push(ee);
                  }
                }
              }
             else if (monthindex==1){
                if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m3?.replace(/,/g, ''))&&parseFloat(entry.m2_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m2?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M2','M3'];
                  if (parseFloat(entry.m2_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m2_mgp?.replace(/,/g, '')))){
                    ee.month = '';
                    ee.month =['M3'];
                    this.CVRevsionDecreasedAccList.push(ee);
                  }else if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, '')) ==  (parseFloat(entry.m3_mgp?.replace(/,/g, '')))){
                    ee.month = '';
                    ee.month =['M2'];
                    this.CVRevsionDecreasedAccList.push(ee);
                  }else {
                    this.CVRevsionDecreasedAccList.push(ee);
                  }
                  
                }
                else if(parseFloat(entry.m2_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m2?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M2'];                  
                  if(parseFloat(entry.m2_rev_mgp?.replace(/,/g, '')) !=  (parseFloat(entry.m2_mgp?.replace(/,/g, '')))){
                   this.CVRevsionDecreasedAccList.push(ee);
                  }
                }
                else if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m3?.replace(/,/g, ''))){
                  let ee = entry;
                 //// ee.month ="M3";
                 if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, '')) !=  (parseFloat(entry.m3_mgp?.replace(/,/g, '')))){
                    ee.month =['M3'];
                    this.CVRevsionDecreasedAccList.push(ee);
                  }
                }
              }
              else if (monthindex==2){
                if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, ''))<parseFloat(entry.dp_rev_m3?.replace(/,/g, ''))){
                  let ee = entry;
                  ee.month =['M3'];
                 if(parseFloat(entry.m3_rev_mgp?.replace(/,/g, '')) !=  (parseFloat(entry.m3_mgp?.replace(/,/g, '')))){
                    this.CVRevsionDecreasedAccList.push(ee);
                  }
                }
              }
            });
            // console.log('dec_detailsdec_details',this.CVRevsionDecreasedAccList);
            this.apiResponse = response.data;            
            // if (response.data?.is_signed_off==1&&(this.dataforSignOff_Refresh.monthsToUpload.includes(response.data?.d_month))){
            //     this.sharedService.isSignedOffMethod({'module_from':'cvRevision','isSignedOff': true}); 
            //   }  else { 
            //     if (this.dataforSignOff_Refresh.enableUpload==false&&this.dataforSignOff_Refresh.monthsToUpload.length==0){
            //         this.sharedService.isSignedOffMethod({'module_from':'cvRevision','isSignedOff': true}); 
            //     }else{
            //       this.sharedService.isSignedOffMethod({'module_from':'cvRevision','isSignedOff':false,'dataAvail': true});
            //     }
            //   }
            this.orginalApiResponse = JSON.parse(JSON.stringify(response.data));
            const columnKeys = JSON.parse(this.apiResponse.column_key);  // Convert the column keys
            const columnDisplayNames = JSON.parse(this.apiResponse.column_display_name);  // Convert display names
            this.cvRevisioncolumns =columnDisplayNames;
            // Setup column definitions and displayed columns
            this.columnDefinitions = columnKeys.map(key => ({
              columnDef: key,
              header: columnDisplayNames[key] || key,  // Use display name if exists, otherwise use key
              cell: (row: any) => `${row[key]}`  // Display row data
            }));

         
            
             this.apiResponse.details.forEach((item: any) => {
              Object.keys(item).forEach((key) => {
                if(key!='month'){
                  item[key] = item[key]?item[key].replace(/,/g, ''):'';
                  // Check if the value is numeric and apply the formatting
                  if ((item[key])) {
                    item[key] = this.getFormattedValue(item[key]);
                  }
                }
               
              });
            });
        
            this.displayedColumns_forCV_Revision = columnKeys;  // Set displayed columns
            this.dataSourceForCV_Revision = new MatTableDataSource(this.apiResponse.details);
            this.OriginaldataSourceForCV_Revision = new MatTableDataSource(this.orginalApiResponse.details);
            this.showTooltip = Object.values(columnDisplayNames);
            let elementsToRemove = ["Account", "Small C", "BHP tag", "QGP rev", "CV QGP","GSV M1","GSV M1+M2"];
            let filteredArray = this.showTooltip.filter(item => !elementsToRemove.includes(item));
            this.showTooltip = filteredArray;
            this.dataSourceForCV_Revision.filterPredicate = this.customFilterPredicate();
            setTimeout(() => {
              this.dataSourceForCV_Revision.paginator = this.paginatorCV;
            });
            // this.buSegment = response.data.details.map(item => item.csp_segment)
            // .filter((value, index, self) => self.indexOf(value) === index);
           
            this.smallC = response.data.details.map(item => item.small_c)
            .filter((value, index, self) => self.indexOf(value) === index);        
            this.accounts = response.data.details.map(item => item.account)
            .filter((value, index, self) => self.indexOf(value) === index);
            this.bhps = response.data.details.map(item => item.bhp_tag)
            .filter((value, index, self) => self.indexOf(value) === index); 
            // const indexAll = this.bhps.indexOf('ALL');
            // if (indexAll > -1) {
            //   this.bhps.splice(indexAll, 1);
            // }
            //this.bhps.unshift('ALL');
              /**Remove Dulicate Values */
            this.bhps = this.bhps.map(function(item) {
              return typeof item === "string" ? item.toString().toUpperCase() : item
            });    
            this.bhps = [...new Set(this.bhps)];
  
            this.accounts = this.accounts.map(function(item) {
              return typeof item === "string" ? item.toString().toUpperCase() : item
            });    
            this.accounts = [...new Set(this.accounts)];
  
            this.buSegment = this.buSegment.map(function(item) {
              return typeof item === "string" ? item.toString().toUpperCase() : item
            });    
            this.buSegment = [...new Set(this.buSegment)];
            if(this.apiResponse.is_signed_off == 1){
              this.showSignoff = true;
            } else {
              this.showSignoff = false;
            } 
            // Bind the data

           
            this.dataSourceForCV_Revision = new MatTableDataSource(this.apiResponse.details);
            this.dataSourceForCV_Revision.filterPredicate = this.customFilterPredicate();
            this.dataSourceForCV_Revision.paginator = this.paginatorCV;

            //console.log(this.apiResponse)
            if (this.apiResponse.details == null) {
              this.displayMessage = "";
              return;
            } else {
              this.displayMessage = "data";
            }
           
          } else {

          }
        },
        (error: any) => {
          console.error("API call failed:", error);
          this.isLoading = false;
        }
      );
    } else {
      this.isLoading = false;
    }
  }

  ngAfterViewInit() {
    if (this.dataSourceForCV_Revision) {
      this.dataSourceForCV_Revision.paginator = this.paginatorCV;
    }
  }
  
  applyFilter(filterValue: string) {
    this.detailData.filter = filterValue;
  }
  checkDecreaseCV(){
    if (this.CVRevsionDecreasedAccList.length==0){
      this.modalRef = this.modalService.show(this.ConfirmSignOffTemplate, {  class: 'modal-dialog-centered',
        backdrop: 'static',
        keyboard: false});
      return
    }else{
      this.modalRef = this.modalService.show(this.CheckCVDecreasedTemplate, { class: 'modal-dialog-centered' });
      return
    }
  }

  Confirm_CV_SignOff(){
    
    this.modalRef = this.modalService.show(this.ConfirmSignOffTemplate, { class: 'modal-dialog-centered' });
  }
  
  SignOff_CV() {
    this.close();
    // pagetitle = BUDGET SIGNOFF for this page
    this.isLoading = true;
    if (this.flag == true) {
      this.flag = false;     
      this.api_service.Signoff_CV_revision(this.signoffQuarter).subscribe(
        (response: any) => {
          setTimeout(() => {
            this.flag = true;
          }, 200);
          //this.flag = false;
          if (response.messageCode == "200") {
            this.flag = true;
            this.onTriggerMethod(this.dataforSignOff_Refresh);
            this.setquarter_Month("cvrevision");
            if(response.data){
               this.cut_off_date = response.data.final_approval_date;
               this.SingOffed_month = response.data.signed_off_month;
            }
            setTimeout(() => {
              this.isLoading = false;
              this.OpenSucessSignOff_POP_UP();  
            }, 200);
            if(response.message == "CV Revision uploaded data fetch to sign off is successful"){
              this.showSignoff = true;
            } else {
              this.showSignoff = false;
            } 
             // Bind the data
           
            //console.log(this.apiResponse)
            if (response.data.details == null) {
              this.displayMessage = "";
              return;
            } else {
              this.displayMessage = "data";
            }
            setTimeout(() => {
              this.isLoading = false; 
            }, 1000);
          } else {

          }
        },
        (error: any) => {
          console.error("API call failed:", error);
          this.isLoading = false;
        }
      );
    } else {
      this.isLoading = false;
    }
  }

  delete_CV_Revision(data?: any) {
    // pagetitle = BUDGET SIGNOFF for this page
    this.isLoading = true;
    this.flag = true;
    if (this.flag == true) {
      this.flag = false;
      const tdata = {
        quarter: this.selectedQuarter_ForView,
      };
      //console.log(data.quarter);
      this.selectedQuarter_ForView = tdata.quarter;      
      this.api_service.Delete_CV_revision_Not_SignedOff(tdata).subscribe(
        (response: any) => {
          setTimeout(() => {
            this.flag = true;
          }, 200);
          this.isLoading = false;
          //this.flag = false;
          if (response.messageCode == "200") {
            if(response.message == "CV Revision data deleted successfully"){
               this.close();
               this.file_download.openSnackBar_2("File deleted successfully", 1);
               this.dataSourceForCV_Revision = new MatTableDataSource([]);
               this.apiResponse = [];
               this.displayMessage = '';
               setTimeout(()=> {this.uploadCVFile()}, 2000);
               //this.defaultApiMethod(this.Qdata);
            }
            this.apiResponse = response.data;
            if(this.apiResponse.is_signed_off == 1){
              this.showSignoff = true;
            } else {
              this.showSignoff = false;
            } 
             // Bind the data
           
            console.log(this.apiResponse)
            // if (this.apiResponse == null) {
            //   this.displayMessage = "data";
            //   return;
            // }
            // this.displayMessage = "";
           
          } else {

          }
        },
        (error: any) => {
          console.error("API call failed:", error);
          this.isLoading = false;
        }
      );
    } else {
      this.isLoading = false;
    }
  }

  OpenSucessSignOff_POP_UP(){
    this.isLoading = false;
    this.modalRef = this.modalService.show(this.sendingForSignOffTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  ChangeNavigation() {
    this.close();
    this.router.navigate(['/requestsummary']);
  }

  filterfor_ChildTable_CV(filterValue: string) {
    const filteredData = this.dataSourceForCV_Revision.filter((item: any) => {
      return Object.values(item).some((val: any) => 
        val.toString().toLowerCase().includes(filterValue.toLowerCase()));
    });
    this.dataSourceForCV_Revision = filteredData;  // Update the filtered data
  }
  
  
  exportToCsv(exportFrm:string) {
    if (this.OriginaldataSourceForCV_Revision) {
      const csvData = this.convertToCSV(this.OriginaldataSourceForCV_Revision.filteredData);
      this.downloadCSV(csvData, 'CV_Revision_Report.csv');
    } 
     else {
      console.error("Data source is empty or undefined.");
    }
  }
  convertToCSV(data: any[]): string {
    const header = this.displayedColumns_forCV_Revision.map(col => this.escapeCSV(this.cvRevisioncolumns[col])).join(',');
    const rows = data.map(row => {
      return this.displayedColumns_forCV_Revision.map(col => this.escapeCSV(row[col])).join(',');
    });
    return [header, ...rows].join('\r\n');
  }
  
  
  getCellClass(column: string): string {
    switch (column) {
      case "column1":
        return "custom-column-1";
      case "column2":
        return "custom-column-2";
      default:
        return "";
    }
  }

  onTabChange(event: MatTabChangeEvent) {
    this.selectedTab = event.tab.textLabel;
    if (this.apiResponse && this.apiResponse.details.length > 0) {
      this.detailData = new MatTableDataSource(this.apiResponse.details);
      //this.detailData.filterPredicate = this.customFilterPredicate();
      this.detailData.paginator = this.paginator;
      this.detailData.sort = this.sort;
    }
  }

  close() {
    this.modalRef.hide();
  }

  isPaginatorHidden = false;

  togglePaginator() {
    this.isPaginatorHidden = !this.isPaginatorHidden;
  }

  goTobudgetworking() {
    this.router.navigate(["/budgetworking"]);
  }

  applyFilterForSignoff(filterValue: string) {
    const filterArray = filterValue
      .split(",")
      .map((value) => value.trim().toLowerCase());
    this.dataSource.filter = JSON.stringify(filterArray);
  }

  // not using this method
  resetFileSelection() {
    this.isFileSelected = false;
    this.bhpfileselected = false;
    // this.selectedMonths = [];
    this.loading = false;
  }

  // not using this method
  today = new Date();
  uploadFile(template?: TemplateRef<any>) {
    // if(this.showSignoff == true){
    //    return;
    // }
    const year = this.today.getFullYear();
    const payload = {
      username: localStorage.getItem("username"),
      email: localStorage.getItem("email"),
      roleid: localStorage.getItem("roleid"),
      rolename: localStorage.getItem("rolename"),
      token: localStorage.getItem("token"),
      file: this.base64String,
      quarter: this.uploadableQuarter[0],
      month: this.uploadableMonths[0],
      year: year.toString(),
      //FileType: this.fileType_for
    };
    this.cv_Revision_File_validation(payload, template);
  }

  downloadSuccessToast() {
    this.modalRef.hide();
    this.file_download.openSnackBar_2("Error file downloaded successfully", 1);
  }
  Qdata : any;
  // Not using this method
  cv_Revision_File_validation(payload, template) {
    this.modalRef.hide();
    this.loading = true;
    this.api_service.cv_Revision_File_Upload(payload).subscribe((response: any) => {
      if (
        response.message_code == "200" ||
        response.message == "File uploaded successfully"
      ) {
        this.resMessage = response.message;
        // this.totalCount = response.total_count;
        // this.errorCount = response.error_count;
        // this.request_id = response.Request_id;
        this.month = response.month;
        this.cut_off_date = response.cut_off_date;
        this.isfileselected =  false;
        this.bhpfileselected = false;
        this.file_download.openSnackBar_2("CV added. Please sign off to submit for approval", 1);
        this.Qdata = {
          quarter: payload.quarter,
        };
        
        this.defaultApiMethod(this.Qdata);
        return;
      }

      if (response.message_code === "201" || 201 && response.link?.length > 1) {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        setTimeout(()=> this.openErrorModal(template),500);
        this.loading = false;
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        this.bhpfileselected = false;
        return;
      }
      if (response.message_code === "202" || 202 ) {
        this.simpleerrorMessage = response.message;
        this.bhpfileselected = false;
        setTimeout(()=> this.openSimpleErrorModal(template),500);
        return;
      }

    });
  }

  openSimpleErrorModal(template: TemplateRef<any>) {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.simpleErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }

  openErrorModal(template: TemplateRef<any>) {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.handelErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }

  // new code for sign off
  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile && this.selectedFile.name.endsWith(".csv")) {
      this.errorMessage = "";
      this.base64(event);
      this.isFileSelected = true;
      this.bhpfileselected = true;
  
    } else {
      this.isFileSelected = false;
      this.bhpfileselected = false;
      this.showerrorMessage = true;
      this.errorMessage = "Please select a .csv file";
    }
  }
 
  moveTobudgetWorking(view?: any) {
    if (view == "view") {
      localStorage.setItem("onlyView", "onlyView");
    } else {
      localStorage.setItem("onlyView", "");
    }
    this.router.navigate(["budgetworking"]);
  }

  clearError() {
    this.errorMessage = "";
  }
  close1() {
    this.modalRef.hide();
    this.resetFileSelection();
  }
  base64(event: any) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onloadend = () => {
      this.base64String = btoa(reader.result as string);
    };
  }

  primarySortKeys: string[] = ["small_c", "csp_segment", "customer_name"];
  secondarySortKey: string = "bhp_type";

  sortData(dataSource: any[]): any[] {
    if (!this.primarySortKeys || this.primarySortKeys.length === 0)
      return dataSource;

    const bhpOrder = ["BHP", "NON-BHP", "ALL"];
    return dataSource.sort((a, b) => {
      for (let key of this.primarySortKeys) {
        if (a[key] !== b[key]) {
          if (key === this.secondarySortKey) {
            return bhpOrder.indexOf(a[key]) - bhpOrder.indexOf(b[key]);
          }
          return a[key].localeCompare(b[key]);
        }
      }
      return 0; // If all primary sort keys are equal
    });
  }

  // exportToCsv() {
  //   if (this.detailData) {
  //     const csvData = this.convertToCSV(this.detailData.filteredData);
  //     this.downloadCSV(csvData, "BudgetSignoff_Report.csv");
  //   } else {
  //     console.error("Data source is empty or undefined.");
  //   }
  // }

 

  escapeCSV(value: any): string {
    if (value == null) {
      return "";
    }
    if (
      typeof value === "string" &&
      (value.includes(",") || value.includes('"') || value.includes("\n"))
    ) {
      value = value.replace(/"/g, '""');
      return `"${value}"`;
    }
    return value.toString();
  }

  downloadCSV(csvData: string, filename: string) {
    const blob = new Blob([csvData], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", filename);
    a.click();
    window.URL.revokeObjectURL(url);
    this.file_download.openSnackBar_2("Report downloaded successfully", 1);
  }

  getFormattedValue(value: any): string {
    if (value && typeof value === 'string' && value.includes('%')) {
      return value; 
    }
 
    if (!isNaN(value)) {
      const dividedValue = value / 100000;
      const roundedValue = (dividedValue * 100) / 100;
      return roundedValue.toFixed(2); 
    }
    
    return value;
  }
}
