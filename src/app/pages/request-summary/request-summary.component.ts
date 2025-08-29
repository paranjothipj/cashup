import { Component, HostListener, OnInit, ViewChild, TemplateRef, ChangeDetectorRef } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { MatTabsModule } from '@angular/material/tabs';
import { Observable } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CommondataService } from 'src/app/services/commondata.service';
import { ApiService } from 'src/app/services/api.service';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { constrainPoint } from '@fullcalendar/core/internal';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomtoastComponent } from 'src/app/services/customtoast/customtoast.component';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
// import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-request-summary',
  templateUrl: './request-summary.component.html',
  styleUrls: ['./request-summary.component.css'],
  standalone: true,
  imports: [MatTableModule, MatTabsModule, MatProgressSpinnerModule, MatFormFieldModule, MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, CommonModule, FormsModule],
})
export class RequestSummaryComponent implements OnInit {
  seletedCVs: any = [  "BHP"]
  fullReject_CV : boolean = false;
  reasonForRejection_CV_Revision : string = '';
  reasonForRejection_Budget_Revision : string = '';
  allRowsSelected: boolean = false;
  is_exceptionValue: any;
  selectedRows: any[] = [];
  rejectingBasepacks: any;
  totalCountofBasepacks_onRequestId: any;
  selectedCountofBasepacks_onRequestId: any;
  selectedRequesteID: any;
  reqAction: any;
  reason: any = '';
  selectedMonth: any;
  selectedQuater: any;
  panelOpenState = false;
  defaultTab: any = 1;
  Showfilter_dataApproved = false;
  withdrawningRequestId: any;
  displayedColumns_forParent: string[] = ['request_id', 'request_type', 'email_id', 'approver_id', 'sub_category', 'csp_segment', 'requested_date', 'action_date', 'reason', 'status', 'action'];
  displayedColumns_forChild: string[] = ['customer_name', 'basepack', 'basepack_desc', 'business_unit', 'sub_category', 'csp_segment', 'quarter', 'month', 'year','exception_type'];
  //displayedColumns_forChild: string[] = ['customer_name', 'basepack', 'basepack_desc', 'business_unit', 'sub_category', 'csp_segment', 'quarter', 'month', 'year','remarks'];
  //displayedColumns_forChild_CV: string[] = ['customer_name', 'small_c', 'qgp', 'm1_mgp', 'm2_mgp', 'm3_mgp', 'm1_rev_mgp', 'm2_rev_mgp', 'm3_rev_mgp','exception_type'];
  displayedColumns_forChild_CV: string[] = [];
  displayedColumns_forChild_Budget_Rev: string[] = [];
  columnDefinitions: any[] = [];
  CVColumnsForPrint: any = [];
  cv_details: any[] = [];
  Budget_RV_details: any[] = [];
  budget_Revision_details: any[] = [];
  budgetDisplayedColumns: string[] = ['csp_bu_name', 'csp_segment', 'bhp_type', 'tts_m1', 'tts_m2', 'tts_m3', 'tts_qtr', 'm1_budget', 'm2_budget', 'm3_budget', 'total_budget', 'm1_mgp', 'm2_mgp', 'm3_mgp', 'total_qgp']
  budget_snapshotColumns: string[] = ['small_c', 'bhp_type', 'tts_m1', 'tts_m2', 'tts_m3', 'tts_qtr', 'm1_budget', 'm2_budget', 'm3_budget', 'total_budget'];
  CV_snapshotColumns: string[] = ['customer_name','small_c', 'bhp_type','gsv_month_ach', 'gsv_qtr_ach', 'btd_month', 'btd_qtr', 'rr_projection_month', 'rr_projection_qtr'];
  snapshotData: string[] = [];
  @ViewChild('budgetrequestSnapshot') requestSnapshot!: TemplateRef<any>;
  @ViewChild('cvRequestSnapshot') cvRequestSnapshot!: TemplateRef<any>;
  @ViewChild('budgetapprovalModal') budgetapprovalModal!: TemplateRef<any>;
  breadCrumbItems: Array<{}>;
  isLoading: boolean = false;
  actionIsLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  dataSourceChild: MatTableDataSource<any>;
  dataSourceForPending: MatTableDataSource<any>;
  dataSourceForApproved: MatTableDataSource<any>;
  dataSourceForWithdraw: MatTableDataSource<any>;
  dataSourceForRejected: MatTableDataSource<any>;
  dataSourceForPending_CV: MatTableDataSource<any>;
  dataSourceForPending_BudgetRevision: MatTableDataSource<any>;
  columnWidths: { [key: string]: number } = {};
  foundIsexpectionHeader: boolean = false;
  CanApprove: any;
  CanCreate: any;
  CanApprove_CV : any;
  CanCreate_CV : any;
  CanApprove_Budget_Revision : any;
  CanCreate_Budget_Revision : any;
  CanApprove_BHP : any;
  CanCreate_BHP : any;
  selectedTabIndex: number = 0;
  approver_hide: boolean = false;
  requester_hide: boolean = false;
  detailsCount: number = 0;
  balanceCount: number = 0;
  reRaiseQuater: string;
  reRaiseMonth: string;
  columnHeaders = {
    customer_name: 'Account',
    basepack: 'Basepack',
    basepack_desc: 'BP Desc',
    business_unit: 'Business Unit',
    sub_category: 'Small C',
    csp_segment: 'CSP Segment',
    quarter: 'Quarter',
    month: 'Month',
    year: 'Year',
    exception_type: 'Remarks'
  }
  bhp_header: any[];
  bhp_details: any[];
  budget_details: [] = []
  filteredHeader: any;
  filteredDetails: any;
  defaultSelected_Rows_Child_Table: any = [];
  visiable_View: any;
  headerCheck: boolean = true;
  calendarApproveRejectData: any;
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('paginatorA') paginatorA: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('paginatorChildA') paginatorChildA: MatPaginator;
  @ViewChild('php_details_pending_paginator') php_details_pending_paginator: MatPaginator;
  @ViewChild('php_details_pending_paginatorCV') php_details_pending_paginatorCV: MatPaginator;
  @ViewChild('php_details_approved_paginator') php_details_approved_paginator: MatPaginator;
  @ViewChild('php_details_rejected_paginator') php_details_rejected_paginator: MatPaginator;
  @ViewChild('php_details_withdraw_paginator') php_details_withdraw_paginator: MatPaginator;
  @ViewChild('paginatorChildR') paginatorChildR: MatPaginator;
  @ViewChild('paginatorChildW') paginatorChildW: MatPaginator;  
  @ViewChild(MatSort) sortChild: MatSort;
  public isCollapsed = true;
  subscription: any;
  toggleView = true;
  currentpageRole: any;
  showApprove: boolean = false;
  showReject: boolean = false;
  showWithdraw: boolean = false;
  showReraise: boolean = false;
  showTooltip: boolean = false;
  showNext: boolean = false;
  getRowSelected: any[] = [];
  OnClickrequestType: any;
  listbudgetsignoffCSPPopup: any;
  listbudgetsignoffCSPSelected: any;
  isApprovedButtonClicked: boolean = false;
  isRejectedButtonClicked: boolean = false;
  isPartialButtonClicked: boolean = false;
  whichButtonClicked: any = '';
  trackingRequest: any;
  modalRef: BsModalRef;
  @ViewChild('withdrawRequestID') withdrawRequestIDTemplate: TemplateRef<any>;
  @ViewChild('reraisingRequestID') reraisingRequestIDTemplate: TemplateRef<any>;
  @ViewChild('approveAllBasepacks') approveAllBasepacksTemplate: TemplateRef<any>;
  @ViewChild('rejectAllBasepacks') rejectAllBasepacksTemplate: TemplateRef<any>;
  @ViewChild('partialApprove') partialApproveTemplate: TemplateRef<any>;
  @ViewChild('budgetapprovalModal') budgetapprovalModalTemplate: TemplateRef<any>;
  @ViewChild('partialFullReject') partialRejectTemplate: TemplateRef<any>;
  @ViewChild('reRaiseRequestBHP') reRaiseRequestBHPTemplate: TemplateRef<any>;
  @ViewChild('handelError_ForReraise') handelError_ForReraiseTemplate: TemplateRef<any>;
  @ViewChild('uploadedsuccessful_ForReraise') uploadedsuccessful_ForReraiseTemplate: TemplateRef<any>;
  @ViewChild('uploadedsuccessful_OnlyForReraise') uploadedsuccessful_OnlyForReraiseTemplate: TemplateRef<any>;
  @ViewChild('cvRevisionApprove') cvRevisionApproveTemplate: TemplateRef<any>;
  @ViewChild('EventCaledarExtensionApprove') EventCaledarExtensionApprove: TemplateRef<any>;
  @ViewChild('budgetRevisionApprove') budgetRevisionApproveTemplate: TemplateRef<any>;
  Res_request_id : any;
  Res_approver_name : any;
  Res_approver_mail_id : any;
  Res_cut_off_date : any;
  Res_totalCount : any;
  Reraise_apiresponse : any;
  apiresponse: any;
  displayMessage_From_API: any;
  requestType = 'P';  
  selectedCspSeqs: any[] = [];
  notSelectedCspSeqs: any[] = [];
  decrease_Or_Increase : any;
  canApproveEventExtension: boolean = false;
  showApproveRejectEventExtension: boolean = false;
  UserRoleId: string=localStorage.getItem('roleid');
  constructor(private api_service: ApiService, private sharedService: ShareMethodService,
    private modalService: BsModalService, private _snackBar: MatSnackBar,
    private file_download: FileDownloadService,
    private route: Router,
    private commonData: CommondataService,
    public dialog: MatDialog,
    public cdr: ChangeDetectorRef
  ) {

  }

