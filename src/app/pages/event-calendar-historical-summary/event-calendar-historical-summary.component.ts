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
  selector: 'app-event-calendar-historical-summary',
  templateUrl: './event-calendar-historical-summary.component.html',
  styleUrls: ['./event-calendar-historical-summary.component.css'],
  standalone: true,
  imports: [FormsModule ,NgClass,NgIf,NgFor, ReactiveFormsModule, MatRadioModule ,MatSelectModule  , MatButtonModule, MatTableModule, MatTabsModule, MatFormFieldModule,MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, MatProgressSpinnerModule],
  
})
export class EventCalendarHistoricalSummaryComponent implements OnInit, AfterViewInit , OnDestroy {
  showUpload_Button : any ;
  displayedColumns: string[] = ['sub_category','customer_name','marquee','monthly','regular', 'marqueeplus','noevent' , 'month', 'quarter', 'edit' ];
  displayedColumnsB: string[] = ['event_date', 'month', 'quarter', 'account', 'smallc','cspSegment' , 'salesCategory','event_type'];
  displayedColumnsCalRevision: string[] = ['month_year','account', 'small_c', 'csp_bu_segment', 'event_type', 'old_duration','new_duration' , 'old_dates','new_dates','communication_status'];
  breadCrumbItems: Array<{}>;
  isLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  calendarRevisionDataSource: MatTableDataSource<any>;
  detailsDataSource: MatTableDataSource<any>;
  smallCSelction = new FormControl('');
  Apidata: any = [];
  AccountDetailsData : any = [];
  calendarRevisionData : any = [];
  detailsDataSourceLength: number = 0;
  summaryDataSourceLength: number = 0;
  flag : boolean = true;
  columnWidths: { [key: string]: number } = {};
  currentScrollTop = 0;
  getAvailability: boolean = true;
  EditEvent: boolean = true;
  listOfMonths: string[] = [];
  // displayedColumns: string[];   
  @ViewChild('paginator') paginator: MatPaginator;
  @ViewChild('revisionPaginator') revisionPaginator: MatPaginator;
  @ViewChild('summarySort') sort: MatSort;
  @ViewChild('detailsPaginator') detailsPaginator: MatPaginator;
  @ViewChild('detailsSort') detailsSort: MatSort;
  @ViewChild('calRevSort') calRevSort: MatSort;
  public isCollapsed = true;
  subscription: Subscription;
  Nsmallc: string[] = [];
  cspsegment: string[] = ['Tea', 'B&W', 'CSP BU Segment3'];
  accountList: string[] = [];
  selectedTabIndex: number = 0;
  selectedSmallC: string[] = [];
  selectedAccount : string[] = [];
  selectedCsp: string[] = []; // Default to 'Flipkart'
  modalRef: BsModalRef;
  selectedTab: string = 'Summary';
  errorMessage: any;
  searchBoxTxt : string
  showHiddenColumn = false;
  userRollId: string;
  isAddEvent: boolean = false;
  isAddEventButton: boolean = false;
  CanApprove: any;
  CanCreate: any;
  displayMessage: string = '';
  displayMessage_historical: string = '';
  detailsDisplayedColumns = ['Date','Month','Quarter','Account','Small C','CSP BU Sagment','Sales Category','Event Type'];
  detailsColumns = ['event_date','month','quarter','account','smallc','csp_bu_segment','sales_category','event_type'];
  isUploadEnabled: boolean = false;
  columnHeaders = {
    event_date: 'Date',
    month: 'Month',
    quarter: 'Quarter',
    account: 'Account',
    smallc: 'Small C',
    csp_bu_segment: 'CSP BU Sagment',
    sales_category:'Sales Category' ,
    event_type: 'Event Type',
   
  };
  ColendarRevisioncolumnHeaders = {
    month_year: 'Month-Year',
    account: 'Account',
    csp_bu_segment: 'CSP BU Segment',
    event_type: 'Event name',
    small_c: 'Small C',
    old_duration: 'Old Duration',
    new_duration:'New Duration' ,
    old_dates: 'Old Dates',
    new_dates: 'New Dates',
    communication_status: ' Communication Status'
   
  };
  selectedMonthData: any;
  filterByAccount: boolean = false;
  filterBySmallC: boolean = false;   
  selectedAccountNew: string ="Account";
  selectedSmallCNew: string ="SmallC";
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
 
