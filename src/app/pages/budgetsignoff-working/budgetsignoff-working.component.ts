import { Component, ElementRef, ViewChild, TemplateRef } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { CommonModule, NgClass, NgStyle } from '@angular/common';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
@Component({
  selector: 'app-budgetsignoff-working',
  templateUrl: './budgetsignoff-working.component.html',
  styleUrls: ['./budgetsignoff-working.component.css'],
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatProgressSpinnerModule, MatInputModule,
    MatTableModule, MatSortModule, MatPaginatorModule, MatTooltipModule, CommonModule,NgClass,NgStyle],
})
export class BudgetsignoffWorkingComponent {
  viewBudget : any = '';
  ApproverName = '';
  CutoffDate = '';
  ApproverMail = '';
  RequestSentOn = '';
  reqId: any = '';
  summaryDataSource: MatTableDataSource<any>;
  detailsDataSource: MatTableDataSource<any>;
  fileName: string | null = null;
  from_signOffPage_Q: any;
  isLoading: boolean = false;
  displayedColumnsSummary: string[] = [
    'small_c','csp_segment', 'bhp_type', 'tts_m1', 'tts_m2', 'tts_m3', 'tts_qtr',
    'm1_budget', 'm2_budget', 'm3_budget', 'total_budget', 'm1_mgp', 'm2_mgp',
    'm3_mgp', 'total_qgp'
  ];

  displayedColumnsDetails: string[] = [
    'customer_name','bhp_type', 'tts_m1', 'tts_m2', 'tts_m3', 'tts_qtr',
    'm1_budget', 'm2_budget', 'm3_budget', 'total_budget', 'm1_mgp', 'm2_mgp',
    'm3_mgp', 'total_qgp'
  ];
  summaryColumns: any;
  detailColumns: any;
  signedOffSmallC: string ='';
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  modalRef: BsModalRef;
  Apidata: any;
  receivedData: any;
  flag: boolean = true;
  columnWidths: { [key: string]: number } = {};
  currentScrollTop = 0;
  // All Popup's
  @ViewChild('templatefor_delete') templatefor_deleteTemplate: TemplateRef<any>;
  @ViewChild('sendingForSignOff') sendingForSignOffTemplate: TemplateRef<any>;
  @ViewChild('uploadingAnotherFile') uploadingAnotherFileTemplate: TemplateRef<any>;
  @ViewChild('simpleErrorModal') simpleErrorModalTemplate: TemplateRef<any>;
  @ViewChild('signOffsuccessful') signOffsuccessfulTemplate: TemplateRef<any>;
  @ViewChild('addingbudgetFile') addingbudgetTemplate: TemplateRef<any>;
  @ViewChild('simpleErrorModal_202') simpleErrorModal_202Template: TemplateRef<any>;
  @ViewChild('handelError_Link_201') handelError_Link_201Template: TemplateRef<any>;
  @ViewChild('simpleNull_ErrorModal') simpleErrorTemplate: TemplateRef<any>;
  @ViewChild('tableContainer') tableContainer: ElementRef;
  public isCollapsed = true;
  subscription: any;
  reqType: string = ''
  bhps: string[] = ['BHP', 'Non-BHP', 'All'];
  accounts: string[] = ['Amazon', 'Flipkart'];
  smallC: string[] = [];
  selectedBhp: string = 'BHP tag';
  selectedSmallC: string = 'Small C';
  selectedAccount: string = this.accounts[0]; // Default to 'Flipkart'
  defaultMessage_whenUpload: any = '';
  quarters: any = [];
  QuarterMonth: any;
  CanCreate: any;
  isDownloadTemp: boolean;
  isUploadFile: boolean;
  uploadableEnable: any;
  uploadableQuarter: any;
  uploadableMonths: any;
  selectedQuarter: any;
  selectedMonth: any;
  base64String: any;
  isfileselected: any;
  resMessage: any;
  totalCount: any;
  errorCount: any;
  request_id: any;
  approver_mail_id: any;
  errorFilelink: string;
  simpleerrorMessage: any;
  errorMessage: string;
  showerrorMessage: boolean;
  selectedFile: any;
  searchField: FormControl;
  showUpload_Button : any ;
  filterByBHPType: boolean = false;
  filterByAccount: boolean = false;
  filterBySmallC: boolean = false;
  isBudgetFileUploadCompleted: boolean = false;
  summaryDataSourceLength: number = 0;
  pendingquarter: any;
  onlyView: any ;
  upload_option : any;
  user_message : any;
  null_from_Api : any = 'Something went wrong!'; 
  isUploadEnabled: boolean = false;
  headerData: any;
  notUploadedAllSmallC: boolean = false;
  allIsApproved: boolean = false;
  ishaveRejected: boolean = false;
  isAllIsRejected: boolean = false;
  isSignoffEnable: number = 0;
  //headerData ={'Home Care': 0, 'Nutrition': 1, 'Personal Care': 2, 'Beauty and Wellbeing': 3};
  constructor(private modalService: BsModalService,
    private router: Router,
    private file_download: FileDownloadService,
    private api_service: ApiService, public tbdata: CommondataService, private sharedService: ShareMethodService) {


  }



