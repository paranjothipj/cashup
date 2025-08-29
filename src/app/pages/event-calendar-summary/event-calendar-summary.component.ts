import { Component, ElementRef, TemplateRef, ViewChild , CUSTOM_ELEMENTS_SCHEMA, HostListener, OnInit, AfterViewInit, OnDestroy, ChangeDetectorRef  } from '@angular/core';
import { FormControl, FormsModule , ReactiveFormsModule } from '@angular/forms';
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
import {MatSelectModule} from '@angular/material/select';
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
import { Subscription } from 'rxjs';
import { NgClass, NgFor, NgIf } from '@angular/common';




@Component({
  selector: 'app-event-calendar-summary',
  templateUrl: './event-calendar-summary.component.html',
  styleUrls: ['./event-calendar-summary.component.css'],
  standalone: true,
  imports: [FormsModule ,NgClass,NgIf,NgFor, ReactiveFormsModule, MatRadioModule ,MatSelectModule  , MatButtonModule, MatTableModule, MatTabsModule, MatFormFieldModule,MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, MatProgressSpinnerModule],
  
})
export class EventCalendarSummaryComponent implements OnInit, AfterViewInit , OnDestroy {
  showUpload_Button : any ;
  displayedColumns: string[] = ['sub_category','customer_name','marquee','monthly','regular', 'marqueeplus', 'noevent','month', 'quarter', 'edit' ];
  displayedColumnsB: string[] = ['event_date', 'month', 'quarter', 'account', 'smallc','cspSegment' , 'salesCategory','event_type'];
  breadCrumbItems: Array<{}>;
  isLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  detailsDataSource: MatTableDataSource<any>;
  smallCSelction = new FormControl('');
  Apidata: any = [];
  AccountDetailsData : any = [];
  detailsDataSourceLength: number = 0;
  summaryDataSourceLength: number = 0;
  receivedData: any;
  flag : boolean = true;
  columnWidths: { [key: string]: number } = {};
  currentScrollTop = 0;
  getAvailability: boolean = true;
  EditEvent: boolean = true;
  listOfMonths: string[] = [];
  currentlyOpenDropdown: string | null = null;
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('sort1') sortSummary!: MatSort;
  @ViewChild('detailsPaginator') detailsPaginator: MatPaginator;
  @ViewChild('sort2') detailsSort!: MatSort;
  public isCollapsed = true;
  subscription: Subscription;
  Nsmallc: string[] = [];
  cspsegment: string[] = ['Tea', 'B&W', 'CSP BU Segment3'];
  accountList: string[] = ['Tea', 'B&W', 'CSP BU Segment3','Tea', 'B&W', 'CSP BU Segment3','Tea', 'B&W', 'CSP BU Segment3','Tea', 'B&W', 'CSP BU Segment3'];
  selectedAccountNew: string ="Account";
  selectedSmallCNew: string ="SmallC";
  modalRef: BsModalRef;
  selectedTab: string = 'Summary';
  base64String: any;
  budgetSignOff :boolean = false;
  errorMessage: any;
  searchBoxTxt : string
  showHiddenColumn = false;
  userRollId: string;
  isAddEvent: boolean = false;
  isAddEventButton: boolean = false;
  CanApprove: any;
  CanCreate: any;
  displayMessage: string = '';
  detailsDisplayedColumns = ['Date','Month','Quarter','Account','Small C','CSP BU Sagment','Sales Category','Event Type'];
  detailsColumns = ['event_date','month','quarter','account','smallc','csp_bu_segment','sales_category','event_type'];
  isUploadEnabled: boolean = false;
  columnHeaders = {
    event_date: 'Event Date',
    month: 'Month',
    quarter: 'Quarter',
    account: 'Account',
    smallc: 'Small C',
    csp_bu_segment: 'CSP BU Sagment',
    sales_category:'Sales Category' ,
    event_type: 'Event Type',
   
  };
  filterByAccount: boolean = false;
  filterBySmallC: boolean = false; 
  selectedMonthData: any; 
  constructor(private modalService: BsModalService, 
    private api_service : ApiService,
    public tbdata: CommondataService ,  
    private sharedService: ShareMethodService,
    private router: Router,
    private file_download : FileDownloadService,
    private CommonData : CommondataService,
    private cdRef: ChangeDetectorRef
  ) {    
    
       
  }
  removeFilter(){
    this.selectedAccountNew = 'Account';
    this.selectedSmallCNew = 'SmallC';
    this.filterByAccount = false;
    this.filterBySmallC = false;
    if (this.selectedTab =='Summary'){
      this.dataSource.filter = JSON.stringify({});
    }
    else{
      this.detailsDataSource.filter = JSON.stringify({});
    }
    this.flag = true
    this.ApiMethod(this.selectedMonthData);
  }