  // Toggle row selection
  toggleRowSelection(row: any) {
    row.selected = !row.selected; // Update the selected property
    if (this.OnClickrequestType == 'BHP') {
      const rowKey = { customer_name: row.customer_name, basepack: row.basepack, month: row.month, quarter: row.quarter };
      if (row.selected) {
        if (!this.selectedRows.some(selectedRow => selectedRow.customer_name === row.customer_name && selectedRow.basepack === row.basepack && selectedRow.month === row.month && selectedRow.quarter === row.quarter)) {
         this.selectedRows.push(rowKey);
        }
      } else {       
       // this.selectedRows = this.selectedRows.filter(selectedRow => !(selectedRow.customer_name === row.customer_name && selectedRow.basepack === row.basepack && selectedRow.month === row.month && selectedRow.quarter === row.quarter));
        const index = this.selectedRows.indexOf(row.basepack);
        if (index > -1) { 
          this.selectedRows.splice(index, 1); 
        } else{
          let obj = this.selectedRows.find(x => x.basepack === row.basepack && x.customer_name === row.customer_name && x.month === row.month && x.quarter === row.quarter);
          let objIndex = this.selectedRows.indexOf(obj);
          if (objIndex>-1)
            this.selectedRows.splice(objIndex, 1);
        }  
      }
      this.headerCheck = (this.selectedRows.length === this.detailsCount) ? true : false; 
      this.showNext = this.selectedRows.length !== 0 && this.selectedRows.length !== this.detailsCount;
      this.visiable_View = this.getValuesOfRequestHeader(row.request_id, 'is_active');
      if ((this.selectedRows.length == this.detailsCount) || this.selectedRows.length == 0) { // dont remove need to confirm y check this?
        this.showNext = false;
      } else {
        this.showNext = true;
      }
    }
  }
  initialdata_for_selectedRows() {
    this.selectedRows = this.defaultSelected_Rows_Child_Table;
  }

  checkAllRowsSelection() {
    this.allRowsSelected = this.dataSourceChild.data.every(row => row.selected);
  }

  removeRowFromSelection(row: any) {
    this.getRowSelected = this.getRowSelected.filter(selectedRow =>
      !(selectedRow.basepack === row.basepack &&
        selectedRow.account === row.customer_name &&
        selectedRow.month === row.month &&
        selectedRow.quarter === row.quarter)
    );
  }

  selectAllRows(checked: boolean) {
    this.allRowsSelected = checked;
    this.selectedRows = [];
    this.getRowSelected = [];
    if (this.OnClickrequestType == 'BHP') {
      this.dataSourceChild.data.forEach((row) => {
        row.selected = checked;
        if (checked) {
          this.selectedRows.push({ customer_name: row.customer_name, basepack: row.basepack, month: row.month, quarter: row.quarter });
        }
      });
      //this.headerCheck = checked;
      this.headerCheck = this.selectedRows.length === this.detailsCount;
      this.showNext = this.selectedRows.length !== 0 && (this.selectedRows.length !== this.detailsCount);
      if (this.bhp_details)
        this.rejectingBasepacks = this.bhp_details.length - this.selectedRows.length;
    }
    if (this.OnClickrequestType == 'BUDGET SIGNOFF1') {
      this.dataSourceChild.data.forEach((row) => {
        row.selected = checked;
        if (checked) {
          this.selectedRows.push({ customer_name: row.customer_name, basepack: row.basepack, month: row.month, quarter: row.quarter });
        }
      });
      this.headerCheck = checked;
      this.showNext = this.selectedRows.length !== 0 && this.selectedRows.length !== this.detailsCount;
      this.rejectingBasepacks = this.bhp_details.length - this.selectedRows.length;
    }
  }

  close() {
    this.modalRef.hide();
  }