  ngOnInit() {
    this.CanApprove = this.api_service.getUserPemission('125','canapprove');
    this.CanCreate = this.api_service.getUserPemission('125','cancreate');
    this.userRollId = localStorage.getItem('roleid');
    this.ViewAPI();
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data){
        this.selectedMonthData = data;
        this.isUploadEnabled = data.enableUpload;
        this.onTriggerMethod(data);    
        this.flag = true; 
      }      
    });
   // this.applyFilterForDetails();
    this.CommonData.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    })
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

  applyFilterCalRev(fromfilter,selValue){
    let accountname = this.selectedAccountNew;
    let smallC = this.selectedSmallCNew;   
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }
    if (fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    this.calendarRevisionDataSource.filter = JSON.stringify({ accountname,smallC});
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
  customFilterPredicateCalRev(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, smallC} = filterCriteria;
       if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;           
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces  && matchesSmallC;
        }
      else if(this.filterByAccount){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          return AccountNameMathces;
        }  
        else if (this.filterBySmallC){
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        } 
    };
    return filterFunction;
  }
  onTabChange(event: MatTabChangeEvent) {
    this.selectedTab = event.tab.textLabel;
    this.selectedTabIndex = event.index;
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
    else if(this.selectedTab =='Calendar Revision'){
      this.calendarRevisionDataSource =new MatTableDataSource(this.calendarRevisionData);
      this.revisionPaginator.length = this.calendarRevisionData?this.calendarRevisionData.length:0;
      this.calendarRevisionDataSource.paginator = this.revisionPaginator;
      this.calendarRevisionDataSource.filterPredicate = this.customFilterPredicateCalRev();
      if (this.calendarRevisionDataSource){
        this.calendarRevisionDataSource.sort = this.calRevSort;
      }
    } else {
      this.dataSource = this.dataSource = new MatTableDataSource(this.Apidata);
      this.paginator.length = this.Apidata.length;
      this.dataSource.paginator = this.paginator;
      this.dataSource.filterPredicate = this.customFilterPredicate();
      this.detailsDataSource.sort = this.sort;
    }
  }

  close() {
    this.modalRef.hide();
  } 

  // @HostListener('document:click', ['$event'])
  // onClick(event: Event) {
  //   const target = event.target as HTMLElement;
  //   const insideDropdown = target.closest('.custom-dropdown, .custom-dropdown-a');
  //   // const insideDropdowna = target.closest('.custom-dropdown-a');
  //   if (!insideDropdown) {
  //     this.CSPdropdownOpen = false;
  //     this.SmallCdropdownOpen = false;
  //     this.AccountdropdownOpen = false;
  //     this.SSmallCdropdownOpen = false;
  //   }    
  // }
  
  ngAfterViewInit(): void {   
    if (this.dataSource)
      this.dataSource.paginator = this.paginator;
    if (this.detailsDataSource){
      this.detailsDataSource.paginator = this.detailsPaginator;
      this.detailsDataSource.sort = this.detailsSort;
      this.detailsDataSource.filterPredicate = this.customFilterPredicateDetails();
      // this.detailsDataSource.sortingDataAccessor = (data, header) => {
      //   if (header =='date') {
      //     return data.event_date.getTime();  // return timestamp for comparison
      //   } else {
      //     return data[header];
      //   }
      // };
    }
    if (this.calendarRevisionDataSource){
      this.calendarRevisionDataSource.paginator = this.revisionPaginator;
      this.calendarRevisionDataSource.sort = this.calRevSort;
    }
      // this.dataSourceWithPageSize.paginator = this.paginatorPageSize;
  }
 
  ApiMethod(data){
    this.isLoading = true;
    if( this.flag == true && (data.pagetitle == "EVENTHISTORYSUMMARY"  ||data.pagetitle == "Event Calendar-Historical" )){
      this.flag = false
      this.displayMessage = '';
      data.request_from = 'H';
      this.api_service.method_event_summary(data).subscribe(
        (response: any) => {
          this.showUpload_Button = data.enableUpload;         
          if (response['messageCode'] === '200' && response['data'].event_details == null && response['data'].summary == null) {
            // Display the message in the UI
            this.displayMessage = 'Event calendar has not been signed off for this quarter. Kindly add.';
            this.isLoading = false;
            return;
          }
          this.displayMessage = '';
          this.Apidata = (response.data.summary);
          this.AccountDetailsData = response.data.detailed;       
          this.detailsDataSourceLength = this.AccountDetailsData.length;
          if (this.detailsPaginator)
            this.detailsPaginator.length = this.detailsDataSourceLength;
          this.summaryDataSourceLength = this.Apidata.length;
          this.filterDropdownOptions();   
          this.dataSource = new MatTableDataSource(this.Apidata);
          if (this.paginator)
            this.paginator.length = this.summaryDataSourceLength?this.summaryDataSourceLength: 0;  
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;   
          this.dataSource.filterPredicate = this.customFilterPredicate();     
          this.calendarRevisionData = response.data.historical;
          if (response.data.historical){
            this.calendarRevisionDataSource = new MatTableDataSource(response.data.historical);
            this.calendarRevisionDataSource.paginator= this.revisionPaginator;
            this.calendarRevisionDataSource.filterPredicate = this.customFilterPredicateCalRev();
            this.displayMessage_historical = '';
          }else{
            this.calendarRevisionDataSource = new MatTableDataSource();
            this.calendarRevisionDataSource.paginator= this.revisionPaginator;
            this.displayMessage_historical ="no data"
          }
          // response.data.detailed.forEach(item => {
          //   if (item.event_date) {
          //     item.event_date =  this.convertToDate(item.event_date);  // Ensure dates are Date objects
          //   }
          // });
          this.detailsDataSource = new MatTableDataSource(response.data.detailed);
          this.detailsDataSource.sort = this.detailsSort; 
          this.detailsDataSource.filterPredicate =this.customFilterPredicateDetails();
          this.detailsDataSource.paginator = this.detailsPaginator;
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

  convertToDate(dateString: string): Date {
    const [day, month, year] = dateString.split('-');
    return new Date(`${year}-${month}-${day}`);  // Reformat to 'YYYY-MM-DD'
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

  calRevexportToCsv() {
    if (this.calendarRevisionDataSource) {
      const csvData = this.convertToCSVCalRev(this.calendarRevisionDataSource.filteredData,this.ColendarRevisioncolumnHeaders);
    
      this.downloadCSV(csvData, 'Event_Calendar_Details_Report.csv');
    } else {
      console.error("Data source is empty or undefined.");
    }
  }

  convertToCSVCalRev(data: any[], headers: any) {
    const headerKeys = Object.keys(headers);
    const headerRow = headerKeys.map(key => headers[key]).join(',');  
    const rows = data.map(item => {
      return headerKeys.map(key => {
        if (key === 'old_dates' || key === 'new_dates') {
          return item[key] ? `"${item[key]}"` : ''; 
        }
        return item[key] ? item[key] : ''; 
      }).join(',');
    });
    return [headerRow, ...rows].join('\n');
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
    if(data && (data.pagetitle == 'EVENTHISTORYSUMMARY' || data.pagetitle == 'Event Calendar-Historical'))
      {
        this.ViewAPI();
        this.ApiMethod(data);
    }    
  }

  editData(row){
    this.ViewAPI();
    if (!this.CanCreate) {
      this.file_download.openSnackBar_2('Timelines not active', 2);
      return; 
    }
    // if ((monthNames[d.getMonth()]==this.selectedMonthData.month)&&this.CanCreate){
      this.tbdata.setJsonData('event_edit', row);
      this.router.navigate(['/eventcalendarhistory']);   
    // }else {
    //   this.file_download.openSnackBar_2("Timeline is not Active",2);
    //   return;
    // }
  
  }
  applyFilterForDetails() {   
    this.detailsDataSourceLength = this.AccountDetailsData.length;
    this.detailsDataSource = new MatTableDataSource();
    this.detailsDataSource.data = this.AccountDetailsData; 
    this.detailsDataSource.sort = this.detailsSort;
    if(this.detailsPaginator)   
      this.detailsPaginator.length = this.detailsDataSourceLength;
    this.detailsDataSource.paginator = this.detailsPaginator;
  }

  applyFilterForCalendarRevision() {
    this.calendarRevisionDataSource = new MatTableDataSource();
    this.calendarRevisionDataSource.data = this.calendarRevisionData; 
    if(this.revisionPaginator)   
    this.calendarRevisionDataSource.paginator = this.revisionPaginator;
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

removeFilter(){
  this.selectedAccountNew = 'Account';
  this.selectedSmallCNew = 'SmallC';
  this.filterByAccount = false;
  this.filterBySmallC = false;
  if (this.selectedTab =='Summary'){
    this.dataSource.filter = JSON.stringify({});
  }
  else if (this.selectedTab =='Detialed'){
    this.detailsDataSource.filter = JSON.stringify({});
  } else{
    this.calendarRevisionDataSource.filter = JSON.stringify({});
  }
  this.flag = true;
  this.ApiMethod(this.selectedMonthData);
}


ViewAPI() {
    this.api_service.callDynamicMethodView('eventhistorysummary').subscribe(
      (response: any) => {
        // this.quarters = Object.keys(response).filter(key => key == 'enable');   
        if (response.upload_option == 'enable'){
          if(this.CanCreate.toString() == '1') {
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

  getAvailableAccountsSmallc(data,quarter) {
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
      });
    });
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