  applyFilter2(fromfilter,selValue){
    let accountname = this.selectedAccountNew;
    let smallC = this.selectedSmallCNew;   
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }
    if (fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    this.dataSource.filter = JSON.stringify({ accountname,smallC});
    this.cdRef.detectChanges();
  }

  applyFilterDetails(fromfilter,selValue){
    let accountname = this.selectedAccountNew;
    let smallC = this.selectedSmallCNew;   
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }
    if (fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    this.detailsDataSource.filter = JSON.stringify({ accountname,smallC});
    this.cdRef.detectChanges();
  }
  
  customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, smallC} = filterCriteria;
       if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;           
          const matchesSmallC = smallC ? data.sub_category.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces  && matchesSmallC;
        }
      else if(this.filterByAccount){
          const AccountNameMathces = accountname ? data.customer_name.toLowerCase()===accountname.toLowerCase() : true;
          return AccountNameMathces;
        }  
        else if (this.filterBySmallC){
          const matchesSmallC = smallC ? data.sub_category.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        } 
    };
    return filterFunction;
  }

  customFilterPredicateDetails(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, smallC} = filterCriteria;
       if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;           
          const matchesSmallC = smallC ? data.smallc.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces  && matchesSmallC;
        }
      else if(this.filterByAccount){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          return AccountNameMathces;
        }  
        else if (this.filterBySmallC){
          const matchesSmallC = smallC ? data.smallc.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        } 
    };
    return filterFunction;
  }
  ngOnInit() {
    this.CanApprove = this.api_service.getUserPemission('104','canapprove');
    this.CanCreate = this.api_service.getUserPemission('104','cancreate');
    this.userRollId = localStorage.getItem('roleid');
    this.ViewAPI();
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data){
        this.isUploadEnabled = data.enableUpload;
        this.selectedMonthData = data;
        this.onTriggerMethod(data);    
        this.flag = true; 
      }      
    });
   // this.applyFilterForDetails();
    this.CommonData.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    })
    
    

  }
  onTabChange(event: MatTabChangeEvent) {
    this.selectedTab = event.tab.textLabel;
    this.selectedAccountNew = 'Account';
    this.selectedSmallCNew= 'SmallC';
    this.filterByAccount = false;
    this.filterBySmallC = false;
    if (this.selectedTab =='Detailed'){
      this.detailsDataSource = new MatTableDataSource(this.AccountDetailsData);
      this.detailsPaginator.length =this.AccountDetailsData.length;
      this.detailsDataSource.paginator = this.detailsPaginator;
      this.detailsDataSource.filterPredicate = this.customFilterPredicateDetails();
      this.detailsDataSource.sort = this.detailsSort;
    }
   else {
      this.dataSource = this.dataSource = new MatTableDataSource(this.Apidata);
      this.paginator.length = this.Apidata.length;
      this.dataSource.paginator = this.paginator;
      this.detailsDataSource.filterPredicate = this.customFilterPredicate();
      this.dataSource.sort = this.sortSummary;
    }
  }

  close() {
    this.modalRef.hide();
  } 

  // @HostListener('document:click', ['$event'])
  // onClick(event: Event) {
  //   const target = event.target as HTMLElement;
  //   const insideDropdown = target.closest('.custom-dropdown, .custom-dropdown-a');
  //   if (!insideDropdown) {
  //     this.CSPdropdownOpen = false;
  //     this.SmallCdropdownOpen = false;
  //     this.AccountdropdownOpen = false;
  //     this.SSmallCdropdownOpen = false;
  //   }    
  // }
  
  ngAfterViewInit(): void {   
    if (this.dataSource){
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sortSummary;
    }
   
    console.log('111111111111111111',this.detailsDataSource);
    if (this.detailsDataSource){
      this.detailsDataSource.paginator = this.detailsPaginator;
      this.detailsDataSource.sort = this.detailsSort;
    }
    this.cdRef.detectChanges();
      // this.dataSourceWithPageSize.paginator = this.paginatorPageSize;
  }
 
  ApiMethod(data){
    this.isLoading = true;
    if( this.flag == true && (data.pagetitle == "Event Calendar" || data.pagetitle == '' ||data.pagetitle == "EVENTSUMMARY" )){
      this.flag = false
      this.displayMessage = '';
      data.request_from = 'R';
      this.api_service.method_event_summary(data).subscribe(
        (response: any) => {
          // this.tableData = response; 
          this.showUpload_Button = data.enableUpload; 
          console.log('eeeeeeeeeee',data);
          if (response['messageCode'] === '200' && response['data'].event_details == null && response['data'].event_header == null) {
            // Display the message in the UI
            this.displayMessage = 'Event calendar has not been signed off for this quarter. Kindly add.';
            this.isLoading = false;
            return;
          }
          this.displayMessage = '';
          this.Apidata = (response.data.event_header);
          this.AccountDetailsData = response.data.event_details;
          this.detailsDataSourceLength = this.AccountDetailsData.length;
          if (this.detailsPaginator)
            this.detailsPaginator.length = this.detailsDataSourceLength;
          this.summaryDataSourceLength = this.Apidata.length;
          this.filterDropdownOptions();   
          this.dataSource = new MatTableDataSource(this.Apidata);
          if (this.paginator)
            this.paginator.length = this.summaryDataSourceLength;  
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sortSummary;
          this.dataSource.filterPredicate = this.customFilterPredicate();
          this.detailsDataSource = new MatTableDataSource(response.data.event_details);
          this.detailsDataSource.paginator = this.detailsPaginator;
          this.detailsDataSource.filterPredicate = this.customFilterPredicateDetails();
          this.detailsDataSource.sort = this.detailsSort;
         // this.detailsDataSource.filter = JSON.stringify({});
          this.isLoading = false;
        },
        (error) => {
          // Handle login error
          console.error('Login failed:', error);
          this.isLoading = false;
        }
      );
    }else {
      this.displayMessage = 'Event calendar has not been signed off for this quarter. Kindly add.';
      this.isLoading = false;
      this.flag = false;
    } 
  }
 

  filterDropdownOptions(){
    if(this.Apidata){      
      if(this.Apidata.length > 0 || this.AccountDetailsData.length > 0){
        this.accountList = this.Apidata.map(item => item.customer_name)
        .filter((value, index, self) => self.indexOf(value) === index);
        this.Nsmallc = this.Apidata.map(item => item.sub_category)
        .filter((value, index, self) => self.indexOf(value) === index);
      }
    }
  }
  ngOnDestroy(): void {
    //this.sharedService.triggerMethod$.unsubscribe();
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  exportToCsv() {
    if (this.detailsDataSource) {
      const csvData = this.convertToCSV(this.detailsDataSource.filteredData);    
      this.downloadCSV(csvData, 'Event_Calendar_Details_Report.csv');
    } else {
      console.error("Data source is empty or undefined.");
    }
  }
  
  
  convertToCSV(data: any[]): string {
    const header = this.detailsColumns.map(col => this.columnHeaders[col]).join(',');
    const rows = data.map(row => {
      return this.detailsColumns.map(col => row[col]).join(',');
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
    if(data && (data.pagetitle == 'eventsummary' || data.pagetitle == 'Event Calendar' || data.pagetitle == 'EVENTSUMMARY'))
      {
        this.ViewAPI();
        this.ApiMethod(data);
    }    
  }

  editData(row){
    this.ViewAPI();  
    if(this.isUploadEnabled&&this.CanCreate)
   // if(this.listOfMonths.includes(row.month))
      {
        this.EditEvent = false;
      }
    else{
      this.file_download.openSnackBar_2("Timeline is not Active",2);
      return;
    } 
    this.tbdata.setJsonData('event_edit', row);
    if (this.isUploadEnabled)
      localStorage.setItem('event_cal_enable_modify','yes');
    this.router.navigate(['/eventcalendar']);    
  }

applyFilterForsummary() {
  let filteredData = this.Apidata; 
  this.summaryDataSourceLength = filteredData.length;
  this.dataSource = new MatTableDataSource();
  this.dataSource.data = filteredData;    
  this.paginator.length = this.summaryDataSourceLength;  
  this.dataSource.paginator = this.paginator;
}

  applyFilterForDetails() {
    let filteredData = this.AccountDetailsData; 
    this.detailsDataSourceLength = filteredData.length;
    this.detailsDataSource = new MatTableDataSource();
    this.detailsDataSource.data = this.AccountDetailsData; 
    if(this.detailsPaginator)   
      this.detailsPaginator.length = this.detailsDataSourceLength;
    this.detailsDataSource.paginator = this.detailsPaginator;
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

eventCalendarPage()
{
  this.sharedService.setvalue_ev_cal(this.selectedTab);
  // localStorage.setItem("selectedTab", this.selectedTab);
  this.tbdata.delJsonData('event_edit');  
  this.router.navigate(['/eventcalendar']);
}

ViewAPI()
  {
    this.api_service.callDynamicMethodView('event calendar').subscribe(
      (response: any) => {
        // this.quarters = Object.keys(response).filter(key => key == 'enable');   
        if(response.upload_option == 'enable'){
          if(this.CanCreate.toString() == '1')
            {
              let quarter = Object.keys(response.enable).join(', ');
              let avalues = Object.values(response.enable).flat();
              let bvalues = Object.values(response.enable);                                                  
              this.isAddEvent = false;
              this.listOfMonths = getQuarterData(quarter);
              this.getAvailableAccountsSmallc(avalues[0],quarter);              
            }
          
        }else if(response.upload_option == 'disable'){
          this.isAddEvent = true;
        }
        
      },
      (error) => {
        // Handle login error
        console.error('Login failed:', error);
        
      }
    );
  }

  getAvailableAccountsSmallc(data,quarter)
  {
    this.api_service.method_event_get_account_smallc(data,quarter).subscribe(
      (response: { data: string[] }) => {
        (response.data as string[]).map(item => {
          const parsedItem = JSON.parse(item) as { customer_name?: string, sub_category_desc?: string, error?: string };      
        
          if (parsedItem.error) {
            this.isAddEvent = true;
            return null;  // Return null for items with an error
          }
        
      },
      (error) => {
        // Handle login error
       
        console.error('Login failed:', error);        
      }
    );
  }
    );

}

}

function getQuarterData(key: string): string[] {
  const listQuarters: any = [{'MQ': ['January','February','March']},{'JQ': ['April','May','June']},{'SQ': ['July','August','September']},{'DQ': ['October','November','December']}]
  const quarterKey = key.split('-')[1]; // Strip the year part and get the quarter key
  for (const quarter of listQuarters) {
    if (quarter[quarterKey]) {
      return quarter[quarterKey];
    }
  }
  return [];
}