  ngOnInit() {

    this.getCurrentMonth();
    this.trackingRequest = this.commonData.getStorage('uploadedtrackrequest');
    this.CanApprove = this.api_service.getUserPemission('101', 'canapprove');
    this.CanCreate = this.api_service.getUserPemission('101', 'cancreate');
    this.CanApprove_CV = this.api_service.getUserPemission('119', 'canapprove');
    this.canApproveEventExtension = this.api_service.getUserPemission('125', 'canapprove');
    this.CanCreate_CV = this.api_service.getUserPemission('119', 'cancreate');
    this.CanApprove_Budget_Revision = this.api_service.getUserPemission('107', 'canapprove');
    this.CanCreate_Budget_Revision = this.api_service.getUserPemission('107', 'cancreate');
    this.CanApprove_BHP = this.api_service.getUserPemission('101', 'canapprove');  // bhp 
    this.CanCreate_BHP = this.api_service.getUserPemission('101', 'cancreate');   // bhp
  
    this.showApprove = this.CanApprove ? true : false;
    this.showApproveRejectEventExtension = this.canApproveEventExtension ? true : false;
    this.showReject = this.CanApprove ? true : false;
    this.showWithdraw = this.CanCreate ? true : false;
    this.showReraise = this.CanCreate ? true : false;
    this.showTooltip = this.CanApprove ? true : false;
    this.CanApprove ? this.selectedTabIndex = 1 : this.selectedTabIndex = 0;
    this.dataSource = new MatTableDataSource([]);
    this.dataSourceChild = new MatTableDataSource([]);
    if(this.selectedTabIndex==1){
      this.dataSourceForPending =  new MatTableDataSource([]);
    }else if(this.selectedTabIndex==0){
      this.dataSourceForApproved = new MatTableDataSource([]);
    } else if (this.selectedTabIndex==2){
      this.dataSourceForRejected = new MatTableDataSource([]);
    } else if (this.selectedTabIndex==3){
      this.dataSourceForWithdraw = new MatTableDataSource([]);
    }
    if (this.showWithdraw == true) {
      this.defaultTab = 0;
    } if (this.showApprove == true) {
      this.defaultTab = 1;
    }
    if(this.CanApprove_CV == 0 && this.CanCreate_CV == 1){
      this.defaultTab = 1;
      this.selectedTabIndex = 1
   }
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data){      
        this.selectedQuater = data.quarter;
        this.selectedMonth = data.month;
        if (this.showApprove == true || this.trackingRequest.toString() == '1') {
          // data.requestType = 'P';
          this.requestType = 'P';//dont comment this while pending tab show approved data was showing
          data.requestType = this.requestType;
        } 
        else if ( this.trackingRequest.toString() == '2'){
          this.requestType = 'R';//dont comment this while pending tab show approved data was showing
          data.requestType = this.requestType; 
        } 
        else {
          data.requestType = this.requestType; // Add the requestType to data         
        }
        // data.requestType = 'P';
        this.GetApproval_Data(data);
        this.Showfilter_dataApproved = false;
        if(this.selectedTabIndex==1){
          this.dataSourceForPending =  new MatTableDataSource([]);
        }else if(this.selectedTabIndex==0){
          this.dataSourceForApproved = new MatTableDataSource([]);
        } else if (this.selectedTabIndex==2){
          this.dataSourceForRejected = new MatTableDataSource([]);
        } else if (this.selectedTabIndex==3){
          this.dataSourceForWithdraw = new MatTableDataSource([]);
        }

      }
    });
    this.currentpageRole = localStorage.getItem('bhprole');
    this.visiableButtons(this.currentpageRole);
    if (this.selectedTabIndex == 0) {
      this.requestType = 'A'
    }
    else if (this.selectedTabIndex == 1) {
      this.requestType = 'P'
    } 
    else if (this.selectedTabIndex == 2){
      this.requestType = 'R';
    }
    if (this.commonData.getStorage('uploadedtrackrequest')) {
     // this.selectedTabIndex = 1;
      this.selectedTabIndex = parseInt(this.commonData.getStorage('uploadedtrackrequest'));
      //this.commonData.delStorage('uploadedtrackrequest');
    }
    this.HideorShow();
    if (this.CanApprove) {
      localStorage.setItem('refresh_page', 'P')  //// for cat com we are setting to A
    } else {
      localStorage.setItem('refresh_page', 'A')    ///// for cspbu we are seting to P 
    }
    console.log(this.CanApprove)
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  isTextTooShort(): boolean {
    return this.reasonForRejection_CV_Revision.length < 2;
  }

  downloadSuccessToast(){
    this.modalRef.hide();
    this.file_download.openSnackBar_2("Error file downloaded successfully", 1);
  }

  goToRequestSummary() {
    this.route.navigate(['/requestsummary']);
  }

  preventMultipleAPI_Calls : boolean = false;
  // API Calls on Request Summary Page
  All_Requestshandler(data, type?) {
    this.preventMultipleAPI_Calls = true;
    this.close();
    this.isLoading = true;
    this.actionIsLoading = true;
    if (type == 'approve' || 'reject' || 'withdrawn' && this.reason.length == 0) {
      if (type == 'approve') {  // this will handel the approve
        data = {
          reqId: localStorage.getItem('reqId'),
          is_exception: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          reqAction: 'A',
          userId: localStorage.getItem('userid'),
          role_id: localStorage.getItem('roleid'),
          email_Id: localStorage.getItem('email'),
          uploadedReqType: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          selectedBasePacks: '',  //optional param
          reason: this.reason,              //optional param
          moduleName: this.OnClickrequestType
        }
      }
      if (type == 'reject') {  // this will handel the rejection of request 
        if (this.OnClickrequestType == 'BUDGET SIGNOFF') {
          this.reason = 'rejected';
        }
        data = {
          reqId: localStorage.getItem('reqId'),
          is_exception: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          reqAction: 'R',
          userId: localStorage.getItem('userid'),
          role_id: localStorage.getItem('roleid'),
          email_Id: localStorage.getItem('email'),
          uploadedReqType: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          selectedBasePacks: '',  //optional param
          reason: this.reason,
          moduleName: this.OnClickrequestType
        }
      }
      if (type == 'reject') {  // this will handel the rejection of request 
        if (this.OnClickrequestType == 'CV revision') {
          this.reason = 'rejected';
        }
        data = {
          reqId: localStorage.getItem('reqId'),
          is_exception: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          reqAction: 'R',
          userId: localStorage.getItem('userid'),
          role_id: localStorage.getItem('roleid'),
          email_Id: localStorage.getItem('email'),
          uploadedReqType: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          selectedBasePacks: '',  //optional param
          reason: this.reasonForRejection_CV_Revision,
          moduleName: this.OnClickrequestType
        }
      }
      if (type == 'reject') {  // this will handel the rejection of request 
        if (this.OnClickrequestType == 'BUDGET REVISION') {
          data = {
            reqId: localStorage.getItem('reqId'),
            is_exception: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
            reqAction: 'R',
            userId: localStorage.getItem('userid'),
            role_id: localStorage.getItem('roleid'),
            email_Id: localStorage.getItem('email'),
            uploadedReqType: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
            selectedBasePacks: '',  //optional param
            reason: this.reasonForRejection_Budget_Revision,
            moduleName: this.OnClickrequestType
          }
        }
      }
      if (type == 'withdraw') {
        data = {
          reqId: localStorage.getItem('reqId'),
          is_exception: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          reqAction: 'W',
          userId: localStorage.getItem('userid'),
          role_id: localStorage.getItem('roleid'),
          email_Id: localStorage.getItem('email'),
          uploadedReqType: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
          selectedBasePacks: '',  //optional param
          reason: '',
          moduleName: this.OnClickrequestType
        }
      }
    }
    if (type == 'partialapprove') {  // this will handel the rejection of request 
      if (this.OnClickrequestType == 'CV revision') {
        this.reason = 'rejected';
      }
      data = {
        reqId: localStorage.getItem('reqId'),
        is_exception: localStorage.getItem('isException'),
        reqAction: 'P',
        userId: localStorage.getItem('userid'),
        role_id: localStorage.getItem('roleid'),
        email_Id: localStorage.getItem('email'),
        uploadedReqType: localStorage.getItem('isException'),
        selectedBasePacks: JSON.stringify(this.approving_CV_revision_Array),  //optional param
        reason: this.reasonForRejection_CV_Revision,
        moduleName: this.OnClickrequestType
      }
      if (this.OnClickrequestType == 'BUDGET REVISION') {
        //this.reason = 'rejected';
        data = {
          reqId: localStorage.getItem('reqId'),
          is_exception: localStorage.getItem('isException'),
          reqAction: 'P',
          userId: localStorage.getItem('userid'),
          role_id: localStorage.getItem('roleid'),
          email_Id: localStorage.getItem('email'),
          uploadedReqType: localStorage.getItem('isException'),
          selectedBasePacks: JSON.stringify(this.approving_CV_revision_Array),  //optional param
          reason: this.reasonForRejection_Budget_Revision,
          moduleName: this.OnClickrequestType
        }
      }

    }
    if (this.OnClickrequestType !== 'BUDGET SIGNOFF' && this.reason.length > 0 && type == 'partialapprove') {  // 'partialreject also handel with this
      data = {
        reqId: localStorage.getItem('reqId'),
        is_exception: localStorage.getItem('isException'),
        reqAction: 'P',
        userId: localStorage.getItem('userid'),
        role_id: localStorage.getItem('roleid'),
        email_Id: localStorage.getItem('email'),
        uploadedReqType: localStorage.getItem('isException'),
        selectedBasePacks: JSON.stringify(this.selectedRows),  //optional param
        reason: this.reason,
        moduleName: this.OnClickrequestType
      }
      // data.selectedBasePacks = basepackString;
    }
    if (this.OnClickrequestType == 'BUDGET SIGNOFF' && type == 'partialapprove') {  // 'partialreject also handel with this
      data = {
        reqId: localStorage.getItem('reqId'),
        is_exception: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
        reqAction: 'P',
        userId: localStorage.getItem('userid'),
        role_id: localStorage.getItem('roleid'),
        email_Id: localStorage.getItem('email'),
        uploadedReqType: localStorage.getItem('isException') ? localStorage.getItem('isException') : 0,
        selectedBasePacks: JSON.stringify(this.selectedRows),  //optional param
        reason: 'approvereject',
        moduleName: this.OnClickrequestType
      }
      // const basepackString = data.selectedbasepacksWithAccount.map(item => item.basepack).join(',');
      // data.selectedBasePacks = basepackString;
    }
    if (type == 'reraise') {  // this will handel only reraise 
      if (this.selectedRows.length > 0) {
        data = {
          reqId: localStorage.getItem('reqId'),
          is_exception: localStorage.getItem('isException'),
          reqAction: 'RR',
          userId: localStorage.getItem('userid'),
          role_id: localStorage.getItem('roleid'),
          email_Id: localStorage.getItem('email'),
          uploadedReqType: localStorage.getItem('isException'),
          selectedBasePacks: JSON.stringify(this.selectedRows),
          reason: this.reason,
          moduleName: this.OnClickrequestType
        }
        // const basepackString = data.selectedbasepacksWithAccount.map(item => item.basepack).join(',');
        // data.selectedBasePacks = basepackString;
      } else {  // This will handel the partial reraise 
        data = {
          reqId: localStorage.getItem('reqId'),
          is_exception: localStorage.getItem('isException'),
          reqAction: 'RR',
          userId: localStorage.getItem('userid'),
          role_id: localStorage.getItem('roleid'),
          email_Id: localStorage.getItem('email'),
          uploadedReqType: localStorage.getItem('isException'),
          selectedBasePacks: '',  //optional param
          reason: this.reason,              //optional param
          moduleName: this.OnClickrequestType
        }
      }
    }
    // Calling API for all the requests 
    if(this.reason!=''&&this.reason!=null){
      data.reason =this.reason;
    }
    this.api_service.requestsummary_All_Requesthandler(data).subscribe(
      (response) => {
        this.actionIsLoading = false;
        this.preventMultipleAPI_Calls = false;
        this.modalRef.hide();
        // Handle different reqAction responses
        if(this.OnClickrequestType == 'BUDGET SIGNOFF' ){
          switch (data.reqAction) {
            // case 'W':
            //   this.file_download.openSnackBar_2("Request withdrawn successfully", 1);
            //   this.refreshTable_API_Call('P');
            //   break;
            case 'A':
              this.file_download.openSnackBar_2("Budget approved successfully", 1);
              this.refreshTable_API_Call('P');
              break;
            case 'P':
              this.file_download.openSnackBar_2("Budget partially approved", 1);
              this.refreshTable_API_Call('P');
              break;
            case 'R':
              this.file_download.openSnackBar_2("Budget rejected successfully", 1);
              this.refreshTable_API_Call('P');
              break;
            // case 'RR':
            //   this.file_download.openSnackBar_2("Request re-raised successfully", 1);
            //   this.refreshTable_API_Call('RR');
            //   break;
            default:
              console.log("Unknown reqAction:", this.reqAction);
              break;
          } 
        } else {
          // Handle different reqAction responses
          switch (data.reqAction) {
            case 'W':
              this.file_download.openSnackBar_2("Request withdrawn successfully", 1);
              this.refreshTable_API_Call('P');
              break;
            case 'A':
              this.file_download.openSnackBar_2("Request approved successfully", 1);
              this.refreshTable_API_Call('P');
              break;
            case 'P':
              this.file_download.openSnackBar_2("Request partially approved", 1);
              this.refreshTable_API_Call('P');
              break;
            case 'R':
              this.file_download.openSnackBar_2("Request rejected successfully", 1);
              this.refreshTable_API_Call('P');
              break;
            case 'RR': // need to check approver name
              this.Reraise_apiresponse = response;
              if (this.Reraise_apiresponse&&this.Reraise_apiresponse.data&&this.Reraise_apiresponse.data.request_id){
                this.file_download.openSnackBar_2("Request re-raised successfully", 1);
                this.Res_request_id = this.Reraise_apiresponse.data.request_id;
                this.Res_approver_name = this.Reraise_apiresponse.data.nextApprover;
                this.Res_approver_mail_id = this.Reraise_apiresponse.data.nextApprover;
                this.Res_cut_off_date = this.Reraise_apiresponse.data.cut_off_date;
                this.Res_totalCount = this.Reraise_apiresponse.data.TotalCount;
                this.refreshTable_API_Call('RR');
                setTimeout(()=> this.openReraisePopup(), 500 );
              }             
              break;
            default:
              console.log("Unknown reqAction:", this.reqAction);
              break;
          } 
        }

      },
      (error) => {
        // Handle API call error
        this.modalRef.hide();
        this.isLoading = false;
        this.actionIsLoading = false;

        // Display appropriate error message based on reqAction
        switch (data.reqAction) {
          case 'W':
            this.file_download.openSnackBar_2("Withdraw Request Failed", 2);
            break;
          case 'A':
            this.file_download.openSnackBar_2("Approve Request Failed", 2);
            break;
          case 'R':
            this.file_download.openSnackBar_2("Reject Request Failed", 2);
            break;
          case 'RR':
            this.file_download.openSnackBar_2("Re-raise Request Failed", 2);
            break;
          default:
            console.log("Unknown reqAction:", this.reqAction);
            break;
        }
      },
      () => {
        this.actionIsLoading = false;
        this.isLoading = false; // Ensure loading spinner is turned off in all cases
      }
    );
  }

  createMailToLink(mailid: any, request_id: any) {
    const subject = encodeURIComponent('For the Request Id: ' + request_id);
    return `mailto:${mailid}?subject=${subject}`;
  }
  ChangeNavigation() {
    this.modalRef.hide();
  }
  openReraisePopup(){
     this.modalRef.hide();
     this.modalRef = this.modalService.show(this.uploadedsuccessful_OnlyForReraiseTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  open_CvRevisionApprove(){
    this.reasonForRejection_CV_Revision = '';
    this.modalRef = this.modalService.show(this.cvRevisionApproveTemplate, { 
      class : 'modal-dialog-centered'}
    );
  }

  open_BudgetRevisionApprove(){
    this.reasonForRejection_Budget_Revision = '';
    this.modalRef = this.modalService.show(this.budgetRevisionApproveTemplate, { 
      class : 'modal-dialog-centered'}
    );
  } 

  onReasonChange(value: string) {
    this.reason = value;
  }
  // Api call for Partial approve or Reject && Reraise 
  ApiMethod_for_PA_PR_RR(data) {
    this.isLoading = true;
    data = {}
    data.isException = localStorage.getItem('isException');
    data.reason = this.reason;
    data.selectedbasepacks = JSON.stringify(this.getRowSelected); //this.selectedRows.join(',');
    data.reqId = localStorage.getItem('reqId');
    localStorage.setItem('reqId', this.selectedRequesteID)
    data.reqAction = localStorage.getItem('reqAction');
    data.userId = localStorage.getItem('userid');
    data.role_id = localStorage.getItem('roleid');
    data.email_Id = localStorage.getItem('email');
    data.uploadedReqType = data.isException;
    // this.api_service.requestSummary_PartialApproveOrReject_Partial_Reraise(data).subscribe(
    //   (response) => {
    //     this.modalRef.hide();
    //     // if(this.reqAction == 'P'){
    //       this.file_download.openSnackBar_2("Request Approved Partially",1)  // Call the snack bar toaster here
    //       this.Showfilter_dataApproved = true;
    //       this.selectedRows = [];
    //       // this.cdr.detectChanges();
    //     // }
    //     // if(this.reqAction == 'PR'){
    //     //   this.file_download.openSnackBar_2("Request Rejected Successfully",1)  // Call the snack bar toaster here
    //     // }
    //   },
    //   (error) => {
    //     // Handle login error
    //     this.isLoading = false;
    //     if(data.reqAction == 'P'){
    //       this.modalRef.hide();
    //       this.file_download.openSnackBar_2("Partially Approve Request Failed",2)  // Call the snack bar toaster here
    //     }
    //     if(this.reqAction == 'PR'){
    //       this.file_download.openSnackBar_2("Partially Reject Request Failed",2)  // Call the snack bar toaster here
    //     }
    //     if(this.reqAction == 'RR'){
    //       this.modalRef.hide();
    //       this.file_download.openSnackBar_2("Partially Re-raise Request Failed",2)  // Call the snack bar toaster here
    //     }
    //   }
    // ); 
  }

  withdrawRequestID_(row: any) {
    this.modalRef = this.modalService.show(this.withdrawRequestIDTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  rejectedRequest_Raise() {
    this.modalRef.hide();
    this.modalRef = this.modalService.show(this.reRaiseRequestBHPTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  withdrawRequestID_API() {
    // calling api to withdraw a request
  }

  approveBasepacks() {
    this.modalRef = this.modalService.show(this.partialApproveTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  rejectBasePacks() {
    this.modalRef = this.modalService.show(this.partialRejectTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  rejectBasepacks_API() {
    this.modalRef.hide();
    // calling api to reject basepacks;
  }

  approveAllBasepacks_API() {
    //  callig api to approve all basepacks on request id
    alert('approved All the basepacks')
  }

  partialReject() {
    this.modalRef = this.modalService.show(this.partialRejectTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  pendingTicketPartialApprove() {
    if(this.OnClickrequestType == 'CV REVISION'){
      console.log(this.approving_CV_revision_Array.length)
      this.reasonForRejection_CV_Revision = '';
      this.modalRef = this.modalService.show(this.cvRevisionApproveTemplate, {
        class: 'modal-dialog-centered custom-width-modal'
      });
      return;
    }
    if(this.OnClickrequestType == 'BUDGET REVISION'){
      this.reasonForRejection_Budget_Revision = '';
      this.modalRef = this.modalService.show(this.budgetRevisionApproveTemplate, {
        class: 'modal-dialog-centered custom-width-modal'
      });
      return;
    }
    if (this.OnClickrequestType == 'BUDGET SIGNOFF') {
      this.whichButtonClicked = 'Partial';
      this.modalRef = this.modalService.show(this.budgetapprovalModalTemplate, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    } else {
      this.modalRef = this.modalService.show(this.partialApproveTemplate, {
        class: 'modal-dialog-centered'
      });
    }
  }

  rejectedTicketPartialReraise() {
    // this.getCountDetails(this.selectedRequesteID);
    if (this.selectedRows.length == this.detailsCount) {
      this.rejected_Request_Reraise({});
      return;
    }
    this.modalRef = this.modalService.show(this.reraisingRequestIDTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  visiableButtons(userRole: any) {
    if (this.currentpageRole == 'catcom') {
      this.showApprove = true;
      this.showReject = true;
      this.showReraise = false;
      this.showWithdraw = false;
    }
    if (this.currentpageRole == 'cspbu') {
      this.showApprove = false;
      this.showReject = false;
      this.showReraise = true;
      this.showWithdraw = true;
    }
  } 
  onTabChange(event: any): void {
    this.Showfilter_dataApproved = false;
    this.disableButtons_CV = false;
    this.showNext = false;
    this.selectedRows = [];
    switch (event.index) {
      case 0:
        this.requestType = 'A';
        this.dataSourceForApproved = new MatTableDataSource([]);
        this.dataSourceForApproved.paginator = this.php_details_approved_paginator;       
        break;
      case 1:
        this.requestType = 'P';
        this.dataSourceForPending = new MatTableDataSource([]);
        this.dataSourceForPending.paginator = this.php_details_pending_paginator;
        //console.log(this.dataSourceForPending)
        break;
      case 2:
        this.requestType = 'R';
        this.dataSourceForRejected = new MatTableDataSource([]);
        this.dataSourceForRejected.paginator = this.php_details_rejected_paginator;
        break;
      case 3:
        this.requestType = 'W';
        this.dataSourceForWithdraw = new MatTableDataSource([]);
        this.dataSourceForWithdraw.paginator = this.php_details_withdraw_paginator;
        break;
      default:
        break;
    }
    const data = {
      quarter: this.selectedQuater,
      month: this.selectedMonth,
      requestType: this.requestType
    };
    this.GetApproval_Data(data);
    localStorage.setItem('refresh_page', this.requestType);
    this.commonData.delStorage('uploadedtrackrequest');
  }

  refreshTable_API_Call(reqTyp: any) {
    this.Showfilter_dataApproved = false;
    this.showNext = false;
    this.selectedRows = [];
    this.selectedTabIndex = 1;
    const data = {
      quarter: this.selectedQuater,
      month: this.selectedMonth,
      requestType: reqTyp
    };
    this.disableButtons_CV = false;
    this.GetApproval_Data(data);
    this.cdr.detectChanges();
  }
  GetApproval_Data(data: any): void {
    this.isLoading = true;

    if(this.CanCreate_CV == 1 && this.CanApprove == 0){
       data.requestType = 'P';
    }
    if (this.selectedTabIndex==0){
      data.requestType = 'A';
    } else if (this.selectedTabIndex==1){
      data.requestType = 'P';
    }
    else if (this.selectedTabIndex==2){
      data.requestType = 'R';
    }
    else if (this.selectedTabIndex==3){
      data.requestType = 'W';
    }
    // if(this.trackingRequest == 1 || this.trackingRequest == '1'){
    //    data.requestType = 'P';
    //    setTimeout(()=> this.trackingRequest = 0, 200 )

    // }
    this.api_service.method_get_request_summary(data).subscribe(
      (response: any) => {
        this.displayMessage_From_API = '';
        if (response.messageCode == '200') {
          this.apiresponse = response;
          this.bhp_header = response.data.bhp_header;
          //this.bhp_details = response.data.bhp_details;//need to check why commeting
          if (this.bhp_header == null) {

            if (data.requestType === 'P') this.displayMessage_From_API = "No more pending requests";
            if (data.requestType === 'A') this.displayMessage_From_API = "No requests approved";
            if (data.requestType === 'R') this.displayMessage_From_API = "No rejected requests";
            if (data.requestType === 'W') this.displayMessage_From_API = "No withdrawn requests";
            return;
          }
          if (response.data.bhp_header){
            this.dataSource = new MatTableDataSource(this.bhp_header);
            this.dataSource.data = [...this.bhp_header];
            this.dataSource.filterPredicate = this.customFilterPredicate_P();
            this.dataSource.paginator = this.paginatorA;
            this.dataSource.sort = this.sort;
            this.cdr.detectChanges();
          }else{
            this.dataSource = new MatTableDataSource([]);
          }
         

          // this.dataSourceChild = new MatTableDataSource(this.bhp_details);
          // this.dataSourceChild.data = [...this.bhp_details];
          // this.dataSourceChild.filterPredicate = this.customFilterPredicate_C();
          // this.dataSourceChild.paginator = this.paginatorChild;
          // this.dataSourceChild.sort = this.sortChild;

          this.isLoading = false;
        }
        if (response.messageCode != '200') {
          this.isLoading = false;
          this.dataSource = new MatTableDataSource();
          // this.dataSourceChild = new MatTableDataSource();
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          // this.dataSourceChild.paginator = this.paginatorChild;
          // this.dataSourceChild.sort = this.sortChild;
          if (response.data == null) {
            if (data.requestType === 'P') this.displayMessage_From_API = "No more pending requests";
            if (data.requestType === 'A') this.displayMessage_From_API = "No requests approved";
            if (data.requestType === 'R') this.displayMessage_From_API = "No rejected requests";
            if (data.requestType === 'W') this.displayMessage_From_API = "No withdrawn requests";
            //  this.displayMessage_From_API = response['message'];
            return;
          }
        }
        this.isLoading = false;
      },
      (error) => {
        console.error('Request failed:', error);
        this.isLoading = false;
      }
    );
  }

  async getRequestDetails(request_id, request_type) {
    this.OnClickrequestType = request_type.toUpperCase();
    try {
      let data = { 'request_id': request_id, 'reqType': this.requestType }
      const response: any = await this.api_service.method_get_request_details(data).toPromise();
      if (response) {
        this.displayMessage_From_API = '';
        if (response.messageCode == '200') {
          this.apiresponse = response;         
          // if(this.OnClickrequestType == 'CV REVISION'){
          //   this.cv_details = response.data.details;
          //   this.dataSourceForPending_CV = new MatTableDataSource(this.cv_details);
          //   this.dataSourceForPending_CV.data = this.cv_details;
          //   this.dataSourceForPending.paginator = this.php_details_pending_paginatorCV;

          // }
          if (this.OnClickrequestType === 'CV REVISION') {
            if(this.selectedTabIndex == 0 || this.selectedTabIndex == 2 ){
              this.removeCheckboxKey(response);
            }
            this.cv_details = response.data.details;
            // Parse the column headers and column key from the response
            const columnHeaders = JSON.parse(response.data.column_headers);
            const columnKeys = JSON.parse(response.data.column_key);
          
            // Ensure rr_projection_qtr and rr_projection_month are mapped to correct labels
            columnHeaders.rr_projection_qtr = 'RR projection qtr';
            columnHeaders.rr_projection_month = 'RR projection month';
          
            // Create the CVColumnsForPrint with correct mappings
            this.CVColumnsForPrint = { ...columnHeaders };
            delete this.CVColumnsForPrint.checkbox;
          
            if (this.CVColumnsForPrint.account) {
              const customerNameValue = this.CVColumnsForPrint.account;
              delete this.CVColumnsForPrint.account;
              this.CVColumnsForPrint.customer_name = 'Account';
            }
          
            // Dynamically create column definitions based on the parsed column key order
            this.columnDefinitions = columnKeys.map((key) => {
              let dataKey = key;
          
              // Adjust key mapping if necessary
              if (key === 'account') dataKey = 'customer_name';
          
              return {
                columnDef: key,
                header: columnHeaders[key] || key,  // Use columnHeaders mapping or fallback to the key itself
                cell: (row: any) => `${row[dataKey] === null || row[dataKey] === undefined ? '-' : row[dataKey]}`,
              };
            });
            // Set displayed columns
            this.displayedColumns_forChild_CV = columnKeys;
            // Set data source
            this.dataSourceForPending_CV = new MatTableDataSource(this.cv_details);
            this.dataSourceForPending_CV.paginator = this.php_details_pending_paginatorCV;
            this.initializeCheckedRows(response.data.details);  // Handles checkbox logic
          }
          if (this.OnClickrequestType === 'EVENT EXTENSION') {
            if(this.selectedTabIndex == 0 || this.selectedTabIndex == 2 ){
              this.removeCheckboxKey(response);
            }
            this.cv_details = response.data.details;
            const columnHeaders = JSON.parse(response.data.column_headers);
            const columnKeys = JSON.parse(response.data.column_key);  
            this.CVColumnsForPrint = { ...columnHeaders };
            this.columnDefinitions = columnKeys.map((key) => {
              let dataKey = key;
              return {
                columnDef: key,
                header: columnHeaders[key] || key,  // Use columnHeaders mapping or fallback to the key itself
                cell: (row: any) => `${row[dataKey] === null || row[dataKey] === undefined ? '-' : row[dataKey]}`,
              };
            });
            // Set displayed columns
            this.displayedColumns_forChild_CV = columnKeys;
            // Set data source
            this.dataSourceForPending_CV = new MatTableDataSource(this.cv_details);
            this.dataSourceForPending_CV.paginator = this.php_details_pending_paginatorCV;
            // this.initializeCheckedRows(response.data.details);  // Handles checkbox logic
          }
          if ((this.OnClickrequestType === 'BUDGET REVISION') || (this.OnClickrequestType === 'Budget Revision')) {
            if(this.selectedTabIndex == 0 || this.selectedTabIndex == 2 ){
              this.removeCheckboxKey(response);
            }
            this.Budget_RV_details = response.data.details;
          
            // Parse the column headers and column key from the response
            const columnHeaders = JSON.parse(response.data.column_headers);
            const columnKeys = JSON.parse(response.data.column_key);
          
            // Ensure rr_projection_qtr and rr_projection_month are mapped to correct labels
            columnHeaders.rr_projection_qtr = 'RR projection qtr';
            columnHeaders.rr_projection_month = 'RR projection month';
          
            // Create the CVColumnsForPrint with correct mappings
            this.CVColumnsForPrint = { ...columnHeaders };
            delete this.CVColumnsForPrint.checkbox;
          
            if (this.CVColumnsForPrint.account) {
              const customerNameValue = this.CVColumnsForPrint.account;
              delete this.CVColumnsForPrint.account;
              this.CVColumnsForPrint.customer_name = 'Account';
            }
          
            // Dynamically create column definitions based on the parsed column key order
            this.columnDefinitions = columnKeys.map((key) => {
              let dataKey = key;
          
              // Adjust key mapping if necessary
              if (key === 'account') dataKey = 'customer_name';
          
              return {
                columnDef: key,
                header: columnHeaders[key] || key,  // Use columnHeaders mapping or fallback to the key itself
                cell: (row: any) => `${row[dataKey] === null || row[dataKey] === undefined ? '-' : row[dataKey]}`,
              };
            });
          
            // Set displayed columns
            this.displayedColumns_forChild_Budget_Rev = columnKeys;
          
            // Set data source
            this.dataSourceForPending_BudgetRevision = new MatTableDataSource(this.Budget_RV_details);
            this.dataSourceForPending_BudgetRevision.paginator = this.php_details_pending_paginatorCV;
          
            this.initializeCheckedRows(response.data.details);  // Handles checkbox logic
          }
          
        
          if (request_type.toUpperCase() == 'BHP') {
            this.showNext = true;
            this.bhp_details = response.data.bhp_details;
            if (this.bhp_details == null || this.bhp_header == null) {
              this.displayMessage_From_API = response['message'];
              return;
            }
          }
          if (request_type.toUpperCase() == 'BUDGET SIGNOFF') {
            this.bhp_details = this.apiresponse.data.details.result
            // this.budget_details = this.apiresponse.data.details.result
            this.listbudgetsignoffCSPPopup = this.apiresponse.data.csp_details;
            const sortOrder: Record<string, number> = {
              "BHP": 0,
              "Non-BHP": 1,
              "ALL": 2
            };
            this.budget_details = this.apiresponse.data.details.result;           
            // .map(request => ({
            //   ...request,
            //   data: request.data.sort((a, b) => this.customSort(a.bhp_type, b.bhp_type))
            // }));
            // this.selectedRows = this.budget_details.map(request => request.request_id);
            this.snapshotData = this.apiresponse.data.snapshot;//.sort(this.customSortGen)
            // this.selectedRows = this.apiresponse.data.csp_details.map(detail => ({
            //   c_request_id: detail.c_request_id,
            //   csp_seq: detail.csp_seq,
            //   nu: detail.nu
            // }));
            this.showNext = false;
            // this.updateCspSeqs();
            // this.snapshotData = this.apiresponse.data.snapshot
          }
        //   this.bhp_details = this.bhp_details.map(obj => {
        //     if (obj.exception_type ==null) {
        //         return { ...obj, exception_type: "Add" };
        //     }
        //     return obj;
        // });
          // this.foundIsexpectionHeader = this.bhp_details.some(el => el.exception_type !=null);
          // if (!this.foundIsexpectionHeader){
          //   this.displayedColumns_forChild.pop();
          // }
          // if (this.foundIsexpectionHeader && (this.displayedColumns_forChild.indexOf('exception_type')<0)){
          //   this.displayedColumns_forChild.push('exception_type');
          // }
          
          // checking the bhp_details[0] value if not null only we are allowing to enter, done this because consle error
          try {          

            if (this.bhp_details&&(this.bhp_details[0] != null) && (this.bhp_details[0] != undefined)) {
              if(this.bhp_details[0] && this.bhp_details[0]['exception_type'] == null)
                {
                  this.foundIsexpectionHeader = false;
                  this.reRaiseQuater = this.bhp_details[0].quarter;
                  this.reRaiseMonth = this.bhp_details[0].month;
                }
                else{
                  this.foundIsexpectionHeader = true;
                  this.reRaiseQuater = this.bhp_details[0].quarter;
                  this.reRaiseMonth = this.bhp_details[0].month;
                }
            }
          } catch (error) {
            console.warn(error)
          }

          this.dataSourceChild = new MatTableDataSource(this.bhp_details);
         // this.dataSourceChild.data = [...this.bhp_details];
          if(this.selectedTabIndex ==1){
            this.dataSourceForPending = new MatTableDataSource(this.bhp_details);
            this.dataSourceForPending.data = this.bhp_details;
            this.dataSourceForPending.paginator = this.php_details_pending_paginator;
            this.dataSourceForPending.filterPredicate = this.customFilterPredicate_C();
          } else if(this.selectedTabIndex==0){
            this.dataSourceForApproved = new MatTableDataSource(this.bhp_details);
            this.dataSourceForApproved.data = this.bhp_details;
            this.dataSourceForApproved.paginator = this.php_details_approved_paginator;
            this.dataSourceForApproved.filterPredicate = this.customFilterPredicate_C();
          }else if (this.selectedTabIndex==2){
            this.dataSourceForRejected = new MatTableDataSource(this.bhp_details);
            this.dataSourceForRejected.data = this.bhp_details;
            this.dataSourceForRejected.paginator = this.php_details_approved_paginator;
            this.dataSourceForRejected.filterPredicate = this.customFilterPredicate_C();
          }else if(this.selectedTabIndex==3){          
            this.dataSourceForWithdraw = new MatTableDataSource(this.bhp_details);
            this.dataSourceForWithdraw.data = this.bhp_details;
            this.dataSourceForWithdraw.paginator = this.php_details_withdraw_paginator;
            this.dataSourceForWithdraw.filterPredicate = this.customFilterPredicate_C();
          }
          this.dataSourceChild.filterPredicate = this.customFilterPredicate_C();
          //this.dataSourceChild.paginator = this.paginatorChild;
          this.dataSourceChild.sort = this.sortChild;
          if (request_type.toUpperCase() == "BHP") {
            this.filterDetailsByRequestId(request_id);
            this.getCountDetails(request_id);
            this.selectAllRows(true);
          }
          if (request_type.toUpperCase() == "BUDGET SIGNOFF") {
            this.filterDetailsByRequestId(request_id);
            this.getCountDetails(request_id);
            // this.selectAllRows(true);
          }

        }
        if (response.messageCode != '200') {
          this.dataSource = new MatTableDataSource();
          this.dataSourceChild = new MatTableDataSource();
          if (this.selectedTabIndex ==1){
            this.dataSourceForPending=  new MatTableDataSource();
            this.dataSourceForPending.paginator= this.php_details_pending_paginator;
          }else if(this.selectedTabIndex==0){
            this.dataSourceForApproved = new MatTableDataSource();
            this.dataSourceForApproved.paginator = this.php_details_approved_paginator;           
          } else if (this.selectedTabIndex==2){
            this.dataSourceForRejected = new MatTableDataSource();
            this.dataSourceForRejected.paginator = this.php_details_rejected_paginator; 
          }else if(this.selectedTabIndex==3){          
            this.dataSourceForWithdraw = new MatTableDataSource();
            this.dataSourceForWithdraw.paginator = this.php_details_withdraw_paginator;
          }
          this.dataSourceChild.paginator = this.paginatorChildA;
          this.dataSourceChild.sort = this.sortChild;
          if (response.data == null) {
            if (request_type === 'P') this.displayMessage_From_API = "No more pending requests";
            if (request_type === 'A') this.displayMessage_From_API = "No requests approved";
            if (request_type === 'R') this.displayMessage_From_API = "No rejected requests";
            if (request_type === 'W') this.displayMessage_From_API = "No withdrawn requests";
            return;
          }
        }
      }


    }
    catch (error) {
      console.error('Error fetching data:', error);
    }

  }

    // Method to remove the checkbox key
    removeCheckboxKey(data: any) {
      // Remove checkbox from column headers if it exists
      if (data.data.column_headers) {
        delete data.data.column_headers["checkbox"];
      }
  
      // Parse column_key array, remove checkbox, and stringify it again
      if (data.data.column_key) {
        data.data.column_key = JSON.parse(data.data.column_key).filter((key: string) => key !== "checkbox");
        data.data.column_key = JSON.stringify(data.data.column_key);
      }
  
      // Remove checkbox key from each item in the details array
      if (data.data.details && Array.isArray(data.data.details)) {
        data.data.details = data.data.details.map((item: any) => {
          const { checkbox, ...rest } = item; // Destructure to exclude checkbox
          return rest;
        });
      }
  
      return data;
    }

  getHeaderLabel(key: string): string {
    const labelMap = {
      'customer_name': 'Account',
      'small_c': 'Small C',
    };
    return labelMap[key] || key.replace(/_/g, ' ').toUpperCase(); // Default transformation
  }

  filterfor_ParentTable(filterValue: any) {
    const filterArray = filterValue.split(',').map(value => value.trim().toLowerCase());
    this.dataSource.filter = JSON.stringify(filterArray);
  }

  filterfor_ChildTable_CV(filterValue : any){
    if (this.OnClickrequestType === 'Budget REVISION' && filterValue.length > 1) {
      const filterArray_forCV_Revision = filterValue.toLowerCase().split(',').map(value => value.trim().toLowerCase());
      this.dataSourceForPending_BudgetRevision.filter = JSON.stringify(filterArray_forCV_Revision);
      return;
    }
    if (this.OnClickrequestType === 'CV REVISION' && filterValue.length > 1) {
      const filterArray_forCV_Revision = filterValue.toLowerCase().split(',').map(value => value.trim().toLowerCase());
      this.dataSourceForPending_CV.filter = JSON.stringify(filterArray_forCV_Revision);
      //console.log(this.dataSourceForPending_CV, "length", filterValue)
    } else {
      this.dataSourceForPending_CV = new MatTableDataSource(this.cv_details);
      this.dataSourceForPending_CV.paginator = this.php_details_pending_paginatorCV;
    }
  }

    // Initialize selected rows array (if needed for multiple selection)
  selectedRows_CV: any[] = [];

  // Toggle single row selection
  toggleRowSelection_CV(row: any) {
    row.selected = !row.selected;
    if (row.selected) {
      this.selectedRows_CV.push(row);
    } else {
      this.selectedRows = this.selectedRows.filter((r) => r !== row);
    }
  }

  // Toggle select all rows
  toggleSelectAll(event: any) {
    const checked = event.checked;
    this.dataSourceForPending_CV.data.forEach((row: any) => {
      row.selected = checked;
      if (checked) {
        if (!this.selectedRows.includes(row)) {
          this.selectedRows.push(row);
        }
      } else {
        this.selectedRows = [];
      }
    });
  }
  
  currentMonth : string;
  getCurrentMonth() {
    this.currentMonth = new Date().toLocaleString('default', { month: 'long' }); // Get full month name
    //console.log('Current Month:', this.currentMonth); // Log the month name (e.g., "October")
  }

  filterfor_ChildTable(filterValue: any) {
    const filterArray = filterValue.toLowerCase().split(',').map(value => value.trim().toLowerCase());
    if (this.selectedTabIndex == 1){      
      this.dataSourceForPending.filter = JSON.stringify(filterArray);
    }else if(this.selectedTabIndex==0){
      this.dataSourceForApproved.filter = JSON.stringify(filterArray);    
    }else if (this.selectedTabIndex==2){
      this.dataSourceForRejected.filter = JSON.stringify(filterArray); 
    }else if (this.selectedTabIndex==3){
      this.dataSourceForWithdraw.filter = JSON.stringify(filterArray);
    }
    else {
      const filterArray = filterValue.toLowerCase().split(',').map(value => value.trim().toLowerCase());
      this.dataSourceChild.filter = JSON.stringify(filterArray);
    }  
  }

  // Pending Request's we are withdrawing Method before Approved
  async pending_Request_Withdraw(filterValue: any) {
    this.whichButtonClicked = 'Withdraw';
    await this.getRequestDetails(filterValue['request_id'], filterValue['request_type']);
    this.is_exceptionValue = filterValue['is_exception'];
    this.selectedRequesteID = filterValue.request_id;
    this.reqAction = 'W';
    localStorage.setItem('reqAction', this.reqAction);
    localStorage.setItem('reqId', filterValue.request_id);
    localStorage.setItem('isException', filterValue.is_exception);
    this.getCountDetails(this.selectedRequesteID);
    this.withdrawningRequestId = filterValue.request_id;
    this.modalRef = this.modalService.show(this.withdrawRequestIDTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  // Pending Request's we Approving Method 
  async pending_Request_Approve(filterValue: any) {
    this.getCurrentMonth();
    console.log(filterValue,"===", this.OnClickrequestType)
    this.whichButtonClicked = 'Approve';
    
    if(!this.listbudgetsignoffCSPPopup && filterValue['request_type'].toUpperCase() == 'BUDGET SIGNOFF')
      {
        await this.getRequestDetails(filterValue['request_id'], filterValue['request_type']);
      }
      else {
        await this.getRequestDetails(filterValue['request_id'], filterValue['request_type']);
      }
    this.is_exceptionValue = filterValue['is_exception'];
    this.selectedRequesteID = filterValue['request_id'];
    this.reqAction = 'A';
    localStorage.setItem('reqAction', this.reqAction);
    localStorage.setItem('reqId', filterValue.request_id);
    localStorage.setItem('isException', filterValue.is_exception);
    this.getCountDetails(this.selectedRequesteID);
    if (filterValue.request_type.toUpperCase() == 'BHP') {      
      this.modalRef = this.modalService.show(this.approveAllBasepacksTemplate, {
        class: 'modal-dialog-centered'
      });
    }
    if (filterValue.request_type.toUpperCase() == 'BUDGET SIGNOFF') {
      this.modalRef = this.modalService.show(this.budgetapprovalModal, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }
    if (filterValue.request_type.toUpperCase() == 'CV REVISION') {
      this.decrease_Or_Increase = filterValue.cv_revision; 
      // increse case 1 
      // decrease case 2
      if(this.approving_CV_revision_Array.length > 1){
        this.fullReject_CV = false;
      } else {
        this.fullReject_CV = true;
      }
      this.reasonForRejection_CV_Revision = '';
      this.modalRef = this.modalService.show(this.cvRevisionApproveTemplate, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }
    if (filterValue.request_type.toUpperCase() == 'BUDGET REVISION') {
      //this.decrease_Or_Increase = filterValue.cv_revision; 
      // increse case 1 
      // decrease case 2
      if(this.approving_Budget_revision_Array.length > 1){
        this.fullReject_CV = false;
      } else {
        this.fullReject_CV = true;
      }
      this.reasonForRejection_Budget_Revision = '';
      this.modalRef = this.modalService.show(this.budgetRevisionApproveTemplate, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }

    if (filterValue.request_type.toUpperCase() == 'EVENT EXTENSION') {
      this.calendarApproveRejectData = filterValue;
      this.reasonForRejection_CV_Revision ='';
      this.modalRef = this.modalService.show(this.EventCaledarExtensionApprove, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }

  }

  // Pending Request's we Reject Method 
  async pending_Request_Reject(filterValue: any) {
    this.whichButtonClicked = 'Reject';
    if(!this.listbudgetsignoffCSPPopup && filterValue['request_type'].toUpperCase() == 'BUDGET SIGNOFF')
    {
      await this.getRequestDetails(filterValue['request_id'], filterValue['request_type']);
    }    
    else {
      await this.getRequestDetails(filterValue['request_id'], filterValue['request_type']);
    }
    this.reason = '';
    this.is_exceptionValue = filterValue['is_exception'];
    this.selectedRequesteID = filterValue.request_id;
    this.reqAction = 'R';
    localStorage.setItem('reqAction', this.reqAction);
    localStorage.setItem('reqId', filterValue.request_id);
    localStorage.setItem('isException', filterValue.is_exception);
    this.getCountDetails(this.selectedRequesteID);
    if (filterValue.request_type.toUpperCase() == 'BHP') {    
      this.modalRef = this.modalService.show(this.partialRejectTemplate, {
        class: 'modal-dialog-centered'
      });
    }
    if ( filterValue.request_type.toUpperCase() == 'BUDGET SIGNOFF') {
      this.modalRef = this.modalService.show(this.budgetapprovalModal, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }
    if (filterValue.request_type.toUpperCase() == 'CV REVISION') {
      this.decrease_Or_Increase = filterValue.cv_revision; 
      // increse case 1 
      // decrease case 2
      if(this.approving_CV_revision_Array.length > 1){
        this.fullReject_CV = true;
      } else {
        this.fullReject_CV = false;
      }
      this.reasonForRejection_CV_Revision = '';
      this.modalRef = this.modalService.show(this.cvRevisionApproveTemplate, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }
    if (filterValue.request_type.toUpperCase() == 'EVENT EXTENSION') {
      this.calendarApproveRejectData = filterValue;
      this.reasonForRejection_CV_Revision ='';
      this.modalRef = this.modalService.show(this.EventCaledarExtensionApprove, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }
    if (filterValue.request_type.toUpperCase() == 'BUDGET REVISION') {
      //this.decrease_Or_Increase = filterValue.cv_revision; 
      // increse case 1 
      // decrease case 2
      if(this.approving_Budget_revision_Array.length > 1){
        this.fullReject_CV = true;
      } else {
        this.fullReject_CV = false;
      }
      this.reasonForRejection_Budget_Revision = '';
      this.modalRef = this.modalService.show(this.budgetRevisionApproveTemplate, {
        class: 'modal-dialog-centered custom-width-modal'
      });
    }
  }

  // Rejected Tickets we are Re-Raising 
  async rejected_Request_Reraise(filterValue: any) {
    await this.getRequestDetails(filterValue['request_id'], filterValue['request_type']);
    this.is_exceptionValue = filterValue['is_exception'];
    this.selectedRequesteID = filterValue.request_id;
    this.getCountDetails(this.selectedRequesteID);
    this.reqAction = 'RR';
    localStorage.setItem('reqId', filterValue.request_id);
    localStorage.setItem('isException', filterValue.is_exception);
    localStorage.setItem('reqAction', this.reqAction);
    this.modalRef = this.modalService.show(this.reraisingRequestIDTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  // We are Withdrawing Pending Requests 
  withdraw_PendingRequest(filterValue: any) {
    this.getRequestDetails(filterValue['request_id'], filterValue['request_type']);
    this.selectedRequesteID = filterValue.request_id;
    this.reqAction = 'W';
    this.modalRef = this.modalService.show(this.reraisingRequestIDTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  filterDetailsByRequestId(requestId: string): any[] {
    if (this.bhp_details) {
      return this.bhp_details.filter(detail => detail.request_id == requestId);
    }
  }

  // For all the filter methods on view button Click 
  async applyFilterForParent_View(filterValue: any, reqType: string) {
    await this.getRequestDetails(filterValue.request_id, filterValue.request_type);
    localStorage.setItem('reqId', filterValue.request_id);
    if(this.OnClickrequestType == 'CV Revision'){
      this.disableButtons_CV = false;
    }
    if (this.OnClickrequestType == 'BHP' || 'BUDGET SIGNOFF1') {
      this.visiable_View = this.getValuesOfRequestHeader(filterValue.request_id, 'is_active');
      if (this.visiable_View == 0) {
        this.showNext = true;
      } else {
        this.showNext = false;
      }
      this.filterfor_ParentTable(filterValue.request_id);
      this.filterfor_ChildTable(filterValue.request_id);
      const filteredDatachildTable = this.filterDetailsByRequestId(filterValue.request_id);
      if (filteredDatachildTable == null || undefined || '') {

      }
      this.getCountDetails(filterValue.request_id);
      this.dataSourceChild = new MatTableDataSource(filteredDatachildTable);
      if (this.selectedTabIndex ==1){
        this.dataSourceForPending = new MatTableDataSource(filteredDatachildTable);
        this.dataSourceForPending.paginator = this.php_details_pending_paginator;
        this.dataSourceForPending.filterPredicate = this.customFilterPredicate_C();
      }else if(this.selectedTabIndex==0){
        this.dataSourceForApproved = new MatTableDataSource(filteredDatachildTable);
        this.dataSourceForApproved.paginator = this.php_details_approved_paginator;
        this.dataSourceForApproved.filterPredicate = this.customFilterPredicate_C();
      } else if (this.selectedTabIndex==2){
        this.dataSourceForRejected = new MatTableDataSource(filteredDatachildTable);
        this.dataSourceForRejected.paginator = this.php_details_rejected_paginator;
        this.dataSourceForRejected.filterPredicate = this.customFilterPredicate_C();
      } else if(this.selectedTabIndex==3){          
        this.dataSourceForWithdraw = new MatTableDataSource(filteredDatachildTable);
        this.dataSourceForWithdraw.paginator = this.php_details_withdraw_paginator;
        this.dataSourceForWithdraw.filterPredicate = this.customFilterPredicate_C();
      }
      this.dataSourceChild.filterPredicate = this.customFilterPredicate_C();
      this.dataSourceChild.sort = this.sort;
      this.defaultSelected_Rows_Child_Table = this.dataSourceChild.data;//.map(row => row.basepack);
      this.toggleView = !this.toggleView
      this.Showfilter_dataApproved = !this.Showfilter_dataApproved;
      localStorage.setItem('reqId', filterValue.request_id);
      localStorage.setItem('reqAction', reqType);
      let headerDetails = this.bhp_header.find(header => header.request_id === filterValue.request_id);
      localStorage.setItem('isException', headerDetails['is_exception']);
      this.dataSourceChild.paginator = this.paginatorChildA;
      if (reqType == 'RR') {
        this.selectAllRows(true);
        this.initialdata_for_selectedRows();
      }
    }

    if (this.OnClickrequestType == 'BUDGET SIGNOFF') {
      this.visiable_View = this.getValuesOfRequestHeader(filterValue.request_id, 'is_active');
      if (this.visiable_View == 0) {
        this.showNext = true;
      } else {
        this.showNext = false;
      }
      this.getCountDetails(filterValue.request_id);
      localStorage.setItem('reqId', filterValue.request_id);
      localStorage.setItem('reqAction', reqType);
      let headerDetails = this.bhp_header.find(header => header.request_id === filterValue.request_id)
      //sessionStorage.setItem('isException',headerDetails['is_exception']);
      localStorage.setItem('isException', headerDetails['is_exception']);
    }
  }

  applyFilterForParent_Hide(id? : any, reqtype? : any, cv_rev? : any) {
    if(reqtype == 'CV Revision' && cv_rev){
      this.decrease_Or_Increase = cv_rev ;
    }
    if(reqtype == 'CV Revision'){
      this.disableButtons_CV = false;
    }
    this.toggleView = !this.toggleView;
    if (this.selectedTabIndex==1){
      this.dataSourceForPending = new MatTableDataSource([]);
      this.dataSourceForPending.paginator = this.php_details_pending_paginator;
       if (reqtype =='Budget Revision'&&this.CanApprove_Budget_Revision){
        this.showNext = false;
        this.disableButtons_CV = false;
      }
    }
    else if(this.selectedTabIndex==0){
      this.dataSourceForApproved = new MatTableDataSource([]);
      this.dataSourceForApproved.paginator = this.php_details_approved_paginator;
    } else if (this.selectedTabIndex==2){
      this.dataSourceForRejected = new MatTableDataSource([]);
      this.dataSourceForRejected.paginator = this.php_details_rejected_paginator;
    } else if(this.selectedTabIndex==3){          
      this.dataSourceForWithdraw = new MatTableDataSource([]);
      this.dataSourceForWithdraw.paginator = this.php_details_withdraw_paginator;
    }
    this.Showfilter_dataApproved = !this.Showfilter_dataApproved;
    this.showNext = false;
    this.filterfor_ParentTable('');
    if (this.OnClickrequestType == 'BUDGET SIGNOFF') {
      this.selectedRows = this.bhp_details.map(detail => ({
        c_request_id: detail.c_request_id,
        csp_seq: detail.csp_seq,
        nu: detail.nu
      }));
      this.showNext = false;
    }

  }

  refreshTable(data? : any) {
    this.api_service.method_get_request_summary(data).subscribe(
      (response: any) => {
        if(response.messageCode == '200'){          
          this.dataSource = new MatTableDataSource(this.bhp_header);
          this.dataSource.filterPredicate = this.customFilterPredicate_P();
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        }
      },
      error => {
         console.error("Error fetching data", error);
      }
    );

    this.api_service.method_get_request_details(data).subscribe(
    (response: any) => {
    if(response.messageCode == '200'){
        this.dataSourceChild = new MatTableDataSource(response.data.bhp_details);
        this.dataSourceChild = new MatTableDataSource(this.filteredDetails);
        if (this.selectedTabIndex ==1){
          this.dataSourceForPending = new MatTableDataSource(response.data.bhp_details);
          this.dataSourceForPending = new MatTableDataSource(this.filteredDetails);
          this.dataSourceForPending.data = this.filteredDetails;
          this.dataSourceForPending.paginator = this.php_details_pending_paginator;
          this.dataSourceForPending.filterPredicate = this.customFilterPredicate_C();
        }else if(this.selectedTabIndex==0){
          this.dataSourceForApproved = new MatTableDataSource(response.data.bhp_details);
          this.dataSourceForApproved = new MatTableDataSource(this.filteredDetails);
          this.dataSourceForApproved.data = this.filteredDetails;
          this.dataSourceForApproved.paginator = this.php_details_approved_paginator;
          this.dataSourceForApproved.filterPredicate = this.customFilterPredicate_C();
        }else if(this.selectedTabIndex==2){
          this.dataSourceForRejected = new MatTableDataSource(response.data.bhp_details);
          this.dataSourceForRejected = new MatTableDataSource(this.filteredDetails);
          this.dataSourceForRejected.data = this.filteredDetails;
          this.dataSourceForRejected.paginator = this.php_details_rejected_paginator;
          this.dataSourceForRejected.filterPredicate = this.customFilterPredicate_C();
        } else if(this.selectedTabIndex==3){
          this.dataSourceForWithdraw = new MatTableDataSource(response.data.bhp_details);
          this.dataSourceForWithdraw = new MatTableDataSource(this.filteredDetails);
          this.dataSourceForWithdraw.data = this.filteredDetails;
          this.dataSourceForWithdraw.paginator = this.php_details_withdraw_paginator;
          this.dataSourceForWithdraw.filterPredicate = this.customFilterPredicate_C();
        }
        this.dataSourceChild.filterPredicate = this.customFilterPredicate_C();
        this.dataSourceChild.paginator = this.paginatorChildW;
        this.dataSourceChild.sort = this.sortChild;
      }
      this.isLoading =false;
    },
    error => {
      console.error("Error fetching data", error);
      this.isLoading =false;
    }
    )
  }

  reject(row: any) {
    alert("Rejected" + row)
  }

  customFilterPredicate_P() {
    return (data: any, filter: string): boolean => {
      const filterArray = JSON.parse(filter);
      return filterArray.every((filterValue: string) => {
        return this.displayedColumns_forParent.some((column: string) => {
          const columnValue = data[column];
          return columnValue != null && columnValue.toString().toLowerCase().includes(filterValue.toLowerCase());
        });
      });
    };
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue;
  }

  customFilterPredicate_C() {
    return (data: any, filter: string): boolean => {
      const filterArray = JSON.parse(filter);
      return filterArray.every((filterValue: string) => {
        return this.displayedColumns_forChild.some((column: string) => {
          const columnValue = data[column];
          return columnValue != null && columnValue.toString().toLowerCase().includes(filterValue.toLowerCase());
        });
      });
    };
  }

  
  convertToCSV(data: any[]): string {
    if(this.OnClickrequestType == 'CV REVISION'){
      let displayColToPrint = this.displayedColumns_forChild_CV.filter(item=>item !=='checkbox');
      displayColToPrint = displayColToPrint.map(item => item === 'account' ? 'customer_name' : item);
      const header = displayColToPrint.map(col => this.escapeCSV(this.CVColumnsForPrint[col])).join(',');
      // const header = this.displayedColumns_forChild_CV.map(col => this.escapeCSV(this.CVColumnsForPrint[col])).join(',');
      const newArrayToPass = data.map(({ checkbox, ...rest }) => rest);     
      const rows = newArrayToPass.map(row => {
        return displayColToPrint.map(col => this.escapeCSV(row[col])).join(',');
      });
      return [header, ...rows].join('\r\n');
     } else if(this.OnClickrequestType =='EVENT EXTENSION'){
      let displayColToPrint = this.displayedColumns_forChild_CV.filter(item=>item !=='checkbox');
      const header = displayColToPrint.map(col => this.escapeCSV(this.CVColumnsForPrint[col])).join(',');
      const newArrayToPass = data.map(({ checkbox, ...rest }) => rest);     
      const rows = newArrayToPass.map(row => {
        return displayColToPrint.map(col => this.escapeCSV(row[col])).join(',');
      });
      return [header, ...rows].join('\r\n');
     }   
     else if (this.OnClickrequestType == 'BUDGET REVISION'){
      let displayColToPrint = this.displayedColumns_forChild_Budget_Rev.filter(item=>item !=='checkbox');
      displayColToPrint = displayColToPrint.map(item => item === 'account' ? 'customer_name' : item);
      const header = displayColToPrint.map(col => this.escapeCSV(this.CVColumnsForPrint[col])).join(',');
      // const header = this.displayedColumns_forChild_CV.map(col => this.escapeCSV(this.CVColumnsForPrint[col])).join(',');
      const newArrayToPass = data.map(({ checkbox, ...rest }) => rest);     
      const rows = newArrayToPass.map(row => {
        return displayColToPrint.map(col => this.escapeCSV(row[col])).join(',');
      });
      return [header, ...rows].join('\r\n');
    } else {
      const header = this.displayedColumns_forChild.map(col => this.escapeCSV(this.columnHeaders[col])).join(',');
      const rows = data.map(row => {
        return this.displayedColumns_forChild.map(col => this.escapeCSV(row[col])).join(',');
      });
      return [header, ...rows].join('\r\n');
    }
 
  }
 
  exportToCsv() {
    if(this.OnClickrequestType == 'Budget Revision'|| this.OnClickrequestType =='BUDGET REVISION'){
      if (this.dataSourceForPending_BudgetRevision) {
       const csvData = this.convertToCSV(this.dataSourceForPending_BudgetRevision.filteredData);
       this.downloadCSV(csvData, 'RequestSummary_Report.csv');
       return;
     } else {
       console.error("Data source is empty or undefined.");
     }
   }
   
    if(this.OnClickrequestType == 'CV Revision'|| this.OnClickrequestType =='CV REVISION'){
       if (this.dataSourceForPending_CV) {
        let convertedData = this.dataSourceForPending_CV.filteredData.map((item)=>({
          ...item,
          rr_projection_qtr : item.rr_projection_qtr+'%',
          rr_projection_month : item.rr_projection_month+'%',
        }))
        const csvData = this.convertToCSV(convertedData);
        this.downloadCSV(csvData, 'RequestSummary_Report.csv');
        return;
      } else {
        console.error("Data source is empty or undefined.");
      }
    } else if(this.OnClickrequestType == 'Event Extension'|| this.OnClickrequestType =='EVENT EXTENSION'){
      if (this.dataSourceForPending_CV) {
       const csvData = this.convertToCSV(this.dataSourceForPending_CV.filteredData);
       this.downloadCSV(csvData, 'RequestSummary_Report.csv');
       return;
     } else {
       console.error("Data source is empty or undefined.");
     }
   } else {  
      if (this.dataSourceChild) {
        const csvData = this.convertToCSV(this.dataSourceChild.filteredData);
        this.downloadCSV(csvData, 'RequestSummary_Report.csv');
      } else {
        console.error("Data source is empty or undefined.");
      }
    }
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

    const mouseUpHandler = () => {
      document.removeEventListener('mousemove', mouseMoveHandler);
      document.removeEventListener('mouseup', mouseUpHandler);
    };

    document.addEventListener('mousemove', mouseMoveHandler);
    document.addEventListener('mouseup', mouseUpHandler);
  }

  getValuesOfRequestHeader(request_id: string, Column: string) {
    let headerDetails: any;
    if (this.bhp_header)
      headerDetails = this.bhp_header.find(header => header.request_id === request_id);  
    return headerDetails?headerDetails[Column]:'';
  }

  getValuesOfRequestDetails(request_id: string, Column: string) {
    let headerDetails: any = this.bhp_header.find(header => header.request_id === request_id)
    return headerDetails[Column];
  }

  getCountDetails(request_id: string) {
    if (this.OnClickrequestType == 'BHP') {
      let headerDetails = this.bhp_details.filter(header => header.request_id === request_id)
      this.detailsCount = headerDetails.length;
    }
    if (this.OnClickrequestType == 'BUDGET SIGNOFF') {
      // let headerDetails = this.apiresponse.data.details.result.filter(header => header.request_id === request_id)    
     // this.detailsCount = this.apiresponse.data.details.result.size    
    }
  }

  filterTabNext() {
    this.Showfilter_dataApproved = false;
  }

  HideorShow() {
    if (this.CanApprove == 1) {
      this.requester_hide = false;
      this.approver_hide = true;
    }
    if (this.CanCreate == 1) {
      this.requester_hide = true;
      this.approver_hide = false;
    }
  }

  openSnapshot(): void { 
    this.modalRef = this.modalService.show(this.requestSnapshot, {
      class: 'modal-dialog-centered'
    });
  }
  openCvSnapshot(): void{
    this.modalRef = this.modalService.show(this.cvRequestSnapshot, {
      class: 'modal-dialog-centered'
    });
  }

  customSort(a: string, b: string): number {
    const order = ['BHP', 'NON-BHP', 'ALL'];
    return order.indexOf(a) - order.indexOf(b);
  }

  customSortGen(a: any, b: any): number {
    const order = ['BHP', 'NON-BHP', 'ALL'];
    return order.indexOf(a.bhp_type) - order.indexOf(b.bhp_type);
  }

  removeAfterAtSymbol(email: string): string {
    return email.split('@')[0];
  }  

  onCheckboxChange(c_request_id: string, event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const detail = this.listbudgetsignoffCSPPopup.find(item => item.c_request_id === c_request_id);
    if (detail) {
      if (checkbox.checked) {
        this.selectedRows.push(detail);
      } else {
        this.selectedRows = this.selectedRows.filter(row => row.c_request_id !== c_request_id);
      }
      this.updateCspSeqs();
      if ((this.selectedRows.length == this.budget_details.length) || this.selectedRows.length == 0) {
        this.showNext = false;
      }
      else {
        this.showNext = true;
      }
    }
  }
  
  approving_CV_revision_Array: any[] = []; // Initialize as an empty array
  approving_Budget_revision_Array: any[] = []; // Initialize as an empty array

  initializeCheckedRows(data: any[]) {
    // Loop through the data and pre-fill the array with rows that have checkbox === 1 
    this.approving_CV_revision_Array = [];
    if(this.OnClickrequestType == 'CV REVISION'){
      data.forEach(row_data => {
        if (row_data.checkbox === 1 && !this.isRowInArray(row_data)) {
          this.approving_CV_revision_Array.push({
            bhp_type: row_data.bhp_type,
            status: true, // Since it's already checked
            customer_name: row_data.customer_name,
            small_c: row_data.small_c
          });
        }
      });
    }else{
      
      data.forEach(row_data => {
        if (!this.isRowInArray(row_data)) {
          this.approving_CV_revision_Array.push({
            bhp_type: row_data.bhp_tag,
            status: true, // Since it's already checked
            small_c: row_data.small_c
          });
        }
      })
    }

    //console.log('Initial checked rows:', this.approving_CV_revision_Array);
  }
  
  // Helper method to check if the row is already in the array
  isRowInArray(row_data: any): boolean {
    if(this.OnClickrequestType == 'CV Revision'){
       return this.approving_CV_revision_Array.some(item => item.bhp_type === row_data.bhp_type);
    }
    if(this.OnClickrequestType == 'Budget Revision'){
      
    }

  }
  
  disableButtons_CV : boolean = false;
  onCheckboxChange_CV(isChecked: boolean, row_data: any) {
    if (isChecked) {
      // Check if the row is already in the array before adding
      if (!this.isRowInArray(row_data)) {
        if (this.OnClickrequestType != 'BUDGET REVISION'){
          this.approving_CV_revision_Array.push({
            bhp_type: row_data.bhp_type,
            status: isChecked,
            customer_name: row_data.customer_name,
            small_c: row_data.small_c,
          });
        } else {
          this.approving_CV_revision_Array.push({
            bhp_type: row_data.bhp_tag,
            status: isChecked,
            small_c: row_data.small_c,
          });
        }
      }
    } else {
      // Remove the row from the array if unchecked
      if (this.OnClickrequestType != 'BUDGET REVISION'){
        this.approving_CV_revision_Array = this.approving_CV_revision_Array.filter(
          (item) => item.bhp_type !== row_data.bhp_type
        );
      } else{
        this.approving_CV_revision_Array = this.approving_CV_revision_Array.filter(
          (item) => item.bhp_type !== row_data.bhp_tag
        );
      }
      
    }
    if (this.OnClickrequestType != 'BUDGET REVISION'){
      if(this.approving_CV_revision_Array.length == 1){
        this.showNext = false;
        this.disableButtons_CV = false;
      }
      if(this.approving_CV_revision_Array.length == 0){
        this.showNext = false;
        this.disableButtons_CV = true;
      }
      if(this.approving_CV_revision_Array.length == 2){
        this.showNext = true;
        this.disableButtons_CV = true;
      }
      if(this.approving_CV_revision_Array.length == 3){
        this.showNext = false;
        this.disableButtons_CV = false;
      }
    } else {
      if (this.dataSourceForPending_BudgetRevision.data.length==this.approving_CV_revision_Array.length){
        this.showNext = false;
        this.disableButtons_CV = false;
      } else {
        this.showNext = true;
        this.disableButtons_CV = true;
      }
    }
    if(this.OnClickrequestType == 'BUDGET REVISION' && this.approving_CV_revision_Array.length == 1){
       this.disableButtons_CV = false;
       this.showNext = false;
    }
    this.approving_CV_revision_Array = this.approving_CV_revision_Array.filter((item, index, self) =>
      self.findIndex(i => i.bhp_type === item.bhp_type) === index
  );
  }
  

  isChecked(c_request_id: string): boolean {
    return this.selectedRows.some(row => row.c_request_id === c_request_id);
  }
  updateCspSeqs() {
    const selectedRequestIds = this.selectedRows.map(row => row.c_request_id);
    this.selectedCspSeqs = [...this.selectedRows];
    this.notSelectedCspSeqs = this.listbudgetsignoffCSPPopup
      .filter(detail => !selectedRequestIds.includes(detail.c_request_id));
  }

  getFormatValue(value,column) {   
   
    if (value&&value!='' &&value !=null&&value !='null'&&value.length>1&&(column =='gsv_month_ach'|| column=='gsv_qtr_ach'||column=='btd_month'||column=='btd_qtr'||column=='rr_projection_month'||column=='rr_projection_qtr')){
      if (column=='rr_projection_month'||column=='rr_projection_qtr'){
        return parseFloat(value.replace('%','')).toFixed(2)+"%";
      }
    //  let minus = value.findIndex('-');
      return parseFloat(value.replace('%','')).toFixed(2);
    }
    if (value=='-'){
      return "";
    }
    return value;
  }

}