  applyFilter(filterValue: string) {
    this.searchField.valueChanges.pipe(debounceTime(1000),
      distinctUntilChanged()
    )
      .subscribe(term => {       
        this.detailsDataSource.filter = filterValue;
      });
  }

  getAccount() {
   
  }
  applyFilter2(fromfilter){
    let bhpType = this.selectedBhp;
    let accountname = this.selectedAccount;
    let small_c = this.selectedSmallC;
    if (fromfilter =='bhp'){
      this.filterByBHPType = true;
    }
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }
    if (fromfilter =='smallc'){
      this.filterBySmallC = true;
    }
    this.detailsDataSource.filter = JSON.stringify({ accountname, bhpType,small_c });
  }
  removeFilter(){
    this.detailsDataSource.filter = JSON.stringify({});
    this.selectedBhp = 'BHP tag'
    this.selectedAccount = 'Account';
    this.selectedSmallC = 'Small C';
    this.filterByBHPType = false;
    this.filterByAccount = false;
    this.filterBySmallC = false;
  }

  customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, bhpType,small_c } = filterCriteria;
      if (this.filterByBHPType && this.filterByAccount && this.filterBySmallC){
        const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
        const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
        const matchesSmallC = small_c ? data.small_c.toLowerCase() === small_c.toLowerCase() : true;  
        return AccountNameMathces && matchesBhpType && matchesSmallC;
      }
      else if (this.filterByBHPType  && this.filterBySmallC){       
        const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
        const matchesSmallC = small_c ? data.small_c.toLowerCase() === small_c.toLowerCase() : true;  
        return matchesBhpType && matchesSmallC;
      }else if (this.filterByAccount && this.filterBySmallC){
        const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
         
        const matchesSmallC = small_c ? data.small_c.toLowerCase() === small_c.toLowerCase() : true;  
        return AccountNameMathces  && matchesSmallC;
      }
      else if (this.filterByBHPType && this.filterByAccount){
        const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
        const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
        return AccountNameMathces && matchesBhpType;
      }else if(this.filterByBHPType){
        const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
        return matchesBhpType;
      }else if(this.filterByAccount){
        const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
        return AccountNameMathces;
      }  
      else if (this.filterBySmallC){
        const matchesSmallC = small_c ? data.small_c.toLowerCase() === small_c.toLowerCase() : true;      
        return matchesSmallC;
      }   
    };
    return filterFunction;
  }

  ngOnInit() {
    this.searchField = new FormControl();
    // this.api_service.callMethodfor_Budget$.subscribe(() => {
    //   this.addingbudgetPopup();
    // });
    this.api_service.registerBudgetWorkingComponent(this);
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data){
        this.isUploadEnabled = data.enableUpload;
        this.onTriggerMethod(data);       
        this.flag = true;
      }     
    });
    this.from_signOffPage_Q = this.tbdata.getStorage('quarter');
    if (this.from_signOffPage_Q) {
      this.reqType = 'P'
    }
    this.setquarter_Month('budgetsignoffworking');
    // this.file_download.openSnackBar_2("Budget Added Successfully! Please signoff to sent for approval",1)
    this.selectedBhp = "BHP tag";
    this.selectedAccount = "Account";
    this.selectedSmallC = "Small C";    
    this.tbdata.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    })
   
    if(this.viewBudget.length == 0){
      this.onlyView = localStorage.getItem('onlyView')
      if(this.onlyView == 'onlyView'){
         
      } else {
        setTimeout(()=>{this.addingbudgetPopup()},100)
      }
    }
  }

  setquarter_Month(data: any) {
    this.api_service.callDynamicMethodView(data).subscribe(
      (response) => {
        if (response.user_message.length > 0) {
          this.defaultMessage_whenUpload = response.user_message;
          this.upload_option = response.upload_option;
          this.user_message = response.user_message;
          this.viewBudget = response.user_message;
          if(this.viewBudget.length > 1){
            this.pendingquarter = response.enable  
            this.defaultApiMethod({quarter : Object.keys(this.pendingquarter)})
          }
        } else { 
          this.viewBudget = '';
          this.upload_option = '';
        }
        //this.setupUploadOptions(response);
        this.QuarterMonth = response;
        this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message');
        this.selectedQuarter = Object.keys(response.enable)
        this.selectedMonth = Object.values(response.enable)
        //this.setDefaultQuarterAndMonth();
        //this.tbdata.setStorage('quarter',Object.keys(response.enable)[0]);
        this.setupUploadableMonths(response);
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
    this.checkCreatePermissions();
  }

  createMailToLink(mailid: any, request_id: any) {
    const subject = encodeURIComponent('For the Request Id: ' + request_id);
    return `mailto:${mailid}?subject=${subject}`;
  }

  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('105', 'cancreate');
    this.isDownloadTemp = this.CanCreate == 1;
    this.isUploadFile = this.CanCreate == 1;
  }
  setupUploadableMonths(response: any) {
    if (response.upload_option == 'enable') {
      this.uploadableEnable = response.enable;
      this.uploadableQuarter = Object.keys(response.enable);
      this.uploadableMonths = Object.values(response.enable)[0];
      if (this.uploadableMonths.length == 3) {
        //this.uploadableMonths.unshift('ALL');
      }
    }
  }

  today = new Date();
  uploadFile(template?: TemplateRef<any>) {
    const year = this.today.getFullYear();
    const payload = {
      username: localStorage.getItem('username'),
      email: localStorage.getItem('email'),
      roleid: localStorage.getItem('roleid'),
      rolename: localStorage.getItem('rolename'),
      token: localStorage.getItem('token'),
      file: this.base64String,
      quarter: this.uploadableQuarter ? this.uploadableQuarter[0] : '',
      month: this.uploadableMonths ? this.uploadableMonths[0] : '',
      year: year.toString(),
      //FileType: this.fileType_for
    };
    this.budgetFile_validation(payload, template);
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    const name = this.selectedFile;
    if(this.selectedFile != undefined){
      this.fileName = name.length > 15 ? `${name.slice(0, 12)}...` : name;
    }
    if (this.selectedFile && this.selectedFile.name.endsWith('.csv')) {
      this.errorMessage = '';
      this.base64(event);
      this.isfileselected = true;
      this.showerrorMessage = false
      // if(this.selectedMonths.length == 0){
      //   this.showerrorMessage = true;
      // }else{
      //   this.showerrorMessage = false;
      // }
    } else {
      this.isfileselected = false;
      this.showerrorMessage = true;
      this.errorMessage = 'Please select a .csv file';
    }

  }

  base64(event: any) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onloadend = () => {
      this.base64String = btoa(reader.result as string);
    };
  }

  downloadSuccessToast(){
    this.modalRef.hide();
    this.file_download.openSnackBar_2("Error file downloaded successfully", 1);
  }
  
  budgetFile_validation(payload, template) {
    this.modalRef.hide();
    this.isLoading = true;
    this.api_service.budget_File_Upload(payload).subscribe((response: any) => {
      if (response.message_code === "200" || response.message == "File uploaded successfully") {
        this.isBudgetFileUploadCompleted = true;
        //this.file_download.openSnackBar_2("Please signoff the Budget to send for approval", 1);
        //  this.resMessage = response.message;
        //  this.totalCount = response.total_count;
        //  this.errorCount = response.error_count;
        // this.request_id = response.Request_id;
        //this.approver_mail_id = response.Approvar;
        //this.approver_name = response.Approvar.split('@')[0];a
        // this.cut_off_date = response.Cut_off_date;
        //setTimeout(()=> this.openSuccessModal(template),500); 
        this.isfileselected = false;
        this.isLoading = false;
        const data = {
          "quarter": this.uploadableQuarter, 'reqType': 'P'
        }
        this.defaultApiMethod(data);
        // const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'BHP' };
        //this.sharedService.triggerMethod(data);
        //this.loading = false;
        return;
      }
      else{
        this.isBudgetFileUploadCompleted = false;
      }

      if (response.message_code === "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.isLoading = false;
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(() => this.handelErrorPopup_201(), 500);
        this.isfileselected = false;

        return;
      }

      if (response.message_code === "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(() => this.simpleErrorPopup_202(), 500);
        this.isfileselected = false;
        this.isLoading = false;
        return;
      }
    });
  }
  viewRequestSummary() {    
    let tabindex=0;
    if(this.allIsApproved)
      tabindex = 0;
    else if (this.ishaveRejected||this.isAllIsRejected)
      tabindex = 2;
    else 
      tabindex = 1;
    this.tbdata.setStorage('uploadedtrackrequest', tabindex);
    this.router.navigate(['/requestsummary']);
  }
  openUploadModal(currentPage: any){
    this.sharedService.callMethod();
  } 

  null_from_Response(){
    this.modalRef = this.modalService.show(this.simpleErrorTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  defaultApiMethod(data: any) {
    this.isLoading = true;
    // if(data.reqType){
    //    data.reqType = data.reqType;
    //    data.quarter = this.from_signOffPage_Q;
    // } else{
    //   data = {
    //     "quarter": this.from_signOffPage_Q,
    //     'reqType' : 'P'
    //   };
    // }
    if (data.reqType == 'D') {
      data.quarter = this.uploadableQuarter;
    }
    if(this.viewBudget.length > 0 && data.reqType != 'D'){
       data.reqType = 'P';
       //data.quarter = this.uploadableQuarter
    }
    this.api_service.Default_api_budgetsignoff_working(data).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (data.reqType == 'P') {
            if(response.data == null){
              this.null_from_Response();
              return;
            }
        }
        if (response.message == 'Uploaded budget is deleted now') {
          this.close1();
          //this.file_download.openSnackBar_2("Uploaded File Data got removed Please Reupload!", 2);
          this.isLoading = false;
          setTimeout(() => {            
            this.router.navigate(['/budgetsignoff']);
          }, 2000);
        }
        
        if (this.isBudgetFileUploadCompleted &&data.reqType != 'D') 
          this.file_download.openSnackBar_2("Budget added. Please sign off for approval", 1);
        this.summaryDataSourceLength = response.data.summary?response.data.summary.length: 0;
        if (response.data.status)
          this.headerData = JSON.parse(response.data.status);
        this.notUploadedAllSmallC = this.headerData.every(item => item.status == 0);
        this.allIsApproved = this.headerData.every(item => item.status == 2);
        this.ishaveRejected = this.headerData.some(item => item.status == 3);
        this.isAllIsRejected = this.headerData.every(item => item.status == 3);
        if(response.data.summary){
          let summary = response.data.summary;
        let reqIds = summary.map(a=>a.request_id);       
        this.reqId = '';
        this.reqId = Array.from(new Set(reqIds)).toString(); 
        this.summaryDataSource = new MatTableDataSource(response.data.summary);
        this.detailsDataSource = new MatTableDataSource(response.data.details);
        this.displayedColumnsSummary = JSON.parse(response.data.column_header);
        this.isSignoffEnable = response.data.isSignOffEnable;
        // this.displayedColumnsDetails = JSON.parse(response.data.column_details);
        this.summaryColumns = JSON.parse(response.data.column_header_name);
        this.detailColumns = JSON.parse(response.data.column_details_name);
        this.displayedColumnsDetails = JSON.parse(response.data.column_details);
        this.detailsDataSource.filterPredicate = this.customFilterPredicate();
        this.accounts = response.data.details.map(item => item.customer_name)
        .filter((value, index, self) => self.indexOf(value) === index);
        this.bhps = response.data.details.map(item => item.bhp_type)
        .filter((value, index, self) => self.indexOf(value) === index);
        this.smallC = response.data.details.map(item => item.csp_segment)
        .filter((value, index, self) => self.indexOf(value) === index); 
        this.summaryDataSource.paginator = this.paginator;
        this.detailsDataSource.paginator = this.paginator;
        this.detailsDataSource.sort = this.sort;
        }        
        this.isLoading = false;
        //this.open_successPopup();
      },
      (error) => {
        console.log('API call failed:', error);
        this.isLoading = false;
      });
  }

  getCellClass(column: string): string {  
    if(column!='customer_name' && column!='small_c' && column!='csp_segment'&& column!='bhp_type'){
      return 'text-right';
    }else{
      return '';
    }
   
  }
 
  SignoffApiMethod(data: any) {
    // data.quarter = this.from_signOffPage_Q;
    this.modalRef.hide();
    this.isLoading = true;
    data = {
      "quarter": this.from_signOffPage_Q,
      'reqType': 'S',
      'reqId': this.reqId
    };

    this.api_service.SignoffApi(data).subscribe(
      (response: any) => {
        this.ApproverName = response.data[0].ApproverName;
        this.CutoffDate = response.data[0].CutoffDate;
        let small_cs = Array.from(new Set(response.data.map(item=>item.small_c)));
        this.signedOffSmallC = small_cs.toString();
        this.ApproverMail = response.data[0].ApproverMail;
        this.RequestSentOn = response.data[0].RequestSentOn;      
        this.isLoading = false;
        setTimeout(() => { this.open_signoff_successful_Popup() }, 600);
      },
      (error) => {
        console.error('API call failed:', error);
        this.isLoading = false;
      }
    );
  }

  addingbudgetPopup() {
    if(this.summaryDataSource && this.upload_option == 'disable' && this.viewBudget?.length > 1){
  
      this.simpleError_Popup();
      return;
    }
    let ttspath =  localStorage.getItem('tts-path') 
    if ((this.summaryDataSource) && (ttspath != 'BUDGET SIGNOFF')&&this.viewBudget?.length==0) {
      this.uploadingAnotherFile_Popup();
      return;
    }
    this.isLoading = false;
    this.isfileselected = false;
    this.showerrorMessage = false;
    this.fileName = '';
    this.clearError();
    this.modalRef = this.modalService.show(this.addingbudgetTemplate, {
      class: 'modal-dialog-centered budget-upload-width-modal'
    });
    return;
  }

  clearError() {
    this.errorMessage = '';
  }
  movetoBudgetSignOff() {
    this.router.navigate(['/budgetsignoff']);
  }
  clickTrackRequest(){
    this.modalRef.hide();
    this.tbdata.setStorage('uploadedtrackrequest', '1');
    this.router.navigate(['/requestsummary']);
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

  // Test(){
  //   this.open_successPopup();
  // }
  backbutton_Handler() {
    if(this.onlyView == 'onlyView'){
      this.router.navigate(['/budgetsignoff']);
      return;
    }
    if ((this.summaryDataSource && this.detailsDataSource) &&this.viewBudget?.length==0) {
      this.open_deletePopup()
    } else {
      this.router.navigate(['/budgetsignoff']);
    }
  }

  open_deletePopup() {
    this.isLoading = false;
    this.modalRef = this.modalService.show(this.templatefor_deleteTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  sendingForSignOffTemplatePopup() {
    this.isLoading = false;
    this.modalRef = this.modalService.show(this.sendingForSignOffTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  open_signoff_successful_Popup() {
    this.isLoading = false;
    this.modalRef = this.modalService.show(this.signOffsuccessfulTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  uploadingAnotherFile_Popup() {
    this.isLoading = false;
    this.isfileselected = false;
    this.showerrorMessage = false;
    this.fileName = '';
    this.clearError();
    this.modalRef = this.modalService.show(this.uploadingAnotherFileTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  simpleError_Popup() {
    this.modalRef = this.modalService.show(this.simpleErrorModalTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  close1() {
    this.modalRef.hide();
    this.isfileselected = false;
    this.showerrorMessage = false;
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onTriggerMethod(data: any) {
    if(data.pagetitle == 'budgetworking')
    {
      this.defaultApiMethod(data);
    }
    
  }

  // applyFilter(event: Event) {
  //   const filterValue = (event.target as HTMLInputElement).value;
  //   this.dataSource.filter = filterValue.trim().toLowerCase();

  //   if (this.dataSource.paginator) {
  //     this.dataSource.paginator.firstPage();
  //   }
  // }

  // customFilterPredicate() {
  //   return (data: any, filter: string): boolean => {
  //     const filterArray = JSON.parse(filter);
  //     return filterArray.every((filterValue: string) => {
  //       return this.displayedColumnsDetails.some((column: string) => {
  //         const columnValue = data[column];
  //         return columnValue != null && columnValue.toString().toLowerCase().includes(filterValue.toLowerCase());
  //       });
  //     });
  //   };
  // }

  // customFilterPredicate() {
  //   let filterApplyColumns = ['customer_name','bhp_type'];
  //   return (data: any, filter: string): boolean => {
  //     const filterArray = filter.split(',').map(f => f.trim().toLowerCase());
  //     return filterArray.some((filterValue: string) => {
  //       return filterApplyColumns.some((column: string) => {
  //         const columnValue = data[column];
  //         return columnValue !== null && columnValue !== undefined && columnValue.toString().toLowerCase().includes(filterValue);
  //       });
  //     });
  //   };
  // }

  // applyFilter(filterValue: string) {
  //   this.detailsDataSource.filter = filterValue;
  // }

  // customFilterPredicate() {
  //   return (data: any, filter: string): boolean => {
  //     const filterArray = JSON.parse(filter);
  //     return filterArray.every((filterValue: string) => {
  //       return this.summaryDataSource.some((column: string) => {
  //         return data[column].toString().toLowerCase().includes(filterValue);
  //       });
  //     });
  //   };
  // }

  columnHeaderMap = {
    customer_name: 'Account', bhp_type: 'BHP/Non BHP', tts_m1: '% TTS M1',
    tts_m2: '% TTS M2', tts_m3: '% TTS M3', tts_qtr: '% TTS Qtr',
    m1_budget: 'M1 Budget (value in lakhs)', m2_budget: 'M2 Budget (value in lakhs)', m3_budget: 'M3 Budget (value in lakhs)',
    total_budget: 'Total Budget (value in lakhs)', m1_mgp: 'M1 MGP (value in lakhs)', m2_mgp: 'M2 MGP (value in lakhs)',
    m3_mgp: 'M3 MGP(value in lakhs)', total_qgp: 'Total QGP(value in lakhs)'
  };

  exportToCsv() {
    if (this.detailsDataSource) {
      const csvData = this.convertToCSV(this.detailsDataSource.filteredData);
      this.downloadCSV(csvData, 'BudgetSignoff_Working_Report.csv');
    } else {
      console.error("Data source is empty or undefined.");
    }
  }

  // convertToCSV(data: any[]): string {
  //   const headerRow = this.displayedColumnsDetails.map(col => this.columnHeaderMap[col] || col);
  //   const array = [headerRow, ...data.map(item => this.displayedColumnsDetails.map(col => item[col]))];
  //   return array.map(row => row.join(',')).join('\n');
  // }

  convertToCSV(data: any[]): string {
    const header = this.displayedColumnsDetails.map(col => this.escapeCSV(this.detailColumns[col])).join(',');
    const rows = data.map(row => {
      return this.displayedColumnsDetails.map(col => this.escapeCSV(row[col])).join(',');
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

  onPageChange(event: any) {
    // Store the current scroll position
    this.currentScrollTop = this.tableContainer.nativeElement.scrollTop;

    // Delay setting the scroll position to allow the table to update
    setTimeout(() => {
      this.tableContainer.nativeElement.scrollTop = this.currentScrollTop;
    }, 0);
  }

  sortByBhpType(data: any[]): any[] {
    const order = ['BHP', 'NON-BHP', 'ALL'];
    return data.sort((a, b) => order.indexOf(a.bhp_type) - order.indexOf(b.bhp_type));
  }

  sortData(data: any[]): any[] {
    const bhpOrder = ['BHP', 'NON-BHP', 'ALL'];
    return data.sort((a, b) => {
      if (a.customer_name.toLowerCase() < b.customer_name.toLowerCase()) {
        return -1;
      }
      if (a.customer_name.toLowerCase() > b.customer_name.toLowerCase()) {
        return 1;
      }
      return bhpOrder.indexOf(a.bhp_type) - bhpOrder.indexOf(b.bhp_type);
    });
  }


}