import { CommonModule, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, NgZone, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { async } from '@firebase/util';
import { CustomtoastComponent } from 'src/app/services/customtoast/customtoast.component';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { isNumber } from 'ngx-bootstrap/chronos/utils/type-checks';
import { number } from 'echarts';
import { cloneDeep } from 'lodash';
import * as _ from 'lodash';
import { TwoDecimalPipe } from 'src/app/services/TwoDecimalPipe.pipe';

@Component({
  selector: 'app-budget-revision',
  templateUrl: './budget-revision.component.html',
  styleUrls: ['./budget-revision.component.css'],
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: true,
  imports: [ScrollingModule, CdkVirtualScrollViewport, MatTableModule, MatTabsModule, MatFormFieldModule, MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, CommonModule, FormsModule, NgIf, TwoDecimalPipe],
})
export class BudgetRevisionComponent implements OnInit {
  @ViewChild('approvingcvRevisionDecrease') approvingcvRevisionDecreaseTemplate: TemplateRef<any>;
  @ViewChild('saveButtonTemplate') saveButtonTemplate: TemplateRef<any>;
  @ViewChild('ResetConfirm') ResetConfirm: TemplateRef<any>;
  @ViewChild('budgetSavedSuccessfully') budgetSavedSuccessfully: TemplateRef<any>;
  @ViewChild('confimrcvRevisionDecrease') confirmcvRevisionDecreaseTemplate: TemplateRef<any>;
  @ViewChild('breachAlert') breachAlert: TemplateRef<any>;
//  @ViewChild('saveRevisedBudgetWithBreach') saveRevisedBudgetWithBreach: TemplateRef<any>;
  @ViewChild('uploadingAnotherFile') uploadingAnotherFileTemplate: TemplateRef<any>;
  @ViewChild('warningToBudgetRevisionNotAllowed') warningToBudgetRevisionNotAllowed: TemplateRef<any>;
  @ViewChild('warningWhileSaveToBudgetRevisionNotAllowed') warningWhileSaveToBudgetRevisionNotAllowed: TemplateRef<any>;
  summaryDataSource: MatTableDataSource<any>;
  detailsDataSource: any;
  @ViewChild('summaryPaginator') summaryPaginator: MatPaginator;
  @ViewChild('detailsPaginator') detailsPaginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  summarydisplayedColumns: string[] = [];
  detaileddisplayedColumns: string[] = [];
  summaryColumns: any;
  detailColumns: any;
  summaryData: any;
  summaryDataOrgData: any;
  detailData: any;
  apiResponse: any;
  summaryBreachValue: any;
  errorFilelink: any;
  errorMessage: any;
  QuarterMonth: any;
  pageTitle: string = '';
  pageTitleData: string[] = ['Home', 'Dashboard', 'Customer', 'Product', ''];
  isDownloadTemp: boolean;
  isUploadFile: boolean;
  isFileSelected: boolean;
  currentRoute: any;
  listofUploadModules: string[] = ['MRP', 'DP', 'BHP'];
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
  displayedColumns: string[] = ['request_id', 'email_id', 'sub_category', 'csp_segment', 'requested_date', 'action_date', 'action'];
  displayedColumnsChild: string[] = ['customer_name', 'basepack', 'basepack_desc', 'business_unit', 'sub_category', 'csp_segment', 'quarter', 'month', 'year'];
  breadCrumbItems: Array<{}>;
  dataSource: MatTableDataSource<any>;
  dataSourceChild: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  isLoading: boolean = false;
  Apidata: any;
  ApiDetails: any;
  columnWidths: { [key: string]: number } = {};
  modalRef: BsModalRef;
  selectedTab: string = 'Sign off';
  totalCount: any = '';
  errorCount: any = '';
  simpleerrorMessage: any = '';
  selectedFile: any;
  showerrorMessage: boolean = false;
  resMessage: any = '';
  request_id: any = '';
  approver_mail_id: any = '';
  approver_name: any = '';
  cut_off_date: any = '';
  defaultMessage_whenUpload: string = '';
  loading: boolean = false;
  quarters: string[] = [];
  CanCreate: any;
  uploadableQuarter: any;
  uploadableMonths: any;
  uploadableEnable: any;
  subscription: any;
  flag: boolean = true;
  displayMessage: string = '';
  showUpload_Button: any;
  bhps: string[] = ['BHP', 'Non-BHP', 'All'];
  accounts: string[] = ['Amazon', 'Flipkart'];
  smallC: string[] = [];
  buSegment: string[] = [];
  enabledEditRevision: any;  
  selectedBhp: string = "ALL";
  selectedAccount: string = 'Select Account';
  selectedSmallC: string = 'Select Small C';
  selectedbuSegment: string = 'Select BU Segment';
  filterByBHPType: boolean = false;
  filterByAccount: boolean = false;
  filterByBuSegment: boolean = false;
  filterBySmallC: boolean = false;
  userRoleName: string = '';
  isUploadEnabled: boolean = false;
  isPaginatorHidden = false;
  today = new Date();
  primarySortKeys: string[] = ['small_c', 'csp_segment', 'customer_name'];
  secondarySortKey: string = 'bhp_type';
  CVRevsionDecreasedAccList: any;
  data: any;
  isReviseBudget: boolean = false;
  enableM1: any;
  enableM2: any;
  enableM3: any;
  enableRevision: any;
  enableSaveButton: boolean = false;
  matchBudgetContent: boolean = false;
  userRoleId: string = '';
  configSuccess: MatSnackBarConfig = {
    panelClass: 'style-success',
    duration: 1000 * 3,
    horizontalPosition: 'right',
    verticalPosition: 'top',
  };
  CanView: any;
  isSignedOff: any;
  enable_reset_btn: boolean = false;
  isFromUploadSuccess: boolean = false;
  isFileUploaded: number = 0;
  isAllowToMsg: boolean = false;
  usePipe: boolean = true;
  constructor(private ngZone: NgZone, private modalService: BsModalService, private cd: ChangeDetectorRef, private api_service: ApiService, private router: Router,
    private commonData_Service: CommondataService, private sharedService: ShareMethodService, private file_download: FileDownloadService, private _snackBar: MatSnackBar,
  ) { }
  ngOnInit() {
    this.userRoleId = localStorage.getItem('roleid');
    this.api_service.register_BudgetRevisionComponent(this);
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data&&(data.pagetitle =='Budget Revision' ||data.pagetitle =='BUDGETREVISION')) {
        this.data = data;
        this.setquarter_Month('budgetrevision');
        this.flag = true;
        this.isUploadEnabled = data.enableUpload;
        this.isAllowToMsg = false;
        this.filterByAccount = false;
        this.filterBySmallC = false;
        this.filterByBHPType = false;
        this.selectedBhp = 'BHP tag';
        this.selectedAccount = 'Select Account';
        this.selectedbuSegment = "Select BU Segment";
        this.selectedSmallC = "Select Small C";
        if (this.flag == true) {
          this.flag = false;
        }
        if (data.isuploadSuccess){         
          this.enableSaveButton = true;
          this.isFromUploadSuccess = true;
          this.enable_reset_btn = false;
        }
      }
    });
    this.pageTitle = localStorage.getItem('tts-path');
    this.selectedBhp = 'BHP tag'
    this.commonData_Service.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;      
    });
  }

  checkRevisedBudgetStatus(data) {
    this.api_service.getAPICVRevisionDecreasedAccountsInfo(data).subscribe(
      (response: any) => {
        console.log('==========',response.data);
        this.isReviseBudget = response.messageCode === '200' && response.data ? true : false;
        if (this.isReviseBudget === false) {
          this.onTriggerMethod(this.data);
        }
      },
      (error) => {
        console.error('Error fetching data:', error);
        this.isReviseBudget = false; // Optionally set flag to false on error
      });
  }

  ngOnDestroy(): void {
    //this.sharedService.passSelectedMethod(null);
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
  openCVRevisionTemplate() {
    this.modalRef = this.modalService.show(this.approvingcvRevisionDecreaseTemplate, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false
    });
  }

  onTriggerMethod(data: any) {
    data.pagetitle = this.router.url.replace('/', '').toUpperCase()
    if (data.pagetitle == 'budgetrevision' || data.pagetitle == 'BUDGETREVISION') {
      this.getBudgetRevisionQTRdata(data);
    }
  }
  getCVRevisionDecreasedAccountsInfo(data: any) {
    this.api_service.getAPICVRevisionDecreasedAccountsInfo(data).subscribe(
      (response: any) => {
        if (response.messageCode == '200') {
          this.CVRevsionDecreasedAccList = response.data.map(item => ({
            ...item,
            selected: true
          }));
          this.openCVRevisionTemplate();
          this.flag = true;
        }
        else {
          this.flag = true
          this.getBudgetRevisionQTRdata(data);
        }
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }

  applyFilter2() {
    const placeholders = {
      bhpType: 'BHP tag',
      accountname: 'Select Account',
      smallC: 'Select Small C'
    };
    let bhpType = this.selectedBhp === placeholders.bhpType ? '' : this.selectedBhp;
    let accountname = this.selectedAccount === placeholders.accountname ? '' : this.selectedAccount;
    let smallC = this.selectedSmallC === placeholders.smallC ? '' : this.selectedSmallC;
    this.filterByBHPType = !!bhpType;
    this.filterByAccount = !!accountname;
    this.filterBySmallC = !!smallC;
    let filteredData = this.detailsDataSource.filter(item => {
      return (
        (!bhpType || item.bhp_type.trim().toLowerCase() === bhpType.trim().toLowerCase()) &&
        (!accountname || item.customer_name.trim().toLowerCase() === accountname.trim().toLowerCase()) &&
        (!smallC || item.small_c.trim().toLowerCase() === smallC.trim().toLowerCase())
      );
    });
    if (filteredData.length === 0) {
      this.detailData = [];
      this.cd.detectChanges();
    } else {
      this.detailData = filteredData;
    }
  }

  customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, bhpType, buSegment, smallC } = filterCriteria;
      if ((this.filterByBHPType) && (this.filterByAccount)) {
        const AccountNameMathces = accountname ? data.customer_name.toLowerCase() === accountname.toLowerCase() : true;
        const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
        return AccountNameMathces && matchesBhpType;
      } else if (this.filterByAccount) {
        const AccountNameMathces = accountname ? data.customer_name.toLowerCase() === accountname.toLowerCase() : true;
        return AccountNameMathces;
      } else if (this.filterByBHPType) {
        const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
        return matchesBhpType;
      }
    };
    return filterFunction;
  }

  removeFilter(): void {
    this.ngZone.run(() => {
      this.detailData.filter = JSON.stringify({});
      this.selectedBhp = 'BHP tag';
      this.selectedAccount = 'Select Account';
      this.selectedbuSegment = "Select BU Segment";
      this.selectedSmallC = "Select Small C";
      this.filterByBHPType = false;
      this.filterByAccount = false;
      this.filterByBuSegment = false;
      this.filterBySmallC = false;
      this.detailData =  this.detailsDataSource;
      this.cd.detectChanges();
    });
  }

  setquarter_Month(data: any) {
    this.api_service.callDynamicMethodView(data).subscribe(
      (response) => {
        if (response.user_message.length > 0) {
          this.defaultMessage_whenUpload = response.user_message;
          this.showView = true;
        }
        else {
          this.showView = false;
        }
        this.QuarterMonth = response;
        this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message' && key !== 'm1' && key !== 'm2' && key !== 'm3' && key !== 'Budget');
        this.commonData_Service.setStorage('quarter', Object.keys(response.enable)[0]);
        this.setupUploadableMonths(response);
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
    this.checkCreatePermissions();
  }

  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('107', 'cancreate');
    this.CanView = this.api_service.getUserPemission('107', 'canview');
    this.isDownloadTemp = this.CanCreate == 1;
    this.isUploadFile = this.CanCreate == 1;
  }

  setupUploadableMonths(response: any) {
    if (response.upload_option == 'enable') {
      this.isReviseBudget = false;

      this.enableM1 = response.m1 === 'True';
      this.enableM2 = response.m2 === 'True';
      this.enableM3 = response.m3 === 'True';

      this.enableRevision = this.enableM1 || this.enableM2 || this.enableM3;
      this.uploadableEnable = response.enable;
      this.uploadableQuarter = Object.keys(response.enable);
      this.uploadableMonths = Object.values(response.enable)[0];
      if (this.enableRevision && (this.data.quarter === this.uploadableQuarter[0])) {
        this.flag = true
        this.checkRevisedBudgetStatus(this.data)
        // this.getBudgetRevisionQTRdata(this.data);
      } else {
        if (this.detailData) {
          this.detailData.length = 0;
        }
        if (this.summaryData) {
          this.summaryData.filteredData.length = 0;
        }
        this.enableRevision = false;
        this.isReviseBudget = true;
        this.flag = true; //for previous yr qtr data 
        this.getBudgetRevisionQTRdata(this.data);
      }
    }else{
      this.isReviseBudget = false;
      this.flag = true
      this.enableM1 = false;
      this.enableM2 = false;
      this.enableM3 = false;
      this.checkRevisedBudgetStatus(this.data);
    }
  }
  applyPipe(value: any,usepig,col) {
    let fetch= col.split('_');
    if (usepig['use_pipe_'+fetch[0]]) {//['use_pipe']
      return new TwoDecimalPipe().transform(value);
    }
    return value;
  }

  removepipe(element,col){
    let fetch= col.split('_');
    element['use_pipe_'+fetch[0]] = false;
    element[col]= parseFloat(element[col]).toFixed(2);
  }
  getBudgetRevisionQTRdata(data?: any) {
    this.isLoading = true;
    if (this.flag == true) {
      this.flag = false;
      data = {
        quarter: data.quarter,
        reqType: 'A',
        month: data.month
      };
      this.api_service.midMonthBudgetRevisionQTRdata(data).subscribe(
        (response: any) => {
          setTimeout(() => { this.flag = true }, 200);
          this.isLoading = false;
           this.isAllowToMsg = false; 
           
          //this.flag = false;  api_check_budget_rev_signoff    
          if (response.messageCode == '200') {
            this.api_service.checkBudgetRevIsallowed({'month':data.month,'quarter':data.quarter}).subscribe(
            (res:any)=>{
              //is_edit_enable -0- enable 1-disable
              this.enabledEditRevision = res.is_edit_enable;
              if (this.enabledEditRevision==1&&response.data.is_signed_off==0){
                this.sharedService.isSignedOffMethod({'module_from':'BUDGETREVISION','isSignedOff':true,'dataAvail': false});
                if(!this.modalRef){
                  this.modalRef = this.modalService.show(this.warningToBudgetRevisionNotAllowed, {
                    class: 'modal-dialog-centered',
                  } );
                }
              }

            });
            this.selectedBhp = 'BHP tag';
            this.selectedAccount = 'Select Account';
            this.selectedbuSegment = "Select BU Segment";
            this.selectedSmallC = "Select Small C";
            this.filterByBHPType = false;
            this.filterByAccount = false;
            this.filterByBuSegment = false;
            this.filterBySmallC = false;
            this.summaryDataOrgData = _.cloneDeep(response.data.summary);
            this.apiResponse = response.data.summary || response.data.details;
            if (this.apiResponse == null) {
              this.displayMessage = "data";
              this.summaryData = new MatTableDataSource();
              this.detailData = new MatTableDataSource();
              this.isReviseBudget = true;
              this.enableRevision = false;
              this.sharedService.isSignedOffMethod({'module_from':'BUDGETREVISION','isSignedOff':false,'dataAvail': false});
              return;
            }
            this.isReviseBudget = false;
           // this.isSignedOff =  0;
            this.isSignedOff =  response.data.is_signed_off;
            if (!this.isUploadEnabled){
              this.isSignedOff = 1;
              this.enable_reset_btn = false;
            }
            this.isFileUploaded = response.data.upload_status;
            this.detailData = response.data.details.sort((a, b) => {
              if (a.bhp_type === b.bhp_type) {
                return parseFloat(b.total_budget) - parseFloat(a.total_budget);
              }
              return 0;
            });
            this.detailData = this.detailData.map(item => {
              const newItem = { ...item }; 
              Object.keys(item).forEach(key => {
                  newItem[`original_${key}`] = item[key]; 
                  newItem[`use_pipe`] = true; 
                  newItem[`use_pipe_m1`] = true; 
                  newItem[`use_pipe_m2`] = true; 
                  newItem[`use_pipe_m3`] = true; 
              });
              return newItem; 
          });
          this.detailData.forEach((item: any) => {
            Object.keys(item).forEach((key) => {
                // Check if the key does not start with "original_" and the value is numeric
                if (!key.startsWith("original_") && !isNaN(item[key])) {
                    item[key] = this.getFormattedValue(item[key]);
                }
            }); 
        });
          this.detailData = this.sortDataByCustomerAndSmallC(this.detailData)
            this.displayMessage = "";
            this.summarydisplayedColumns = JSON.parse(response.data.column_header);
            this.detaileddisplayedColumns = JSON.parse(response.data.column_details);
            this.summaryColumns = JSON.parse(response.data.column_header_name);
            this.detailColumns = JSON.parse(response.data.column_details_name);
           
            response.data.summary.forEach((item: any) => {
              Object.keys(item).forEach((key) => {
                // Check if the value is numeric and apply the formatting
                if (!isNaN(item[key])) {
                  item[key] = this.getFormattedValue(item[key]);
                }
              });
            });
            if (response.data.upload_status==1&&response.data.is_signed_off==1){
              this.sharedService.isSignedOffMethod({'module_from':'BUDGETREVISION','isSignedOff':true,'dataAvail': true});
            }else if (response.data.upload_status==0&&response.data.is_signed_off==1){
              this.sharedService.isSignedOffMethod({'module_from':'BUDGETREVISION','isSignedOff':true,'dataAvail': false});
            }
            else if (response.data.upload_status==1&&response.data.is_signed_off==0) {
              this.enable_reset_btn = true;
              this.sharedService.isSignedOffMethod({'module_from':'BUDGETREVISION','isSignedOff':false,'dataAvail': true});
            }
            else{
              this.enable_reset_btn = false;
              this.sharedService.isSignedOffMethod({'module_from':'BUDGETREVISION','isSignedOff':false,'dataAvail': false});
            }
            if (!this.isUploadEnabled){
              this.enable_reset_btn = false;
            }
            this.summaryData = this.sortData(response.data.summary);
           
            this.summaryData = new MatTableDataSource(this.sortDataByAllTotalBudget(this.summaryData));           
            this.buSegment = response.data.details.map(item => item.csp_segment)
              .filter((value, index, self) => self.indexOf(value) === index);
            this.smallC = response.data.details.map(item => item.csp_segment)
              .filter((value, index, self) => self.indexOf(value) === index);
            this.accounts = response.data.details.map(item => item.customer_name)
              .filter((value, index, self) => self.indexOf(value) === index);
            this.bhps = response.data.details.map(item => item.bhp_type)
              .filter((value, index, self) => self.indexOf(value) === index);
            const indexAll = this.bhps.indexOf('ALL');
            if (indexAll > -1) {
              this.bhps.splice(indexAll, 1);
            }
            this.bhps.unshift('ALL');
            /**Remove Dulicate Values */
            this.bhps = this.bhps.map(function (item) {
              return typeof item === "string" ? item.toString().toUpperCase() : item
            });
            this.bhps = [...new Set(this.bhps)];

            this.accounts = this.accounts.map(function (item) {
              return typeof item === "string" ? item.toString().toUpperCase() : item
            });
            this.accounts = [...new Set(this.accounts)];

            this.buSegment = this.buSegment.map(function (item) {
              return typeof item === "string" ? item.toString().toUpperCase() : item
            });
            this.buSegment = [...new Set(this.buSegment)];
            /**Remove Dulicate Values End */
            this.detailData.filterPredicate = this.customFilterPredicate();
            this.detailData.paginator = this.paginator;
            this.detailData.sort = this.sort;
            this.detailsDataSource = this.detailData;
            this.calculateCumulativeBudget(this.detailsDataSource)
            this.calculateSummaryCumulativeTTS(this.detailsDataSource);
          }
          else {
            this.displayMessage = "data";
            if (this.summaryData)
              this.summaryData.data = [];
            if (this.detailData)
              this.detailData.data = [];
            if (this.detailData) {
              this.detailData.paginator = this.paginator;
              this.detailData.sort = this.sort;
            }
          }

        },
        (error) => {
          console.error('API call failed:', error);
          this.isLoading = false;
        }
      );
    } else {
      this.isLoading = false;
    }
  }

  sortDataByAllTotalBudget(dataSource: any[]): any[] {
    // Step 1: Group data by `small_c`
    const groupedData = dataSource.reduce((acc, item) => {
      const key = item.small_c;
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {} as Record<string, any[]>);
  
    // Step 2: Sort each group by BHP, Non-BHP, ALL order
    const sortedGroups = Object.values(groupedData).map((group:any) => {
      return group.sort((a, b) => {
        const order = { BHP: 1, 'Non-BHP': 2, ALL: 3 };
        return order[a.bhp_type] - order[b.bhp_type];
      });
    });
  
    // Step 3: Sort groups by `ALL` total_budget in descending order
    sortedGroups.sort((a, b) => {
      const aAll = a.find(item => item.bhp_type === 'ALL');
      const bAll = b.find(item => item.bhp_type === 'ALL');
      const aBudget = aAll ? parseFloat(aAll.total_budget) : 0;
      const bBudget = bAll ? parseFloat(bAll.total_budget) : 0;
      return bBudget - aBudget;
    });
  
    // Step 4: Flatten sorted groups into a single array
    return sortedGroups.flat();
  }

  sortDataByCustomerAndSmallC(dataSource: any[]): any[] {
    // Step 1: Group data by `customer_name` and `small_c`
    const groupedData = dataSource.reduce((acc, item) => {
      const groupKey = `${item.customer_name}-${item.small_c}`;
      if (!acc[groupKey]) acc[groupKey] = [];
      acc[groupKey].push(item);
      return acc;
    }, {} as Record<string, any[]>);
  
    // Step 2: Sort each group by BHP, Non-BHP, ALL order
    const sortedGroups = Object.values(groupedData).map((group:any) => {
      return group.sort((a, b) => {
        const order = { BHP: 1, 'Non-BHP': 2, ALL: 3 };
        return order[a.bhp_type] - order[b.bhp_type];
      });
    });
  
    // Step 3: Sort groups by `ALL` total_budget in descending order
    sortedGroups.sort((a, b) => {
      const aAll = a.find(item => item.bhp_type === 'ALL');
      const bAll = b.find(item => item.bhp_type === 'ALL');
  
      const aBudget = aAll ? parseFloat(aAll.total_budget) : 0;
      const bBudget = bAll ? parseFloat(bAll.total_budget) : 0;
  
      return bBudget - aBudget; // Sort by total_budget in descending order
    });
  
    // Step 4: Flatten sorted groups into a single array
    return sortedGroups.flat();
  }
  
  

  applyFilter(filterValue: string) {
    this.detailData.filter = filterValue;
  }

  getCellClass(column: string): string {
    switch (column) {
      case 'column1':
        return 'custom-column-1';
      case 'column2':
        return 'custom-column-2';
      default:
        return '';
    }
  }

  onTabChange(event: MatTabChangeEvent) {
    this.selectedTab = event.tab.textLabel;
    if (this.apiResponse && this.apiResponse.details.length > 0) {
      this.detailData = new MatTableDataSource(this.apiResponse.details);
      this.detailData.filterPredicate = this.customFilterPredicate();
      this.detailData.paginator = this.paginator;
      this.detailData.sort = this.sort;
    }
  }

  close() {
    this.modalRef.hide();
  }


  togglePaginator() {
    this.isPaginatorHidden = !this.isPaginatorHidden;
  }

  goToPromoQTYGrid() {
    this.modalRef.hide();
    this.sharedService.passSelectedMethod({ quarter: this.data.quarter, month:this.data.month });
    this.router.navigate(['/midmonthquantity']);
   
  }
  goToNewPromo(){
    this.router.navigate(['/newpromoqtyupload']);
  }

  applyFilterForSignoff(filterValue: string) {
    const filterArray = filterValue.split(',').map(value => value.trim().toLowerCase());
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
  uploadFile(template?: TemplateRef<any>) {
    const year = this.today.getFullYear();
    let trueCount = 0;
    if (this.enableM1)
      trueCount++;
    if (this.enableM2)
      trueCount++;
    if (this.enableM3)
      trueCount++;
    const payload = {
      username: localStorage.getItem('username'),
      email: localStorage.getItem('email'),
      roleid: localStorage.getItem('roleid'),
      rolename: localStorage.getItem('rolename'),
      token: localStorage.getItem('token'),
      file: this.base64String,
      quarter: this.uploadableQuarter[0],
      month: this.uploadableMonths[0],
      year: year.toString(),
      m_type: trueCount==3?'M1':trueCount==2?'M2':'M3'
    };
    this.budgetFile_validation(payload, template);
  }

  downloadSuccessToast() {
    this.modalRef.hide();
    this.file_download.openSnackBar_2("Error file downloaded successfully", 1);
  }
  // Not using this method
  budgetFile_validation(payload, template) {
    this.modalRef.hide();
    this.loading = true;
    this.api_service.budget_File_Upload(payload).subscribe((response: any) => {
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        this.resMessage = response.message;
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        this.request_id = response.Request_id;
        this.approver_mail_id = response.Approvar;
        this.bhpfileselected = false;
        return;
      }

      if (response.message_code == "201" || 201) {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.loading = false;
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        this.bhpfileselected = false;
        return;
      }

      if (response.message_code == "202" || 202) {
        this.simpleerrorMessage = response.message;
        this.bhpfileselected = false;
        return;
      }
    });
  }

  // new code for sign off
  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile && this.selectedFile.name.endsWith('.csv')) {
      this.errorMessage = '';
      this.base64(event);
      this.isFileSelected = true;
      this.bhpfileselected = true;
    } else {
      this.isFileSelected = false;
      this.bhpfileselected = false;
      this.showerrorMessage = true;
      this.errorMessage = 'Please select a .csv file';
    }

  }

  moveTobudgetWorking(view?: any) {
    if (view == 'view') {
      localStorage.setItem('onlyView', 'onlyView');
    } else {
      localStorage.setItem('onlyView', '');
    }
    this.router.navigate(['budgetworking']);
  }

  clearError() {
    this.errorMessage = '';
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

  sortData(dataSource: any[]): any[] {
    if (!this.primarySortKeys || this.primarySortKeys.length === 0) return dataSource;
    const bhpOrder = ['BHP', 'NON-BHP', 'ALL'];
  
    return dataSource.sort((a, b) => {
      for (let key of this.primarySortKeys) {
        if (a[key] !== b[key]) {
          if (key === this.secondarySortKey) {
            return bhpOrder.indexOf(a[key]) - bhpOrder.indexOf(b[key]);
          }
          return a[key].localeCompare(b[key]);
        }
      }
      return 0; 
    });
  }
  

  exportToCsv() {
    this.cd.detectChanges();
    let exportData: any = JSON.parse(JSON.stringify(this.detailData));
    exportData.forEach((item: any) => {
      Object.keys(item).forEach((key) => {       
          if (!isNaN(item[key])) {
            if (key === 'm1_budget' || key === 'm2_budget' || key === 'm3_budget') {
              const wholeKey = `whole_${key}`;
              item[key] = item[wholeKey] !== undefined && item[wholeKey] !== null 
                ? item[wholeKey] 
                : item[`original_`+ key]; 
            } else {
             
              item[key] = item[`original_`+ key];
            }
          }
      }); 
  });
    if (exportData) {
      const csvData = this.convertToCSV(exportData);
      this.downloadCSV(csvData, 'Midmonth-Budget-Revision-Report.csv');
    } else {
      console.error("Data source is empty or undefined.");
    }
  }

  convertToCSV(data: any[]): string {
    const header = this.detaileddisplayedColumns.map(col => this.escapeCSV(this.detailColumns[col])).join(',');
    const rows = data.map(row => {
      return this.detaileddisplayedColumns.map(col => this.escapeCSV(row[col])).join(',');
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

  divideByPowerOfTen(value: number): any {
    let decimalPlaces: number = 2
    if (isNaN(value)) {
      throw new Error('Invalid number');
    }
    const dividedValue = value / 100000;
    return dividedValue.toFixed(decimalPlaces);
  }

  onEnterPress(element: any, column: string) {
    if (element[column] !== element[`original_`+ column]){
      this.enable_reset_btn = true;
      this.isAllowToMsg = true;
      //if (Number.isInteger(element[column])||Number.is(element[column])) {
        this.calculateTTS(element, column);
    //}
    }
}

checkPaste(event: ClipboardEvent){
  this.enable_reset_btn = true;
  let clipboardData = event.clipboardData;
  let pastedText:any = clipboardData.getData('text');
  let newvar = pastedText.trim().replace(/[^0-9.]/g, '');   
  const originalLength = pastedText.trim().length;
  const removedCharsCount = originalLength - newvar.length;
  let restoredValue;
  if (removedCharsCount>0){
    event.preventDefault();
    return;
  }else{
    restoredValue = parseFloat(newvar);
  }
  const isValidNumber = /^-?\d*(\.\d+)?$/.test(restoredValue);  
  if (!isValidNumber||parseFloat(restoredValue)<=0) {
    event.preventDefault(); // Prevent pasting invalid input
  }
}

checkNumisFloat(event){
  const validKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', 'Backspace', 'Tab', 'ArrowLeft', 'ArrowRight','Delete'];
  
  // Allow only numbers, decimal point, and navigation keys &&!event.ctrlKey
  if (!validKeys.includes(event.key) &&!event.ctrlKey) {
    event.preventDefault();  // Prevent the invalid key from being entered
  }
}

  calculateTTS(row: any, budgetColumn: string): void {
    setTimeout(() => {
      const [budgetType] = budgetColumn.split('_');  // Extract 'm1', 'm2', or 'm3'
      const mgpValue =  (parseFloat( row[`${budgetType}_mgp`]));
      let wholeNumber = row[budgetColumn]
      let budgetValue = this.divideByPowerOfTen(parseFloat(row[budgetColumn]));
     // let ttsValue = mgpValue && budgetValue ? Math.min((budgetValue / mgpValue) * 100, 100) : 0;
      let ttsValue = mgpValue && budgetValue ? Math.min((budgetValue / mgpValue) * 100) : 0;
      // if ttsValue is 100 then we need to disable the save button and give red border for input fiend and give row[`rev_tts_${budgetType}`] red color 
      if (!this.isValidTTSValue(wholeNumber, budgetType, row)) {
        this.showToast(budgetType + ' ' + 'budget cannot be decreased ');
        row[budgetColumn] =  this.divideByPowerOfTen(parseFloat(row[`original_`+`${budgetType}`+`_budget`]));
        row[`rev_tts_`+`${budgetType}`] =  (row[`original_rev_tts_`+`${budgetType}`]);
        this.calculateCumulativeBudget(this.detailsDataSource)
        this.calculateSummaryCumulativeTTS(this.detailsDataSource);
        return;
      }
      row[`rev_tts_${budgetType}`] = (ttsValue).toFixed(2) + '%';
      row[budgetColumn] = this.divideByPowerOfTen(wholeNumber)
      row[`whole_${budgetColumn}`] = wholeNumber;
      this.calculateCumulativeBudget(this.detailsDataSource)
      this.calculateSummaryCumulativeTTS(this.detailsDataSource);
    });
  }

  isValidTTSValue(ttsValue: number, budgetType: string, row: any): boolean {
    const ttsM2Value = (row['original_m2_budget']) || 0;
    const ttsM3Value = (row['original_m3_budget']) || 0;
    if (this.enableM1 && this.enableM2 && this.enableM3 && budgetType === 'm2') {
      if(ttsValue >= ttsM2Value){
        return true ;
      }
    }
    if (!this.enableM1 && this.enableM2 && this.enableM3 && budgetType === 'm3') {
      if(ttsValue >= ttsM3Value){
        return true ;
      }
    }
    return true;
  }

  showToast(message: string): void {
     window.scrollTo({ top: 0, behavior: 'smooth' });
    this._snackBar.openFromComponent(CustomtoastComponent, {
      data: { "message": message, "token": 2 },
      ...this.configSuccess
    });
  }
  removeInvalidChars(event: any): void {
    const invalidChars = ['e', 'E', '+', '-'];
    if (invalidChars.includes(event.key)) {
      event.preventDefault();
    }
    event.target.value = event.target.value.replace(/[eE\+\-]/gi, '');
  }


  calculateSummaryCumulativeTTS(data) {
    const summary: any = {};
    const existingSummaryData = this.summaryData ? this.summaryData.data : [];
    data.forEach((item: any) => {
      const { small_c, bhp_type } = item;
      const groupKey = `${small_c}_${bhp_type}`;
      // Check if there's an existing record in summaryData for this group
      const existingRecord = existingSummaryData.find(
        (record: any) => record.small_c === small_c && record.bhp_type.toUpperCase() === bhp_type.toUpperCase()
      );
      // Initialize group if not already created
      if (!summary[groupKey]) {
        summary[groupKey] = {
          small_c: small_c,
          bhp_type: bhp_type,
          total_qgp: 0,
          m1_mgp: 0,
          m2_mgp: 0,
          m3_mgp: 0,
          m1_budget: 0,
          m2_budget: 0,
          m3_budget: 0,
          total_budget: 0,
          tts_m1:
          existingRecord && typeof existingRecord.tts_m1 === 'string'
          ? existingRecord.tts_m1
          : existingRecord.tts_m1 || null,

          tts_m2:
          existingRecord && typeof existingRecord.tts_m2 === 'string'
          ? existingRecord.tts_m2
          : existingRecord.tts_m2 || null,

          tts_m3:
          existingRecord && typeof existingRecord.tts_m3 === 'string'
          ? existingRecord.tts_m3
          : existingRecord.tts_m3 || null,

          tts_qtr:
            existingRecord &&
              typeof existingRecord.tts_qtr === 'string' &&
              existingRecord.tts_qtr.includes('%')
              ? parseFloat(existingRecord.tts_qtr.replace('%', ''))
              : parseFloat(existingRecord.tts_qtr) || null,

          rev_tts_m1: 0,
          rev_tts_m2: 0,
          rev_tts_m3: 0,
          rev_tts_qtr: 0,
          csp_segment: item.csp_segment,
        
        };
      }

      // Aggregate numeric fields
      summary[groupKey].total_qgp += parseFloat(item.total_qgp);
      summary[groupKey].m1_mgp += parseFloat(item.m1_mgp);
      summary[groupKey].m2_mgp += parseFloat(item.m2_mgp);
      summary[groupKey].m3_mgp += parseFloat(item.m3_mgp);
      summary[groupKey].m1_budget += parseFloat(item.m1_budget);
      summary[groupKey].m2_budget += parseFloat(item.m2_budget);
      summary[groupKey].m3_budget += parseFloat(item.m3_budget);
      summary[groupKey].total_budget = (
        parseFloat(summary[groupKey].m1_budget) +
        parseFloat(summary[groupKey].m2_budget) +
        parseFloat(summary[groupKey].m3_budget)
      ).toFixed(2);

      summary[groupKey].rev_tts_m1 = Math.min((parseFloat(summary[groupKey].m1_budget) || 0) / (parseFloat(summary[groupKey].m1_mgp) || 1) * 100);
      summary[groupKey].rev_tts_m2 = Math.min((parseFloat(summary[groupKey].m2_budget) || 0) / (parseFloat(summary[groupKey].m2_mgp) || 1) * 100);
      summary[groupKey].rev_tts_m3 = Math.min((parseFloat(summary[groupKey].m3_budget) || 0) / (parseFloat(summary[groupKey].m3_mgp) || 1) * 100);
      summary[groupKey].rev_tts_qtr = Math.min((parseFloat(summary[groupKey].total_budget) || 0) / (parseFloat(summary[groupKey].total_qgp) || 1) * 100);


      summary[groupKey].fixed_m1_budget = existingRecord.fixed_m1_budget;
      summary[groupKey].fixed_m2_budget = existingRecord.fixed_m2_budget;
      summary[groupKey].fixed_m3_budget = existingRecord.fixed_m3_budget;
      summary[groupKey].fixed_total_budget = existingRecord.fixed_total_budget;
      return
    });
    Object.keys(summary).forEach((key) => {
      const tts_qtr = parseFloat(summary[key].tts_qtr?.toFixed(2) || '0');
      const rev_tts_qtr = parseFloat(summary[key].rev_tts_qtr.toFixed(2));

      summary[key].tts_qtr = `${tts_qtr.toFixed(2)}%`;
      summary[key].total_qgp = summary[key].total_qgp.toFixed(2);
      summary[key].m1_mgp = summary[key].m1_mgp.toFixed(2);
      summary[key].m2_mgp = summary[key].m2_mgp.toFixed(2);
      summary[key].m3_mgp = summary[key].m3_mgp.toFixed(2);
      summary[key].m1_budget = summary[key].m1_budget.toFixed(2);
      summary[key].m2_budget = summary[key].m2_budget.toFixed(2);
      summary[key].m3_budget = summary[key].m3_budget.toFixed(2);
      summary[key].rev_tts_m1 = `${summary[key].rev_tts_m1.toFixed(2)}%`;
      summary[key].rev_tts_m2 = `${summary[key].rev_tts_m2.toFixed(2)}%`;
      summary[key].rev_tts_m3 = `${summary[key].rev_tts_m3.toFixed(2)}%`;
      summary[key].fixed_m1_budget = `${parseFloat(summary[key].fixed_m1_budget).toFixed(2)}`;
      summary[key].fixed_m2_budget = `${parseFloat(summary[key].fixed_m2_budget).toFixed(2)}`;
      summary[key].fixed_m3_budget = `${parseFloat(summary[key].fixed_m3_budget).toFixed(2)}`;
      summary[key].fixed_total_budget = `${parseFloat(summary[key].fixed_total_budget).toFixed(2)}`;

      summary[key].rev_tts_qtr = `${rev_tts_qtr.toFixed(2)}%`;

      summary[key].total_budget = summary[key].total_budget;
      if (key.includes('ALL')) {
        if (rev_tts_qtr > tts_qtr) {
          summary[key].breach = true; // Flag breach
        } else {
          summary[key].breach = false;
        }
      } else {
        summary[key].breach = false; // No breach check for non-"ALL" groups
      }
    });
      let finalSummaryData:any = (this.sortData(Object.values(summary)));
      this.summaryData = new MatTableDataSource();
      this.summaryData = new MatTableDataSource(this.sortDataByAllTotalBudget(finalSummaryData));
      let budgetAmt_breachNe = [... new Set(this.summaryData.data.filter((item =>parseFloat((item.total_budget )) >parseFloat(item.fixed_total_budget) )).map(item => ({
        small_c: item.small_c,
        total_budget: item.total_budget,
        fixed_total_budget: item.fixed_total_budget
        })))];
        console.log('budgetAmt_breachName::',budgetAmt_breachNe);
      this.cd.detectChanges();
      this.checkEnableSaveButton(); 
  }


  calculateCumulativeBudget(detailData) {
    detailData.forEach((row) => {
      const customerName = row.customer_name;
      const smallC = row.small_c;
      if (row.bhp_type === 'ALL') {
        const bhpRow = detailData.find(
          (r) => r.bhp_type === 'BHP' && r.customer_name === customerName && r.small_c === smallC
        );
        const nonBhpRow = detailData.find(
          (r) => r.bhp_type === 'Non-BHP' && r.customer_name === customerName && r.small_c === smallC
        );
        if (nonBhpRow&&bhpRow){        
          row.m1_budget = (
            (parseFloat(bhpRow?.m1_budget ) + parseFloat(nonBhpRow?.m1_budget )).toFixed(2)
          );
          row.m2_budget = (
            (parseFloat(bhpRow?.m2_budget) + parseFloat(nonBhpRow?.m2_budget )).toFixed(2)
          );
          row.m3_budget = (
            (parseFloat(bhpRow?.m3_budget ) + parseFloat(nonBhpRow?.m3_budget )).toFixed(2)
          );

          row.total_budget = (
            (parseFloat(bhpRow?.total_budget) + parseFloat(nonBhpRow?.total_budget )).toFixed(2)
          );
          /**For Download  11111111111*/
          row.original_m1_budget = (
            (parseFloat(bhpRow?.whole_m1_budget?bhpRow.whole_m1_budget:bhpRow.original_m1_budget ) + parseFloat(nonBhpRow?.whole_m1_budget?nonBhpRow.whole_m1_budget:nonBhpRow.original_m1_budget ))
          );
          // row.original_m2_budget = (
          //   (parseFloat(bhpRow?.whole_m2_budget?bhpRow.whole_m2_budget:bhpRow.original_fixed_m2_budget) + parseFloat(nonBhpRow?.whole_m2_budget?nonBhpRow?.whole_m2_budget:nonBhpRow.original_fixed_m2_budget )).toFixed(2)
          // );
          // row.original_m3_budget = (
          //   (parseFloat(bhpRow?.whole_m3_budget?bhpRow.whole_m3_budget:bhpRow.original_fixed_m3_budget ) + parseFloat(nonBhpRow?.whole_m3_budget?nonBhpRow.whole_m3_budget:nonBhpRow.original_fixed_m3_budget )).toFixed(2)
          // );
          row.original_m2_budget = (
            (parseFloat(bhpRow?.whole_m2_budget?bhpRow.whole_m2_budget:bhpRow.original_m2_budget) + parseFloat(nonBhpRow?.whole_m2_budget?nonBhpRow?.whole_m2_budget:nonBhpRow.original_m2_budget )).toFixed(2)
          );
          row.original_m3_budget = (
            (parseFloat(bhpRow?.whole_m3_budget?bhpRow.whole_m3_budget:bhpRow.original_m3_budget ) + parseFloat(nonBhpRow?.whole_m3_budget?nonBhpRow.whole_m3_budget:nonBhpRow.original_m3_budget )).toFixed(2)
          );
          row.original_total_budget =parseFloat(row.original_m1_budget)+parseFloat(row.original_m2_budget)+parseFloat(row.original_m3_budget);
          
          /**For Download End */

          row.rev_tts_qtr = (
            Math.min((parseFloat(row.total_budget) / (parseFloat(row.total_qgp) || 1)) * 100)
          );

          row.rev_tts_m1 = (
            Math.min((parseFloat(row.m1_budget) / (parseFloat(row.m1_mgp) || 1)) * 100)
          );

          row.rev_tts_m2 = (
            Math.min((parseFloat(row.m2_budget) / (parseFloat(row.m2_mgp) || 1)) * 100)
          );

          row.rev_tts_m3 = (
            Math.min((parseFloat(row.m3_budget) / (parseFloat(row.m3_mgp) || 1)) * 100)
          );

          row.rev_tts_qtr = (
            Math.min((parseFloat(row.total_budget) / (parseFloat(row.total_qgp) || 1)) * 100)
          );



          // row.rev_tts_qtr = (
          //   Math.min((parseFloat(row.total_budget) / (parseFloat(row.total_qgp) || 1)) * 100)
          // ).toFixed(2) + '%';

          // row.rev_tts_m1 = (
          //   Math.min((parseFloat(row.m1_budget) / (parseFloat(row.m1_mgp) || 1)) * 100)
          // ).toFixed(2) + '%';

          // row.rev_tts_m2 = (
          //   Math.min((parseFloat(row.m2_budget) / (parseFloat(row.m2_mgp) || 1)) * 100)
          // ).toFixed(2) + '%';

          // row.rev_tts_m3 = (
          //   Math.min((parseFloat(row.m3_budget) / (parseFloat(row.m3_mgp) || 1)) * 100)
          // ).toFixed(2) + '%';

          // row.rev_tts_qtr = (
          //   Math.min((parseFloat(row.total_budget) / (parseFloat(row.total_qgp) || 1)) * 100)
          // ).toFixed(2) + '%';
        }
      } else if (row.bhp_type === 'BHP' || row.bhp_type === 'Non-BHP') {
        // For BHP and Non-BHP, calculate and update total_budget
        row.total_budget = (
          parseFloat(row.m1_budget || 0) + parseFloat(row.m2_budget || 0) + parseFloat(row.m3_budget || 0)
        ).toFixed(2);
        row.original_total_budget =(parseFloat(row.whole_m1_budget?row.whole_m1_budget:row.original_m1_budget)+parseFloat(row.whole_m2_budget?row.whole_m2_budget:row.original_m2_budget)+parseFloat(row.whole_m3_budget?row.whole_m3_budget:row.original_m3_budget));

        row.rev_tts_qtr = (
          Math.min((parseFloat(row.total_budget) / (parseFloat(row.total_qgp) || 1)) * 100)
        );

        row.rev_tts_m1 = (
            Math.min((parseFloat(row.m1_budget) / (parseFloat(row.m1_mgp) || 1)) * 100)
          );

          row.rev_tts_m2 = (
            Math.min((parseFloat(row.m2_budget) / (parseFloat(row.m2_mgp) || 1)) * 100)
          );

          row.rev_tts_m3 = (
            Math.min((parseFloat(row.m3_budget) / (parseFloat(row.m3_mgp) || 1)) * 100)
          );

          row.rev_tts_qtr = (
            Math.min((parseFloat(row.total_budget) / (parseFloat(row.total_qgp) || 1)) * 100)
          );


        // row.rev_tts_qtr = (
        //   Math.min((parseFloat(row.total_budget) / (parseFloat(row.total_qgp) || 1)) * 100)
        // ).toFixed(2) + '%';
      }
      
    });
    this.detailData.data =detailData;
  }

  getconverteredValue(columnName,Valu){
    if (typeof Valu == 'number'){
      return Valu.toFixed(2) + '%'
    }else{
      return Valu;
    }
    // if (columnName=='rev_tts_qtr'|| columnName =='rev_tts_m1'||columnName=='rev_tts_m2'||columnName=='rev_tts_m3'||columnName=='rev_tts_qtr'){
    //   Valu =Valu.toFixed(2) + '%'
    // }else{
    //   return Valu;
    // }

  }

  confirmMatchBudget() {
    const budgetInfo = this.CVRevsionDecreasedAccList
      .filter(item => item.selected === true)
      .map(item => ({
        account: item.account,
        small_c: item.small_c,
        bhp_tag: item.bhp_tag,
        request_id: item.request_id
      }));

    this.api_service.matchBudgetForSelectedAccounts(this.data, budgetInfo).subscribe(
      (response: any) => {
        this.modalService.hide();
        this.isReviseBudget = false;
        this.onTriggerMethod(this.data);
        this.showToast('Budgets matched successfully')
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }

  matchBudget() {
    this.modalRef = this.modalService.show(this.confirmcvRevisionDecreaseTemplate, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false
    }
    );
  }

  goBackToMatchBudget() {
    this.modalRef = this.modalService.show(this.approvingcvRevisionDecreaseTemplate, {
      class: 'modal-dialog-centered',
      backdrop: 'static',
      keyboard: false
    }
    );
  }

  continueWithRevision() {
    this.onTriggerMethod(this.data)
  }

  toggleAllAccounts(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    this.CVRevsionDecreasedAccList.forEach(data => {
      data.selected = isChecked;
    });
  }

  onSelectionChange(item: any, event: Event) {
    const checkbox = event.target as HTMLInputElement;
    if (checkbox.checked) {
      item.selected = true;
    } else {
      item.selected = false;
    }
  }

  isAllSelected() {
    return this.CVRevsionDecreasedAccList.length > 0 &&
      this.CVRevsionDecreasedAccList.every(data => data.selected);
  }

  getReviseTTSborder(col,value){
    let brvalue = {};
    if ((col=='rev_tts_qtr')&&parseFloat((value || '').toString().replace('%', '')) >= 100) {
      brvalue ={
        'border': '2px solid red',
        'display': 'block',
        'width': '100%',
        'text-align': 'center'
      }
    }
    return brvalue;
  }

  openSaveDataTemplate() {
    let overBudgetData = [... new Set(this.summaryData.data.filter((item =>parseFloat((item.rev_tts_qtr || '').toString().replace('%', '')) >= 100 )).map(item => item.small_c))];
    //let overBudgetData = this.summaryData.data.filter((item =>item.rev_tts_qtr==='100.00%'));
//    this.summaryBreachValue = [... new Set(
//       this.summaryData.data.filter(item => {
//       const ttsQtr = parseFloat(item.tts_qtr.toString().replace('%', ''));
//       const revTtsQtr = parseFloat(item.rev_tts_qtr.toString().replace('%', ''));
//       return revTtsQtr > ttsQtr;
//     }).map(item2 => item2.small_c)
    
//  )];
  const breachedValues: string[] = [];
  this.summaryData.filteredData.forEach(item => {
    if (item.breach) {
      if (item.small_c && !breachedValues.includes(item.small_c)) {
        breachedValues.push(item.small_c);
      }
    }
  }); 
  //const message = 'Qtr TTS% More than 100% for' + ' '+`${overBudgetData.join(', ')}`;
    if (overBudgetData.length>0) {
      const message = 'Qtr TTS% more than 100%';
      if (this.isSignedOff==0&&this.isAllowToMsg)
        this.showToast(message);
      this.enableSaveButton = false;
      return;
    }
    // let budgetAmt_breach = [... new Set(this.summaryDataOrgData.filter((item =>parseFloat((item.total_budget )) >parseFloat(item.fixed_total_budget) )).map(item => item.small_c))];
    // if (budgetAmt_breach.length ==0){
    let budgetBreach  = [... new Set(this.summaryData.data.filter(item=>item.bhp_type === "ALL"&&(parseFloat((item.total_budget )) >parseFloat(item.fixed_total_budget) )).map(item => item.small_c))];
    this.summaryBreachValue = Array.from(new Set([...budgetBreach,...breachedValues]));
      // }
  // this.summaryBreachValue = [... new Set(this.summaryBreachValue)]
    // If there are any breached values, show the toast message
    // if (budgetAmt_breach.length>0) { 
    //   this.summaryBreachValue =Array.from(new Set([...budgetAmt_breach, ...this.summaryBreachValue]));
      // if (breachedValues.length>0) {
        //   breachedValues = Array.from(new Set([...budgetAmt_breach, ...breachedValues]));
        //   msgToView ='Qtr TTS% and Budget breach for' + ' '+`${breachedValues.join(', ')}`;
        // } 
        // else{
          //   breachedValues = Array.from(new Set([...budgetAmt_breach, ...breachedValues]));
          //   msgToView ='Budget breach for' + ' '+`${breachedValues.join(', ')}`;
          // }     
   //     }
    // else{
    //   msgToView ="Qtr TTS% breach for "+`${breachedValues.join(', ')}`
    // }
    // if (this.summaryBreachValue.length>0){
    //   this.modalRef = this.modalService.show(this.breachAlert, {
    //     class: 'modal-dialog-centered custom-modal',});
    //   return;
    // }
    this.isLoading = true;
    this.api_service.checkBudgetRevIsallowed({'month':this.data.month,'quarter':this.data.quarter}).subscribe(
            (res:any)=>{
              this.isLoading = false;
              //is_edit_enable -0- enable 1-disable
              this.enabledEditRevision = res.is_edit_enable;
              if(res.is_edit_enable==0){
                 if (this.summaryBreachValue.length>0){
                    this.modalRef = this.modalService.show(this.breachAlert, {
                      class: 'modal-dialog-centered custom-modal',});
                    return;
                  }else{
                    this.modalRef = this.modalService.show(this.saveButtonTemplate, {
                      class: 'modal-dialog-centered',
                    });
                    return;
                  }
             
              }else{
                 this.modalRef = this.modalService.show(this.warningWhileSaveToBudgetRevisionNotAllowed, {
                    class: 'modal-dialog-centered'
                  });
                return;
              }

            })
    
  }

  resetRevisedData(){
    this.isLoading =true;
    
    this.api_service.checkBudgetRevIsallowed({'month':this.data.month,'quarter':this.data.quarter}).subscribe(
            (res:any)=>{
              //is_edit_enable -0- enable 1-disable
              this.isLoading = false;
              this.enabledEditRevision = res.is_edit_enable;
              if (this.enabledEditRevision==1){
                if(this.modalRef){
                 this.modalRef.hide();
                }
                 this.modalRef = this.modalService.show(this.warningToBudgetRevisionNotAllowed, {
                    class: 'modal-dialog-centered',
                  } );
                  return;
              }else{
                this.modalRef = this.modalService.show(this.ResetConfirm, {
                   class: 'modal-dialog-centered',
                 });
              }
            });
      
   
  }

  confirmReSet(){  
    //if (this.isFileUploaded==1)  {
      this.api_service.deleteUploadedFile(this.data).subscribe(
        (response: any) => { 
          if (response.messageCode ==200){
            setTimeout(() => {
            this.flag = true;
            this.selectedBhp = 'BHP tag';
            this.selectedAccount = 'Select Account';
            this.selectedbuSegment = "Select BU Segment";
            this.selectedSmallC = "Select Small C";
            this.filterByBHPType = false;
            this.filterByAccount = false;
            this.filterByBuSegment = false;
            this.filterBySmallC = false;
            this.enable_reset_btn = false;
            this.enableSaveButton = false;
            this.isAllowToMsg = false; 
            const message = 'Budget Reset Successfully';
            this.file_download.openSnackBar_2(message, 1);   
            this.getBudgetRevisionQTRdata(this.data);
           }, 200);
          }
        },
        (error) => {
          console.error('Error fetching data:', error);
        })
    // } else {
    //   this.detailData.filter = JSON.stringify({});
    //   this.selectedBhp = 'BHP tag';
    //   this.selectedAccount = 'Select Account';
    //   this.selectedbuSegment = "Select BU Segment";
    //   this.selectedSmallC = "Select Small C";
    //   this.filterByBHPType = false;
    //   this.filterByAccount = false;
    //   this.filterByBuSegment = false;
    //   this.filterBySmallC = false;
    //   this.getBudgetRevisionQTRdata(this.data);
    // }
   
  }

  saveRevisedBudgetData() {
    this.loading = true;
    this.modalRef.hide();
    const getBudgetValue = (item: any, wholeKey: string, altKey: string): string => {
      return String(item[wholeKey] ? item[wholeKey] : (item[altKey] || '0'));
    };
    const budgetInfo = this.detailsDataSource
    // const budgetInfo = this.detailData
      .map(item => ({
        account: item.customer_name || '',
        smallc: item.small_c || '',
        cspbusegment: item.csp_segment || '',
        bhp_tag: item.bhp_type || '',
        ttsrevM1: (item.rev_tts_m1 || ''),
        ttsrevM2: (item.rev_tts_m2 || ''),
        ttsrevM3: (item.rev_tts_m3 || ''),
        ttsrevqtr: (item.rev_tts_qtr || ''),
        revm1budget: getBudgetValue(item, 'whole_m1_budget', 'original_m1_budget'),
        revm2budget: getBudgetValue(item, 'whole_m2_budget', 'original_m2_budget'),
        revm3budget: getBudgetValue(item, 'whole_m3_budget', 'original_m3_budget'),
        revqtrbudget: (item.original_total_budget || '0'),
      }));
    this.api_service.updateRevisedBudgetData(this.data, budgetInfo).subscribe(
      (response: any) => {
        // this.modalRef.hide();
        if (response.messageCode==200){
          this.modalRef = this.modalService.show(this.budgetSavedSuccessfully, {
            class: 'modal-dialog-centered'
          }
          );
        }else {
          this.showToast('Error while updating the revised budget data');
        }
        this.loading = false;
        this.enableSaveButton = false;
        this.enable_reset_btn = false;
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }

  checkEnableSaveButton() {
    if(this.isSignedOff === 0){
      this.enableSaveButton = this.detailData.some(item =>
        item.whole_m1_budget ||
        item.whole_m2_budget ||
        item.whole_m3_budget
      );
      if (this.isFromUploadSuccess){
         this.enableSaveButton = true;
         this.isFromUploadSuccess = false;
      }
    }else{
      this.enableSaveButton = false;
    }
    const hasMaxTTS = this.detailData.some(item => {
      const isMaxTTS = 
        parseFloat(item.rev_tts_m1) === 100 ||
        parseFloat(item.rev_tts_m2) === 100 ||
        parseFloat(item.rev_tts_m3) === 100;
      if (isMaxTTS) {
        if (parseFloat(item.rev_tts_m1) === 100) {
          item.m1BorderClass = 'red-border'; 
        } else {
          item.m1BorderClass = ''; 
        }
        if (parseFloat(item.rev_tts_m2) === 100) {
          item.m2BorderClass = 'red-border'; 
        } else {
          item.m2BorderClass = ''; 
        }
        if (parseFloat(item.rev_tts_m3) === 100) {
          item.m3BorderClass = 'red-border'; 
        } else {
          item.m3BorderClass = ''; 
        }
      } else {
        item.m1BorderClass = '';
        item.m2BorderClass = '';
        item.m3BorderClass = '';
      }
    
      return isMaxTTS;
    });
  
    // Disable the save button, show toast, and apply red border if TTS is 100%
    if (hasMaxTTS) {      
      //this.enableSaveButton = true;
      const message = 'Qtr TTS% more than 100%';
     // this.enableSaveButton = false;
      // if (this.isSignedOff==0&&this.isAllowToMsg)
      //   this.showToast(message);
     // return;
    }
    let breachedValues: any=[];
    this.summaryData.filteredData.forEach(item => {
      if (item.breach) {
        if (item.small_c && !breachedValues.includes(item.small_c)) {
          breachedValues.push(item.small_c);
        }
      }
    });

    /**For TTS % more than 100 */
    let overBudgetData = [... new Set(this.summaryData.data.filter((item =>parseFloat((item.rev_tts_qtr || '').toString().replace('%', '')) >= 100 )).map(item => item.small_c))];

    if (overBudgetData.length>0){
      const message = 'Qtr TTS% more than 100%';
      if (this.isSignedOff==0&&this.isAllowToMsg)
        this.showToast(message);
      this.enableSaveButton = false;
      return;
    }

  
   let budgetAmt_breachNe = [... new Set(this.summaryData.data.filter(item=>item.bhp_type === "ALL"&&(parseFloat((item.total_budget )) >parseFloat(item.fixed_total_budget) )).map(item => ({
    small_c: item.small_c,
    total_budget: item.total_budget,
    fixed_total_budget: item.fixed_total_budget
    })))];
    console.log('budgetAmt_breachName::',budgetAmt_breachNe);
    // let budgetAmt_breach = [... new Set(this.summaryDataOrgData.filter((item =>parseFloat((item.total_budget )) >parseFloat(item.fixed_total_budget) )).map(item => item.small_c))];
    // // If there are any breached values, show the toast message
    // if (budgetAmt_breach.length ==0){
    let budgetAmt_breach= [... new Set(this.summaryData.data.filter(item=>item.bhp_type === "ALL"&&(parseFloat((item.total_budget )) >parseFloat(item.fixed_total_budget) )).map(item => item.small_c))];
  //  }
    let msgToView = '';
    if (budgetAmt_breach.length>0) { 
      if (breachedValues.length>0) {
        breachedValues = Array.from(new Set([...budgetAmt_breach, ...breachedValues]));
        msgToView ='Qtr TTS% or Budget breach for' + ' '+`${breachedValues.join(', ')}`;
      } 
      else{
        breachedValues = Array.from(new Set([...budgetAmt_breach, ...breachedValues]));
        msgToView ='Budget breach for' + ' '+`${breachedValues.join(', ')}`;
      }     
    }else{
      msgToView ="Qtr TTS% breach for "+`${breachedValues.join(', ')}`
    }
    if (breachedValues.length > 0) {
      const message = 'Qtr Budget or TTS% breach for' + ' '+`${breachedValues.join(', ')}`;
      if (this.isSignedOff==0&&this.isAllowToMsg)
        this.showToast(message)
    }
  }

  isInputEnabled(element: any, column: string): boolean {
    if(this.isSignedOff === 0){
      if(this.CanCreate === 1){
        if(this.enabledEditRevision==1){
          return false;
        }

        if (element.bhp_type.toUpperCase() === 'BHP') {
          return ((column === 'm1_budget' && this.enableM1) ||
            (column === 'm2_budget' && this.enableM2) ||
            (column === 'm3_budget' && this.enableM3))
        } else if (element.bhp_type.toUpperCase() === 'NON-BHP') {
          return ((column === 'm1_budget' && this.enableM1) ||
            (column === 'm2_budget' && this.enableM2) ||
            (column === 'm3_budget' && this.enableM3))
        }
      }else{
        return false;
      }
    }else{
      return false;
    }
  }

  // getFormattedValue(value: any): string {
  //   if (value && typeof value === 'string' && value.includes('%')) {
  //     return value; 
  //   }
 
  //   if (!isNaN(value)) {
  //     const dividedValue = value / 100000;
  //     const roundedValue = (dividedValue * 100) / 100;
  //     return roundedValue.toFixed(2); 
  //   }
    
  //   return value;
  // }
  getTwoDecimal(column,valu){
    if( column!='bhp_type'&& column!='csp_segment'&&column!='small_c'&& column!='customer_name'&&column!='rev_tts_qtr'&& column !='rev_tts_m1'&&column!='rev_tts_m2'&&column!='rev_tts_m3'&&column!='rev_tts_qtr'){
      return parseFloat(valu).toFixed(2);
    }
    return valu;
  }


getFormattedValue(value: any): any {
    if (value && typeof value === 'string' && value.includes('%')) {
      return value; 
    }
 
    if (!isNaN(value)) {
      const dividedValue = value / 100000;
      //const roundedValue = (dividedValue * 100) / 100;
      return (dividedValue * 100) / 100; 
      //return roundedValue.toFixed(2); 
    }
    
    return value;
  }
  onAmountChange(event: any, element: any, column: string): void {
    const formattedValue = parseFloat(event).toFixed(2); // Format to 2 decimals
    element[column] = formattedValue; // Update the value with formatted value
  }
  multiplyForApi(value: string): number {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      return Math.round(numValue * 100000); 
    }
    return numValue;
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
  }

  getOrginalValue(value){
    if (value && typeof value === 'string' && value.includes('%')) {
      return value; 
    }   
    if (!isNaN(value)) {
      const dividedValue = value * 100000;
      return dividedValue.toString().includes('.') 
        ? dividedValue.toString().substring(0, dividedValue.toString().indexOf('.') + 3) 
        : dividedValue.toString();
    }    
    return value;
  }

  OpenReupload_Budget_Revision_POP_UP(){
    this.isLoading = false;
    this.modalRef = this.modalService.show(this.uploadingAnotherFileTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }

  confirmReupload(){
    
    this.api_service.deleteUploadedFile(this.data).subscribe(
      (response: any) => { 
        if (response.messageCode ==200){
          this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff':false,'dataAvail': false});
          setTimeout(() => {
           this.flag = true;
           this.selectedBhp = 'BHP tag';
           this.selectedAccount = 'Select Account';
           this.selectedbuSegment = "Select BU Segment";
           this.selectedSmallC = "Select Small C";
           this.filterByBHPType = false;
           this.filterByAccount = false;
           this.filterByBuSegment = false;
           this.filterBySmallC = false;
           this.enable_reset_btn = false;
           this.enableSaveButton = false;
           this.isAllowToMsg = false; 
          this.getBudgetRevisionQTRdata(this.data);
          // this.openUploadModal();
           this.sharedService.callMethod(); 

         }, 200);
        }
      },
      (error) => {
        console.error('Error fetching data:', error);
      })
  }

 
  
  
}
