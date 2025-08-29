import { Component, HostListener, OnInit, ViewChild, TemplateRef, Input, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy, NgZone} from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import { Observable } from 'rxjs';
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
import { Router } from '@angular/router';
import { CommonModule, NgIf } from '@angular/common';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-budget-signoff',
  templateUrl: './budget-signoff.component.html',
  styleUrls: ['./budget-signoff.component.css'],
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: true,
  imports: [MatTableModule, MatTabsModule, MatFormFieldModule,MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule,CommonModule,FormsModule,NgIf],
})
export class BudgetSignoffComponent implements OnInit{
  summaryDataSource: MatTableDataSource<any>;
  dpRevisionsummaryDataSource: MatTableDataSource<any>;
  detailsDataSource: MatTableDataSource<any>;
  dpRevisiondetailsDataSource: MatTableDataSource<any>;
  @ViewChild('summaryPaginator') summaryPaginator: MatPaginator;
  @ViewChild('detailsPaginator') detailsPaginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
 
  dpRevisiondisplayedColumnsSummary: string[] = [];
  summarydisplayedColumns: string[] = [];
  dpRevisionsummarydisplayedColumns: string[] = [];
  detaileddisplayedColumns: string[] = [];
  dpRevisiondetaileddisplayedColumns: string[] = [];
  dpRevisionsummaryColumns: any;
  budgetRevisionsummarydisplayedColumns: string[] = [];
  budgetRevisiondisplayedColumnsSummary: string[] = [];
  budgetRevisionsummaryColumns: any;
  budgetRevisiondetaileddisplayedColumns: string[] = [];
  budgetRevisiondetailColumns: string[] = [];
  summaryColumns: any;
  detailColumns: any;
  dpRevisiondetailColumns: any;
  summaryData: MatTableDataSource<any>;
  dpRevisionsummaryData: MatTableDataSource<any>;
  detailData: MatTableDataSource<any>;
  dpRevisiondetailData: MatTableDataSource<any>;
  budgetRevisiondetailData: MatTableDataSource<any>;
  budgetRevisionsummaryData: MatTableDataSource<any>;
  apiResponse: any;
  errorFilelink: any;
  errorMessage: any;
  QuarterMonth: any;
  pageTitle: string = '';
  isDownloadTemp: boolean;
  isUploadFile : boolean;
  isFileSelected : boolean;
  bhpfileselected: boolean = false;
  base64String: any;
  budgetSignOff :boolean = false;
  showView : boolean = false;  
  selectedMonth : any;
  selectedQuater : any;
  panelOpenState = false;
  defaultTab : any = 1;
  Showfilter_dataApproved = false;
  displayedColumns: string[] = [];
  dataSource: MatTableDataSource<any>;
  dpRevisionDataSource: MatTableDataSource<any>;
  dataSourceChild: MatTableDataSource<any>;
  // this paginators are for table data 
  @ViewChild(MatPaginator) paginator: MatPaginator;
  isLoading: boolean = false;
  Apidata: any;
  ApiDetails: any;
  columnWidths: { [key: string]: number } = {};
  modalRef: BsModalRef;
  selectedTab: string = 'Sign off';
  totalCount: any = '';
  errorCount: any = '';
  simpleerrorMessage : any = '';
  selectedFile: any;
  showerrorMessage: boolean = false;
  resMessage: any = '';
  request_id: any = '';
  approver_mail_id: any = '';
  approver_name: any = '';
  cut_off_date: any = '';
  defaultMessage_whenUpload : string = '' ;
  loading : boolean = false;
  quarters: string[] = [];
  CanCreate: any;
  uploadableQuarter: any;
  uploadableMonths: any;
  uploadableEnable: any;
  subscription: any;
  flag : boolean = true;
  displayMessage: string = '';
  showUpload_Button : any;
  bhps: string[] = ['BHP', 'Non-BHP', 'All'];
  accounts: string[] = ['Amazon', 'Flipkart'];
  smallC: string[] = [];
  buSegment: string[] = [];
  selectedBhp: string = "ALL";
  selectedAccount: string = 'Account'; 
  selectedSmallC: string = 'Small C'; 
  selectedbuSegment: string = 'BU Segment'; 
  filterByBHPType: boolean = false;
  filterByAccount: boolean = false;  
  filterByBuSegment: boolean = false;
  filterBySmallC: boolean = false;  
  userRoleId: string = '';
  isUploadEnabled: boolean = false;
  selectedQuarter_ForView: any = '';
  uploaded_Budget_Quarter: any;
  headerData: any;
  notUploadedAllSmallC: boolean = false;
  allIsApproved: boolean = false;
  ishaveRejected: boolean = false;
  isAllIsRejected: boolean = false;
  selectedQtrData: any;
  hiddenColumns: any = [];
  expandedColumns: { [key: string]: boolean } = {};   
  detailexpandedColumns:  { [key: string]: boolean } = {}; 
  detailedTableColumns: string[];
constructor( private ngZone: NgZone,private modalService: BsModalService,private cd: ChangeDetectorRef, private api_service : ApiService,private router: Router,
            private commonData_Service : CommondataService,private sharedService: ShareMethodService, private file_download : FileDownloadService 
){}
  ngOnInit(): void {
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data && (data.pageTitle =='Budget Signoff' ||data.pagetitle =='Budget Signoff' ||data.pagetitle == 'budgetsignoff' || data.pagetitle == 'BUDGETSIGNOFF')){
        this.onTriggerMethod(data);    
        this.flag = true;
        this.selectedQtrData = data;
        this.isUploadEnabled = data.enableUpload;
        if(this.flag == true){
           this.flag = false;
        }    
      }          
    });
    this.userRoleId = localStorage.getItem('roleid');
    this.pageTitle = localStorage.getItem('tts-path');
    //throw new Error('Method not implemented.');
    this.setquarter_Month('budget');
    this.selectedBhp = 'BHP tag'
    this.commonData_Service.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    }); 
    
  }
  
  onTriggerMethod(data: any) {
    data.pagetitle = this.router.url.replace('/','').toUpperCase()
    if(data.pagetitle == 'budgetsignoff' || data.pagetitle == 'BUDGETSIGNOFF' && this.flag == true)
      {
      this.defaultApiMethod(data);      
    }        
  }
  viewRequestSummary() {    
    let tabindex=0;
    if(this.allIsApproved)
      tabindex = 0;
    else if (this.ishaveRejected||this.isAllIsRejected)
      tabindex = 2;
    else 
      tabindex = 1;
    this.commonData_Service.setStorage('uploadedtrackrequest', tabindex);
    this.router.navigate(['/requestsummary']);
  }
  openUploadModal(currentPage: any){
    this.sharedService.callMethod();
  }

  applyFilter2(fromfilter,selValue){
    let bhpType = this.selectedBhp; 
    let accountname = this.selectedAccount;
    let smallC = this.selectedSmallC;
    let buSegment = this.selectedbuSegment;
    if (fromfilter =='bhp'){
      this.filterByBHPType = true;     
    }
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }
    if (fromfilter =='buSegment'){
      this.filterByBuSegment = true;
    }
    if (fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    this.detailData.filter = JSON.stringify({ bhpType,accountname,buSegment,smallC});
   // this.detailsDataSource.filter = JSON.stringify({ accountname, bhpType });
  }

  applyFilterDP(fromfilter,selValue){
    let bhpType = this.selectedBhp; 
    let accountname = this.selectedAccount;
    let smallC = this.selectedSmallC;
    let buSegment = this.selectedbuSegment;
    if (fromfilter =='bhp'){
      this.filterByBHPType = true;
     
    }
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }
    if (fromfilter =='buSegment'){
      this.filterByBuSegment = true;
    }
    if (fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    this.dpRevisiondetailData.filter = JSON.stringify({ bhpType,accountname,buSegment,smallC});
   // this.detailsDataSource.filter = JSON.stringify({ accountname, bhpType });
  }

  applyFilterBudgetRevision(fromfilter,selValue){
    let bhpType = this.selectedBhp; 
    let accountname = this.selectedAccount;
    let smallC = this.selectedSmallC;
    let buSegment = this.selectedbuSegment;
    if (fromfilter =='bhp'){
      this.filterByBHPType = true;
     
    }
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }
    if (fromfilter =='buSegment'){
      this.filterByBuSegment = true;
    }
    if (fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    this.budgetRevisiondetailData.filter = JSON.stringify({ bhpType,accountname,buSegment,smallC});
   // this.detailsDataSource.filter = JSON.stringify({ accountname, bhpType });
  }

  customFilterPredicateBudgetRevision(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, bhpType,buSegment, smallC} = filterCriteria;
      if(this.userRoleId !='2') {
        if (this.filterByBHPType && this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
          const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces && matchesBhpType && matchesSmallC;
        }
        else if (this.filterByBHPType  && this.filterBySmallC){       
          const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return matchesBhpType && matchesSmallC;
        }else if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
           
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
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
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        }   
      }
      if (this.userRoleId =='2') {
        if((this.filterByBuSegment) && (this.filterByBHPType)) {
            const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()==buSegment: true;//buSegment ? data.csp_segment.toLowerCase().includes(buSegment.toLowerCase()) : true;              
            return matchesBhpType&&buSegmentMathces;
          }else if (this.filterByBuSegment){
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()===buSegment: true;//buSegment ? data.csp_segment.includes(buSegment) : true;
           // buSegment? data.csp_segment==buSegment: true;
            return buSegmentMathces;
          } else if (this.filterByBHPType){
            const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
            return matchesBhpType;
          }
      }
      // if( this.userRoleId =='KAE') {
      //   if ((this.filterByBHPType) && (this.filterBySmallC)){
      //      // const SmallCMatches = accountname ? data.smallC.toLowerCase().includes(accountname.toLowerCase()) : true;
      //       const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
      //       return matchesBhpType;
      //      // return SmallCMatches && matchesBhpType;
      //   } else if(this.filterBySmallC){
      //     const SmallCMatches = accountname ? data.smallC.toLowerCase().includes(accountname.toLowerCase()) : true;
      //     return SmallCMatches;
      //   }else{
      //     const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
      //     return matchesBhpType;
      //   }
      // }
      
    };
    return filterFunction;
  }
  
  customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, bhpType,buSegment, smallC} = filterCriteria;
      if(this.userRoleId !='2') {
        if (this.filterByBHPType && this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
          const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces && matchesBhpType && matchesSmallC;
        }
        else if (this.filterByBHPType  && this.filterBySmallC){       
          const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return matchesBhpType && matchesSmallC;
        }else if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
           
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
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
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        }   
      }
      if (this.userRoleId =='2') {
        if((this.filterByBuSegment) && (this.filterByBHPType)) {
            const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()==buSegment: true;//buSegment ? data.csp_segment.toLowerCase().includes(buSegment.toLowerCase()) : true;              
            return matchesBhpType&&buSegmentMathces;
          }else if (this.filterByBuSegment){
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()===buSegment: true;//buSegment ? data.csp_segment.includes(buSegment) : true;
           // buSegment? data.csp_segment==buSegment: true;
            return buSegmentMathces;
          } else if (this.filterByBHPType){
            const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
            return matchesBhpType;
          }
      }
      // if( this.userRoleId =='KAE') {
      //   if ((this.filterByBHPType) && (this.filterBySmallC)){
      //      // const SmallCMatches = accountname ? data.smallC.toLowerCase().includes(accountname.toLowerCase()) : true;
      //       const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
      //       return matchesBhpType;
      //      // return SmallCMatches && matchesBhpType;
      //   } else if(this.filterBySmallC){
      //     const SmallCMatches = accountname ? data.smallC.toLowerCase().includes(accountname.toLowerCase()) : true;
      //     return SmallCMatches;
      //   }else{
      //     const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
      //     return matchesBhpType;
      //   }
      // }
      
    };
    return filterFunction;
  }

  customFilterPredicateDP(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, bhpType,buSegment, smallC} = filterCriteria;
      if(this.userRoleId !='2') {
        if (this.filterByBHPType && this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
          const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces && matchesBhpType && matchesSmallC;
        }
        else if (this.filterByBHPType  && this.filterBySmallC){       
          const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return matchesBhpType && matchesSmallC;
        }else if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
           
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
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
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        }   
      }
      if (this.userRoleId =='2') {
        if((this.filterByBuSegment) && (this.filterByBHPType)) {
            const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()==buSegment: true;//buSegment ? data.csp_segment.toLowerCase().includes(buSegment.toLowerCase()) : true;              
            return matchesBhpType&&buSegmentMathces;
          }else if (this.filterByBuSegment){
            const buSegmentMathces = buSegment? data.csp_segment.toUpperCase()===buSegment: true;//buSegment ? data.csp_segment.includes(buSegment) : true;
           // buSegment? data.csp_segment==buSegment: true;
            return buSegmentMathces;
          } else if (this.filterByBHPType){
            const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;
            return matchesBhpType;
          }
      }
      // if( this.userRoleId =='KAE') {
      //   if ((this.filterByBHPType) && (this.filterBySmallC)){
      //      // const SmallCMatches = accountname ? data.smallC.toLowerCase().includes(accountname.toLowerCase()) : true;
      //       const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
      //       return matchesBhpType;
      //      // return SmallCMatches && matchesBhpType;
      //   } else if(this.filterBySmallC){
      //     const SmallCMatches = accountname ? data.smallC.toLowerCase().includes(accountname.toLowerCase()) : true;
      //     return SmallCMatches;
      //   }else{
      //     const matchesBhpType = bhpType ? data.bhp_type.toLowerCase() === bhpType.toLowerCase() : true;      
      //     return matchesBhpType;
      //   }
      // }
      
    };
    return filterFunction;
  }

  removeFilter(): void{
    this.ngZone.run(() => {
      if (this.detailData)
        this.detailData.filter = JSON.stringify({});
      if(this.dpRevisiondetailData)
        this.dpRevisiondetailData.filter = JSON.stringify({});
      if(this.budgetRevisiondetailData){
        this.budgetRevisiondetailData.filter = JSON.stringify({});
      }
      this.selectedBhp ='BHP tag';
      this.selectedAccount = 'Account';
      this.selectedbuSegment = "BU Segment";
      this.selectedSmallC = "Small C";
    // this.buSegment.unshift('Select BuSegment');
      this.filterByBHPType = false;
      this.filterByAccount = false;
      this.filterByBuSegment = false;
      this.filterBySmallC = false;
      this.cd.detectChanges();
    });
  }

  setquarter_Month(data: any){
    this.api_service.callDynamicMethodView(data).subscribe(
      (response) => {
        this.uploaded_Budget_Quarter = Object.keys(response.enable);
        if(response.user_message.length > 0){
           this.defaultMessage_whenUpload = response.user_message;
           this.showView = true;
        } 
        else {
          this.showView = false;
        }       
        //this.setupUploadOptions(response);
        this.QuarterMonth = response;
        this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message');
        //this.setDefaultQuarterAndMonth();
        this.commonData_Service.setStorage('quarter',Object.keys(response.enable)[0]);
        this.setupUploadableMonths(response);
      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
    this.checkCreatePermissions();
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
      if (this.uploadableMonths?.length == 3) {
        //this.uploadableMonths.unshift('ALL');
      }
    }
  }

  defaultApiMethod(data?: any) {    // pagetitle = BUDGET SIGNOFF for this page
    this.isLoading = true;
    if( this.flag == true){
      this.flag = false;
    data = {
      quarter: data.quarter,
      reqType: 'A'
    };
    // console.log(data.quarter);
    this.selectedQuarter_ForView = data.quarter;
    this.api_service.Default_api_budgetsignoff_working(data).subscribe(
       (response: any) => {
        setTimeout(()=> {this.flag = true},200);
        this.isLoading = false;
        //this.flag = false;        
      const order = ['BHP', 'NON-BHP', 'ALL'];
      if(response.messageCode == '200')  
        {
          if (response.data.status){
            this.headerData = JSON.parse(response.data.status);
            this.notUploadedAllSmallC = this.headerData.every(item => item.status == 0);
            this.allIsApproved = this.headerData.every(item => item.status == 2);
            this.ishaveRejected = this.headerData.some(item => item.status == 3);
            this.isAllIsRejected = this.headerData.every(item => item.status == 3);
          }            
          //Status check on header
          if (response.data.summary){
          this.apiResponse = response.data;
          if(this.apiResponse == null)
          {
            this.displayMessage = "data";
            return;
          }
          this.displayMessage = "";

          this.summarydisplayedColumns = JSON.parse(response.data.column_header);
         
          this.displayedColumns = [
            'small_c', 'csp_segment', 'bhp_type', 'tts_qtr', 'total_budget', 'total_qgp', 
          ];
          this.detailedTableColumns = [
            'customer_name','small_c', 'csp_segment', 'bhp_type', 'tts_qtr', 'total_budget', 'total_qgp',
          ];
          if (this.userRoleId=='2'){
            this.detailedTableColumns = [
              'small_c', 'csp_segment', 'master_pod','bhp_type', 'tts_qtr', 'total_budget', 'total_qgp',
            ];
          }
          this.detaileddisplayedColumns = JSON.parse(response.data.column_details);
          this.summaryColumns = JSON.parse(response.data.column_header_name);
           console.log('tttttttttttt',this.summaryColumns );
           console.log('tttttttttttt2222',this.displayedColumns );
          this.detailColumns = JSON.parse(response.data.column_details_name);                    
          this.summaryData = new MatTableDataSource(response.data.summary);
          //this.summaryData = new MatTableDataSource(this.sortData(response.data.summary));
          this.detailData = new MatTableDataSource(response.data.details);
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
         /**Remove Dulicate Values End */ 
          this.detailData.filterPredicate = this.customFilterPredicate();
          this.detailData.paginator = this.paginator;
          this.detailData.sort = this.sort;  
        }else{
         
          this.displayMessage = "data";
        }
        }
        else{
          this.headerData = [];
          this.displayMessage = "data";
          if (this.summaryData)
            this.summaryData.data = [];
          if (this.detailData)
            this.detailData.data = [];
          // this.summaryData = new MatTableDataSource([]);
          // this.detailData = new MatTableDataSource([]);  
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
    this.detailexpandedColumns = {}
    this.expandedColumns = {}
    this.selectedTab = event.tab.textLabel;
    this.selectedBhp ='BHP tag';
      this.selectedAccount = 'Account';
      this.selectedbuSegment = "BU Segment";
      this.selectedSmallC = "Small C";
    // this.buSegment.unshift('Select BuSegment');
      this.filterByBHPType = false;
      this.filterByAccount = false;
      this.filterByBuSegment = false;
      this.filterBySmallC = false;
 
   if(this.selectedTab=='Sign off'){
    this.defaultApiMethod(this.selectedQtrData);
      // this.detailData = new MatTableDataSource(this.apiResponse.details);
      // this.detailData.filterPredicate = this.customFilterPredicate();
      // this.detailData.paginator = this.paginator;
      // this.detailData.sort = this.sort;
   } 
   else if (this.selectedTab=='DP Revision'){
    this.fetchDPRevisionData(this.selectedQtrData);
   } else{
    this.fetechBudgetRevisionData(this.selectedQtrData);
   }
   
  }

  fetechBudgetRevisionData(data){
    this.api_service.get_budget_revision_data(data).subscribe(
      (response: any) => {
       setTimeout(()=> {this.flag = true},200);
       this.isLoading = false;       
     if(response.messageCode == '200')  
       {
        if(response.data&&response.data.details == null)
         {
           this.displayMessage = "data";
           return;
         }else{
         this.displayMessage = "";
         this.budgetRevisionsummarydisplayedColumns = JSON.parse(response.data.column_header);
         this.displayedColumns = [
          'small_c', 'csp_segment', 'bhp_type', 'tts_qtr', 'total_budget', 'total_qgp', 
        ];

        this.detailedTableColumns = [
          'customer_name','small_c', 'csp_segment', 'bhp_type', 'tts_qtr', 'total_budget', 'total_qgp',
        ];
        if (this.userRoleId=='2'){
          this.detailedTableColumns = [
            'small_c', 'csp_segment', 'bhp_type','master_pod', 'tts_qtr', 'total_budget', 'total_qgp',
          ];
        }       
         this.budgetRevisiondetaileddisplayedColumns = JSON.parse(response.data.column_details);
         this.budgetRevisionsummaryColumns = JSON.parse(response.data.column_header_name);
         this.summaryColumns =[];
         this.summaryColumns = this.budgetRevisionsummaryColumns;
         this.budgetRevisiondetailColumns = JSON.parse(response.data.column_details_name);          
         this.budgetRevisionsummaryData = new MatTableDataSource(response.data.summary);
        // this.dpRevisionsummaryData = new MatTableDataSource(this.sortData(response.data.summary));
         this.budgetRevisiondetailData = new MatTableDataSource(response.data.details);        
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
        /**Remove Dulicate Values End */ 
         this.budgetRevisiondetailData.filterPredicate = this.customFilterPredicateBudgetRevision();
         }
       }else{        
         this.displayMessage = "data";
       }
     },
      (error) => {
        console.error('API call failed:', error);
        this.isLoading = false;
     }
    );

  }
  fetchDPRevisionData(data){
    this.api_service.get_dp_revision_data(data).subscribe(
      (response: any) => {
       setTimeout(()=> {this.flag = true},200);
       this.isLoading = false;
       
     if(response.messageCode == '200')  
       {
        if(response.data&&response.data.details == null)
         {
           this.displayMessage = "data";
           return;
         }else{

         
         this.displayMessage = "";
         this.dpRevisionsummarydisplayedColumns = JSON.parse(response.data.column_header);
         this.displayedColumns = [
          'small_c', 'csp_segment', 'bhp_type', 'tts_qtr', 'total_budget', 'total_qgp', 
        ];

        this.detailedTableColumns = [
          'customer_name','small_c', 'csp_segment', 'bhp_type', 'tts_qtr', 'total_budget', 'total_qgp',
        ];
        if (this.userRoleId=='2'){
          this.detailedTableColumns = [
            'small_c', 'csp_segment', 'bhp_type','master_pod','tts_qtr', 'total_budget', 'total_qgp',
          ];
        }

         this.dpRevisiondetaileddisplayedColumns = JSON.parse(response.data.column_details);
         this.dpRevisionsummaryColumns = JSON.parse(response.data.column_header_name);
         this.summaryColumns =[];
         this.summaryColumns = this.dpRevisionsummaryColumns;
         this.dpRevisiondetailColumns = JSON.parse(response.data.column_details_name);          
         this.dpRevisionsummaryData = new MatTableDataSource(response.data.summary);
        // this.dpRevisionsummaryData = new MatTableDataSource(this.sortData(response.data.summary));
         this.dpRevisiondetailData = new MatTableDataSource(response.data.details);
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
        /**Remove Dulicate Values End */ 
         this.dpRevisiondetailData.filterPredicate = this.customFilterPredicateDP();
        //  this.dpRevisiondetailData.paginator = this.paginator;
        //  this.dpRevisiondetailData.sort = this.sort;  
         }
       }else{        
         this.displayMessage = "data";
       }
     },
      (error) => {
        console.error('API call failed:', error);
        this.isLoading = false;
     }
    );

  }

  close() {
    this.modalRef.hide();
  }  
  goTobudgetworking(){
    this.router.navigate(['/budgetworking']);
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
      quarter: this.uploadableQuarter[0],
      month: this.uploadableMonths[0],
      year: year.toString(),
      //FileType: this.fileType_for
    };
    this.budgetFile_validation(payload, template);
  }

  downloadSuccessToast(){
    this.modalRef.hide();
    this.file_download.openSnackBar_2("Error file downloaded successfully", 1);
  }
  // Not using this method
  budgetFile_validation(payload, template){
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
    // if(this.selectedMonths.length == 0){
    //   this.showerrorMessage = true;
    // }else{
    //   this.showerrorMessage = false;
    // }
  } else {
    this.isFileSelected = false;
    this.bhpfileselected = false;
    this.showerrorMessage = true;
    this.errorMessage = 'Please select a .csv file';
  }
}

moveTobudgetWorking(view?:any){
  if(view == 'view'){
    localStorage.setItem('onlyView','onlyView');
  } else{
    localStorage.setItem('onlyView','');
  }
  this.router.navigate(['budgetworking']);
}

clearError(){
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

primarySortKeys: string[] = ['small_c','csp_segment','customer_name'];
secondarySortKey: string = 'bhp_type';

sortData(dataSource: any[]): any[] {
  if (!this.primarySortKeys || this.primarySortKeys.length === 0) return dataSource;

  const bhpOrder = ['BHP', 'NON-BHP','ALL'];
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

exportToCsv() {
  if (this.detailData) {
    let convertedData = this.detailData.filteredData.map(item => ({
      total_qgp: (parseFloat(item.total_qgp) * 100000),
      m1_mgp: (parseFloat(item.m1_mgp) * 100000),
      m3_mgp: (parseFloat(item.m3_mgp) * 100000),
      m1_budget: (parseFloat(item.m1_budget) * 100000),
      total_budget: (parseFloat(item.total_budget) * 100000),
      m2_mgp: (parseFloat(item.m2_mgp) * 100000),
      m2_budget: (parseFloat(item.m2_budget) * 100000),
      m3_budget: (parseFloat(item.m3_budget) * 100000),
      bhp_type: item.bhp_type,
      csp_segment: item.csp_segment,
      customer_name: item.customer_name,
      small_c: item.small_c,
      tts_m1: item.tts_m1,
      tts_m2: item.tts_m2,
      tts_m3: item.tts_m3,
      tts_qtr: item.tts_qtr,
      master_pod: item.master_pod,

    //  m3_budget: (parseFloat(item.m3_budget) * 100000).toString(),

    }));
    const csvData = this.convertToCSV(convertedData);
    this.downloadCSV(csvData, 'BudgetSignoff_Report.csv');
  } else {
    console.error("Data source is empty or undefined.");
  }
}
exportToCsvDP() {
  if (this.dpRevisiondetailData) {    
    let convertedData = this.dpRevisiondetailData.filteredData.map(item => ({
      total_qgp: (parseFloat(item.total_qgp) * 100000),
      m1_mgp: (parseFloat(item.m1_mgp) * 100000),
      m3_mgp: (parseFloat(item.m3_mgp) * 100000),
      m1_budget: (parseFloat(item.m1_budget) * 100000),
      total_budget: (parseFloat(item.total_budget) * 100000),
      m2_mgp: (parseFloat(item.m2_mgp) * 100000),
      m2_budget: (parseFloat(item.m2_budget) * 100000),
      m3_budget: (parseFloat(item.m3_budget) * 100000),
      bhp_type: item.bhp_type,
      csp_segment: item.csp_segment,
      customer_name: item.customer_name,
      small_c: item.small_c,
      tts_m1: item.tts_m1,
      tts_m2: item.tts_m2,
      tts_m3: item.tts_m3,
      tts_qtr: item.tts_qtr,
      master_pod: item.master_pod,
    }));
    const csvData = this.convertToCSVDP(convertedData);
    this.downloadCSV(csvData, 'DPRevision_Report.csv');
  } else {
    console.error("Data source is empty or undefined.");
  }
}

exportToCsvBudgetRevison() {
  if (this.budgetRevisiondetailData) {
    let convertedData = this.budgetRevisiondetailData.filteredData.map(item => ({
      total_qgp: (parseFloat(item.total_qgp) * 100000),
      m1_mgp: (parseFloat(item.m1_mgp) * 100000),
      m3_mgp: (parseFloat(item.m3_mgp) * 100000),
      m1_budget: (parseFloat(item.m1_budget) * 100000),
      total_budget: (parseFloat(item.total_budget) * 100000),
      m2_mgp: (parseFloat(item.m2_mgp) * 100000),
      m2_budget: (parseFloat(item.m2_budget) * 100000),
      m3_budget: (parseFloat(item.m3_budget) * 100000),
      bhp_type: item.bhp_type,
      csp_segment: item.csp_segment,
      customer_name: item.customer_name,
      small_c: item.small_c,
      tts_m1: item.tts_m1,
      tts_m2: item.tts_m2,
      tts_m3: item.tts_m3,
      tts_qtr: item.tts_qtr,
      master_pod: item.master_pod,
    }));
    const csvData = this.convertToCSVBudgetRevision(convertedData);
    this.downloadCSV(csvData, 'BudgetRevision_Report.csv');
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
convertToCSVDP(data: any[]): string {  
  const header = this.dpRevisiondetaileddisplayedColumns.map(col => this.escapeCSV(this.dpRevisiondetailColumns[col])).join(',');
  const rows = data.map(row => {
    return this.dpRevisiondetaileddisplayedColumns.map(col => this.escapeCSV(row[col])).join(',');
  });
  return [header, ...rows].join('\r\n');
}

convertToCSVBudgetRevision(data: any[]): string {  
  const header = this.budgetRevisiondetaileddisplayedColumns.map(col => this.escapeCSV(this.budgetRevisiondetailColumns[col])).join(',');
  const rows = data.map(row => {
    return this.budgetRevisiondetaileddisplayedColumns.map(col => this.escapeCSV(row[col])).join(',');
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
  window.scrollTo({
    top: 0,
    behavior: 'smooth' // Optional for smooth scrolling
  });
  this.file_download.openSnackBar_2("Report downloaded successfully", 1);
}
onColumnExpand(column: any,type:any): void {
  // Specify the desired sequence for all columns
  if(type === 'summary'){
    const columnSequence = [
      'small_c', 'csp_segment', 'bhp_type',
      'tts_m1', 'tts_m2', 'tts_m3', 'tts_qtr',
      'm1_budget', 'm2_budget', 'm3_budget', 'total_budget',
      'm1_mgp', 'm2_mgp', 'm3_mgp', 'total_qgp',
    
    ];
  
    const columnMapping: { [key: string]: string[] } = {
      'tts_qtr': ['tts_m1', 'tts_m2', 'tts_m3'],
      'total_budget': ['m1_budget', 'm2_budget', 'm3_budget'],
      'total_qgp': ['m1_mgp', 'm2_mgp', 'm3_mgp'],
     
    };
  
    const dynamicColumns = columnMapping[column] || [];
  
    // Toggle the expanded state for the column
    this.expandedColumns[column] = !this.expandedColumns[column];
  
    if (this.expandedColumns[column]) {
      // Expand: Add the dynamic columns
      this.displayedColumns = [...this.displayedColumns, ...dynamicColumns];
    } else {
      // Collapse: Remove the dynamic columns
      this.displayedColumns = this.displayedColumns.filter(col => !dynamicColumns.includes(col));
    }
  
    // Ensure the sequence is maintained
    this.displayedColumns = columnSequence.filter(col => this.displayedColumns.includes(col));
  
    // Update hiddenColumns to exclude currently displayed ones
    this.hiddenColumns = this.summarydisplayedColumns.filter(col => !this.displayedColumns.includes(col));
  }else if(type === 'detail'){
    const columnSequence = ['customer_name',
      'small_c', 'csp_segment', 'bhp_type',
      'tts_m1', 'tts_m2', 'tts_m3', 'tts_qtr',
      'm1_budget', 'm2_budget', 'm3_budget', 'total_budget',
      'm1_mgp', 'm2_mgp', 'm3_mgp', 'total_qgp',
    ];
   
    const columnMapping: { [key: string]: string[] } = {
      'tts_qtr': ['tts_m1', 'tts_m2', 'tts_m3'],
      'total_budget': ['m1_budget', 'm2_budget', 'm3_budget'],
      'total_qgp': ['m1_mgp', 'm2_mgp', 'm3_mgp'],
    };
  
    const dynamicColumns = columnMapping[column] || [];
  
    // Toggle the expanded state for the column
    this.detailexpandedColumns[column] = !this.detailexpandedColumns[column];
  
    if (this.detailexpandedColumns[column]) {
      // Expand: Add the dynamic columns
      this.detailedTableColumns = [...this.detailedTableColumns, ...dynamicColumns];
    } else {
      // Collapse: Remove the dynamic columns
      this.detailedTableColumns = this.detailedTableColumns.filter(col => !dynamicColumns.includes(col));
    }
  
    // Ensure the sequence is maintained
    this.detailedTableColumns = columnSequence.filter(col => this.detailedTableColumns.includes(col));
    if (this.userRoleId =='2'){
      this.detailedTableColumns.push('master_pod');
      const index = this.detailedTableColumns.indexOf("master_pod");
      if (index > -1) {
        this.detailedTableColumns.splice(index, 1);
        this.detailedTableColumns.splice(2, 0, "master_pod");
      }
    }
    // Update hiddenColumns to exclude currently displayed ones
    this.hiddenColumns = this.detaileddisplayedColumns.filter(col => !this.detailedTableColumns.includes(col));
  }
}

  getFormatValue(value,column) {
    if (column!='master_pod'&&column!='bhp_type'&&column!='csp_segment'&&column!='request_id'&&column!='small_c' &&column!='customer_name'){
      if (column=='tts_m1'||column=='tts_m2'||column=='tts_m3'||column=='tts_qtr'){
        if(value)
          return parseFloat(value.replace('%','')).toFixed(2)+"%";
        else
          value;
      }
      if (value)
        return parseFloat(value.replace('%','')).toFixed(2);
      else
        value;
    }
    return value;
  }

  gettextAlign(column){
    if (column!='csp_segment' && column!='small_c'&& column!='bhp_type'){
      //if (this.expandedColumns[column]) {
        return {       
          // 'text-align': 'center'
        };
      //} 
      
    } 
    else {
      return {
        // 'text-align': '-webkit-center',
      }
    }   
  }

  getTextAlignDetails(column){
    if (column!='csp_segment' && column!='small_c'&& column!='bhp_type'&& column!='customer_name'){
        return {       
          'margin-left': '30px'
        };
    }  else{
      return {
        // 'text-align': '-webkit-center',
      }
    }  
  }
  getSpcaeSummary(colu){
    if (colu!='rev_tts_qtr'&& colu!='total_budget'&&colu!= 'total_qgp'&&colu!= 'tts_qtr'){
      return {
        'justify-content': 'space-between'
      }
    }else{
      return {
        'justify-content': 'space-around'
      }
    }
  }


}