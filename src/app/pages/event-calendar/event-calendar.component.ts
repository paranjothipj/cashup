import { Component, OnInit, computed, forwardRef, inject, signal, ChangeDetectorRef, TemplateRef, ViewChild, HostListener, CUSTOM_ELEMENTS_SCHEMA, OnDestroy } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { ApiService } from 'src/app/services/api.service';
import { MatAutocompleteModule,  } from '@angular/material/autocomplete';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';

import { MatCardModule } from '@angular/material/card';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { DateUtilityPipe } from 'src/app/services/date-utility.pipe';
import { Router, RouterModule } from '@angular/router';

import { MatSnackBar } from '@angular/material/snack-bar';
import { CustomtoastComponent } from 'src/app/services/customtoast/customtoast.component';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { CommonModule } from '@angular/common';
import { el } from '@fullcalendar/core/internal-common';
import { CommondataService } from 'src/app/services/commondata.service';
import { MatDialog } from '@angular/material/dialog';
import { EventCalenderPopupComponent } from './event-calender-popup/event-calender-popup/event-calender-popup.component';
interface MonthData {
  [key: string]: string; // Each month can have multiple keys with string values (representing comma-separated dates)
}
@Component({
  selector: 'app-event-calendar',
  templateUrl: './event-calendar.component.html',
  styleUrls: ['./event-calendar.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    // BrowserModule,
    DateUtilityPipe,
    // BrowserAnimationsModule,
    FormsModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatRadioModule,
    MatChipsModule,
    MatDatepickerModule,

    MatAutocompleteModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    RouterModule,
    // MatCalendarModule,


  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ],

})

export class EventCalendarComponent implements OnInit ,OnDestroy{

  modalRef: BsModalRef;
  @ViewChild('modifyDates') modifyDatesTemplate: TemplateRef<any>;
  @ViewChild('modifyedMonthEventSent') modifyedMonthEventSentTemplate: TemplateRef<any>;
  @ViewChild('requestSentForApproval') requestSentForApprovalTemplate: TemplateRef<any>;
  @ViewChild('changeAccountBox') changeAccountBoxTemplate: TemplateRef<any>;

  // selectedAccount: string = ''; // Initialize with empty string
  selectedChip: string = '';
  category: string = '';

  startDated: number = 0;
  endDated: number = 0;
  disablebtnCount: number = 0;
  // selectedQuarter: any = '';
  // selectedMonth: any = '';
  // QuarterMonth: any;
  // pageTitle: string = '';

  // selectedAccounts: string[] = [];
  selectedCategories: string[] = [];

  selectedDate: Date;
  selectedYear: number;
  selectedQuarter: string;
  years: number[] = [2022, 2023, 2024, 2025];

  getAccount: string;
  // accounts: string[] = ['Flipkart', 'Amazon', 'Ebay']; // Sample accounts
  categories: string[] = ['PBBU', 'Hair care', 'Skin Care', 'B&W'];
  quarters: any[] = []; // Sample quarters
  months: string[] = []; // Sample months

  listQuarters: any = [{ 'MQ': ['January', 'February', 'March'] }, { 'JQ': ['April', 'May', 'June'] }, { 'SQ': ['July', 'August', 'September'] }, { 'DQ': ['October', 'November', 'December'] }]

  monthModified = [];
  // selectedAccountOption: string = '';
  errorMessage: string;

  modifyDates = [
    { name: 'Modify Dates' },
    { name: 'Event Extention' },
  ];

  modes: string[] = ['Marquee', 'Monthly', 'Regular','NoEvent', 'MarqueePlus'];
  displayModes: { [key: string]: string } = {
    Marquee: 'Marquee',
    Monthly: 'Monthly',
    Regular: 'Regular',
    NoEvent: 'NoEvent',
    MarqueePlus: 'Marquee+'
  };
  selectedMode: string = 'Marquee';  
  selectedDates: { [key: string]: { [key: string]: Set<string> } } = {
    Marquee: {},
    Monthly: {},
    Regular: {},
    NoEvent: {},
    MarqueePlus: {}
  };
 // clickeIndexForDateSelection: number;
  currentMonth: number = new Date().getMonth();
  currentYear: number = new Date().getFullYear();
  initialMonth: number = this.currentMonth;
  dates: (Date | null)[] = [];
  weekDays: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  allMonthName: string[] = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  monthNames: string[] = [];
  showCalendar: boolean = false;
  isModified: boolean = false;
  isLoading: boolean = false;
  allDatesSelectedMonths = [];
  accounts: string[] = [];
  smallCOptions: string[] = [];
  selectedAccount: string;
  selectedSmallC: string[] = [];
  totalSelectedDays: number;
  selectedDateByMonth: any = {};
  selectedTab: string;
  valuefromAPI: any;
  buMapping: any;
  editEventAPIData: any;
  isEdit: boolean = false;
  editedMonth: any;
  dateLengthNotMet: boolean = false;
  selectedMonth = [];
  CanApprove: any;
  CanCreate: any;
  popupMonth: any;
  AccountSmallCList: any;
  modifyDatesButton: boolean = true;
  currentMode: any;
  currentModeIndex = -1;
  calendarIsValid: boolean = false;
  disableAccountSmallc: boolean = false;
  readonly dialog = inject(MatDialog);
  dataReq: any = {}
  currentlyOpenDropdown: string | null = null;  
  previousMonthName: string = null;
  isShowConfirmPopup: boolean = false;
  totalNoofDays: number = 0;
  constructor(private _snackBar: MatSnackBar, private file_download: FileDownloadService,
    private router: Router, private modalService: BsModalService,
    private sharedService: ShareMethodService,
    public api_service: ApiService, private cdr: ChangeDetectorRef,
    public CommonData: CommondataService) {
    //this.patchData();
  }

  ngOnDestroy(): void {
    localStorage.removeItem('event_cal_enable_modify');
  }

  goBack() {
    //if (Object.keys(this.selectedDateByMonth).length > 0) {
    if (this.isShowConfirmPopup) {
      const dialogRef = this.dialog.open(EventCalenderPopupComponent, {
        data: {},
        width: '500px',
        height: '230px'
      });
      dialogRef.afterClosed().subscribe(result => {
        if (result.event == 'Proceed') {
          this.router.navigate(['/eventsummary']);
        }
        let element: HTMLElement = document.getElementById('sign-off-div') as HTMLElement;
        element.click();
      });
    } else {
      this.router.navigate(['/eventsummary']);
    }


    //this.router.navigate(['/eventsummary']);
  }

  ngOnInit(): void {
    this.sharedService.triggerMethod$.subscribe(data => {
      if (data) {
        this.modifyDatesButton = data.enableUpload;  
        if (localStorage.getItem('event_cal_enable_modify')&&localStorage.getItem('event_cal_enable_modify')!=undefined &&localStorage.getItem('event_cal_enable_modify')!=null){
          this.modifyDatesButton = true;
        }  
      }
    });

    if (this.CommonData.getJsonData('event_edit')) {
      this.isEdit = true;
      this.EventEditAPI();
    }
    else {
      this.ViewAPI();
    }

    this.selectedTab = this.sharedService.getvalue_ev_cal();
    this.generateCalendar(new Date().getMonth(), new Date().getFullYear())
    // this.selectedTab = localStorage.getItem("selectedTab");
    this.selectedDate = new Date();
    this.selectedYear = this.selectedDate.getFullYear();
    this.buMapping = JSON.parse(localStorage.getItem("bumapping"));
    // this.mapAccount(this.buMapping);
    this.CanApprove = this.api_service.getUserPemission('104', 'canapprove');
    this.CanCreate = this.api_service.getUserPemission('104', 'cancreate');   
  }

  ViewAPI() {
    this.isLoading = true;
    this.api_service.callDynamicMethodView('event calendar').subscribe(
      (response: any) => {      
        // this.quarters = Object.keys(response).filter(key => key == 'enable');   
        let quarter = Object.keys(response.enable).join(', ');
        let avalues = Object.values(response.enable).flat();
        let bvalues = Object.values(response.enable);
        this.selectedQuarter = quarter;
        this.GetAccountSmallCDetails(avalues[0],this.selectedQuarter);
        if (avalues.length > 0 && avalues.join(', ') == 'ALL' && !this.isEdit) {
          this.quarters = getQuarterData(quarter);
          this.monthNames = getQuarterData(quarter);
          this.monthNames.forEach(month=>{
            this.totalNoofDays += this.getDaysInMonth(this.extractYear(this.selectedQuarter),this.allMonthName.indexOf(month)+1);
            console.log('11111111111',this.totalNoofDays);
            // if (noOfDays ==datesOfmonth.length){
          });
      
        }
        else {
          this.quarters = bvalues;
          this.monthNames = [avalues[0] as string];
        }
        this.isLoading = false;
      },
      (error) => {
        // Handle login error
        this.isLoading = false;
        console.error('Login failed:', error);

      }
    );
  }

  GetAccountSmallCDetails(data,quarter) {
    // method_event_get_account_smallc
    this.api_service.method_event_get_account_smallc(data,quarter).subscribe(
      (response: { data: string[] }) => {
        this.AccountSmallCList = response.data.map(item => JSON.parse(item) as { customer_name: string, sub_category_desc: string });
        const uniqueCustomerNames = Array.from(
          new Set(this.AccountSmallCList.map(item => item.customer_name))
        );
        this.accounts = uniqueCustomerNames as string[];
        // this.selectedAccount = response.customer_name;
      },
      (error) => {
        // Handle login error
        console.error('Login failed:', error);
      }
    );
  }


  EventEditAPI() {
    this.modifyDatesButton = false;
    this.isLoading = true;
    let tempData = this.CommonData.getJsonData('event_edit');
    if (this.isEdit) {
      this.disableAccountSmallc = true;
      this.selectedMonth = [];//newly added
    }
    let data = {
      'reqid': tempData.request_id,
      'account': tempData.customer_name,
      'smallCategory': tempData.sub_category,
      'month': tempData.month,
      'quarter': tempData.quarter,
      'request_from':'R'

    };
    this.selectedQuarter = tempData.quarter;
    // this.GetAccountSmallCDetails(tempData.month);
    this.api_service.method_edit_event(data).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (response&&response.data){
          this.toggleSelection(response.data.customer_name, 'Accounts');
          this.toggleSelection(response.data.sub_category, 'SmallC');
          this.isChecked(response.data.customer_name, 'Accounts');
          this.isChecked(response.data.sub_category, 'SmallC');
          this.initializeData(response.data.events);
          this.editedMonth = response.data.qtr_months;
          this.monthNames = [response.data.qtr_months];
          this.isModified = true;
          this.monthNames.forEach(month=>{
            this.totalNoofDays += this.getDaysInMonth(this.extractYear(this.selectedQuarter),this.allMonthName.indexOf(month)+1);
          });
      
          
        }
        // this.selectedAccount = response.customer_name;
      },
      (error) => {
        // Handle login error
        this.isLoading = false;
        console.error('Login failed:', error);
      }
    );
    // this.api_service.method_edit_event(data).subscribe((response: any) => {
    //   this.editEventAPIData = response;
    // });
  }

  mapAccount(data) {
    // this.buMapping.map(result => {
    // })
    this.accounts = this.buMapping.map(item => item.c_name);
    const subCatDescArray: string[] = this.buMapping
      .map(item => item.sub_cat_desc.split(',')) // Convert sub_cat_desc to array
      .flat(); // Flatten the array of arrays
    // Remove duplicates
    this.smallCOptions = [...new Set(subCatDescArray)];
  }

  @HostListener('document:click', ['$event'])
  onClick(event: Event) {
    const target = event.target as HTMLElement;
    const insideDropdown = target.closest('.custom-dropdown, .custom-dropdown-a');
    if (!insideDropdown) {
      this.accountsdropdownOpen = false;
      this.smallcdropdownOpen = false;
    }
  }

  filterData(data: any): void {
    // Filter data based on selected c_name
    const filteredData = this.buMapping.filter(item => item.c_name === this.selectedAccount);

    if (filteredData.length > 0) {
      const item = filteredData[0];
      //this.smallCOptions = item.sub_cat_desc.split(',');
      this.startDated = item.start_date;
      this.endDated = item.end_date;
      // this.filteredItem = {
      //   start_date: item.start_date,
      //   end_date: item.end_date,
      //   sub_cat_desc: item.sub_cat_desc.split(',') // Convert sub_cat_desc to array
      // };
    };
    this.cdr.detectChanges;
  }

  initializeData(data: any) {
    // this.monthNames = data.qtr_months.split(',');
    this.modes.forEach(mode => {
      this.selectedDates[mode] = {};
    });

    // Initialize selectedDateByMonth if not already initialized
    if (!this.selectedDateByMonth) {
      this.selectedDateByMonth = {};
    }
    if(data){
      Object.keys(data).forEach(month => {
        if (this.allMonthName.includes(month)) {
          this.modes.forEach(mode => {
            if (data[month][mode]) {
              this.selectedDates[mode][month] = new Set<string>(data[month][mode]);
            }
          });
        }
      });
  
      Object.keys(data).forEach(month => {
        if (this.allMonthName.includes(month)) {
          this.closeCalendar(month);
        }
      });

    }
    
    // Object.keys(data).forEach(month => {
    //   this.modes.forEach(mode => {
    //     this.selectedDateByMonth[month][mode] = this.getModeSelectedDates(mode)[month]?.join(',');
    //   });
    // });
    // this.modes.forEach(mode => {
    //   this.selectedDateByMonth[month][mode] = this.getModeSelectedDates(mode)[month]?.join(',');
    // });
    this.cdr.detectChanges();
  }
  resetToToday(): void {
    this.selectedDate = new Date();
    this.selectedYear = this.selectedDate.getFullYear();
  }
  close_popup() {
    this.modalRef.hide();
  }
  // modify_Dates_popup(){
  //   alert("hi...")
  //   this.modalRef.hide();
  //   this.modalRef = this.modalService.show(this.modifyDatesTemplate, {
  //     class: 'modal-dialog-centered'
  //   });  
  // }
  modifyDatesPopup(month): void {
    this.popupMonth = month;
    if (this.modalRef) {
      this.modalRef.hide();
    }
    this.modalRef = this.modalService.show(this.modifyDatesTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  // new code 

  // Method to show the 'Modified Month Event Sent' popup
  modifyedMonthEventSentPopup(): void {
    this.modalRef = this.modalService.show(this.modifyedMonthEventSentTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  // Method to show the 'Request Sent for Approval' popup
  requestSentForApprovalPopup(): void {
    this.modalRef.hide(); // Hide the current modal
    this.modalRef = this.modalService.show(this.requestSentForApprovalTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  trackRequest(): void {
    this.modalRef.hide(); // Hide the modal
    // this.router.navigate(['/modifycalendar']);
  }

  close() {
    this.modalRef.hide();
  }
  // end code 


  onSignOff() {
    // if (Object.keys(this.selectedDateByMonth).length === 0) 
    //   {
    //     this.file_download.openSnackBar_2('Please select the dates to signoff Event calender',2);
    //     return;
    //   }
    this.sendData();
    // this.file_download.openSnackBar_2("Successfully Uploaded",1); 
    // this.router.navigate(['/eventsummary']); 
    // Logic for signing off
  }

  sendData() {
    this.isLoading = true;
    let qtrMonths;
    if (this.isEdit)
      qtrMonths= this.editedMonth;
    else
      qtrMonths = this.monthNames.toString();
    if(this.startDated>0)
      qtrMonths = this.monthNames.toString();
     // qtrMonths = this.monthNames.toString()+","+this.previousMonthName;
    let data = {
      "account": this.selectedAccount,
      "qtr": this.selectedQuarter,
      "qtr_months": qtrMonths,
      "smallC": this.selectedSmallC.toString(),
      "year": this.currentYear,
      "request_from": 'R'
    };
    window.scroll({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });

    if (this.selectedAccount && this.selectedSmallC.length > 0) {

      let checkEditRegularExtension = (this.isEdit ? 'modify' : 'Insert')
      const cleanedData = Object.fromEntries(
        Object.entries(this.selectedDateByMonth).filter(([month, schedules]) =>
          Object.values(schedules).some(value => value !== undefined)
        )
      );
      this.api_service.method_event_calendar({ ...data, ...cleanedData }, this.monthNames.toString(), checkEditRegularExtension).subscribe(res => {
        if (res["messageCode"] == 200) {
          this.isLoading = false;
          if (!this.isModified)
            this.file_download.openSnackBar_2(res["message"], 1);
          else 
            this.file_download.openSnackBar_2('Event calendar modified successfully', 1);
          this.router.navigate(['/eventsummary']);
        } else if (res["messageCode"] == 201) {
          this.isLoading = false;
          this.file_download.openSnackBar_2(res["message"], 2);
        }
      })
    } else {
      this.isLoading = false;
      this.file_download.openSnackBar_2("Select Account and smallC", 2);
    }
  }

  generateCalendar(month: number, year: number) {
    this.dates = [];
    let firstDay: number;
    let lastDate: number;
    let PrevMonLastDate: number;
    let CurrentYear = this.extractYear(this.selectedQuarter) //new Date().getFullYear();
    let prevMonindex = this.allMonthName.indexOf(this.previousMonthName);
    PrevMonLastDate = new Date(year, month, 0).getDate();
   // PrevMonLastDate = new Date(year, month-1, 0).getDate();
    if (this.startDated == 0 ){
      this.buMapping = JSON.parse(localStorage.getItem("bumapping"));
      const filteredData = this.buMapping.filter(item => item.c_name === this.selectedAccount);
         if (filteredData.length > 0) {
        const item = filteredData[0];
        this.startDated = item.start_date;
        this.endDated = item.end_date;
      }
    }  
    if (this.startDated > 0) {
      firstDay = new Date(year, month - 1, this.startDated).getDay();
      lastDate = new Date(year, month, this.endDated).getDate();
    } else {
      if (month == 12) {
        firstDay = new Date(year, month, 1).getDay();
        lastDate = new Date(year + 1, 1, 0).getDate();
      }
      else {
        firstDay = new Date(year, month, 1).getDay();
        lastDate = new Date(year, month + 1, 0).getDate();
      }
    }
    // Add null values for the days before the first day of the month 
    for (let i = 0; i < firstDay; i++) {
      this.dates.push(null);
    }
    // Add the actual dates of the month   
    if (this.startDated > 0 && this.endDated > 0) {
      //for Previous month date generation 
      console.log('preVMonth1111:',prevMonindex+'Current Month::22:',month);
      let preVmonthYr = year;
      if (prevMonindex ==11 && month==0){
        preVmonthYr = preVmonthYr-1;
      }
      for (let i = this.startDated; i <= PrevMonLastDate; i++) {
        // if (month == 1) // dont remove need to check
        //   year = year + 1;
        //this.dates.push(new Date(year, month - 1, i));
        this.dates.push(new Date(preVmonthYr, prevMonindex, i));
      }
      for (let j = 1; j <= this.endDated; j++) {
      
        this.dates.push(new Date(year, month, j));
      }
    } else {
      for (let i = 1; i <= lastDate; i++) {
        this.dates.push(new Date(year, month, i));
      }
    }
  }

  prevMonth() {
    if (this.currentMonth === this.initialMonth) return;
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.generateCalendar(this.currentMonth, this.currentYear);
  }

  nextMonth() {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.generateCalendar(this.currentMonth, this.currentYear);
  }

  selectDate(date: Date | null) {
    // if (!date) return;
    if (this.startDated > 0) {
      if (!date || !this.isValidDate(date)) return;
    }
    // const selectedDate = date.toISOString().split('T')[0];
    const offset = date.getTimezoneOffset();
    const selectedDate = new Date(date.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];   
    const monthKey = this.allMonthName[this.currentMonth];
    //const monthKey = this.allMonthName[date.getMonth()];
    if (this.selectedDates[this.selectedMode]&&!this.selectedDates[this.selectedMode][monthKey]) {
      this.selectedDates[this.selectedMode][monthKey] = new Set<string>();
    }

    if (this.selectedDates[this.selectedMode]&&this.selectedDates[this.selectedMode][monthKey].has(selectedDate)) {
      this.selectedDates[this.selectedMode][monthKey].delete(selectedDate);
    } else {
      // Remove the date from other modes and months
      this.modes.forEach(mode => {
        if (this.selectedDates[mode]){
          Object.keys(this.selectedDates[mode]).forEach(month => {
            this.selectedDates[mode][month].delete(selectedDate);
          });
        }       
      });     
      this.selectedDates[this.selectedMode][monthKey].add(selectedDate);
    }
    this.cdr.detectChanges(); // Force change detection
  }

  isSelected(date: Date | null): boolean {
    if (!date) return false;
    const selectedDate = date.toISOString().split('T')[0];
    const monthKey = this.monthNames[this.currentMonth];
    return this.selectedDates[this.selectedMode][monthKey]?.has(selectedDate) ?? false;
  }

  getDateMode(date: Date | null): string | null {
    if (!date) return null;
    const offset = date.getTimezoneOffset();
    const selectedDate = new Date(date.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
    for (let mode of this.modes) {
      for (let month in this.selectedDates[mode]) {
        if (this.selectedDates[mode][month]?.has(selectedDate)) {
          return mode;
        }
      }
    }
    return null;
  }

  getDateColor(date: Date | null): string {
    if (this.startDated > 0) {
      if (!this.isValidDate(date)) return '';
    }

    const mode = this.getDateMode(date);
    switch (mode) {
      case 'Marquee':
        return 'marquee-color';
      case 'Monthly':
        return 'monthly-color';
      case 'Regular':
        return 'regular-color';
      case 'MarqueePlus':
        return 'marqueeplus-color';
      case 'NoEvent':
        return 'noevent-color';
      default:
        return '';
    }
  }

  openCalendar(monthName: string) {
    this.selectedMode = 'Marquee';
    this.currentModeIndex = 0;
    if (this.modalRef) {
      this.modalRef.hide();
    }
    let userType = "1";
    let monthIndex;
    this.dateLengthNotMet = false;
    if (this.selectedAccount && this.selectedSmallC.length > 0) {
      monthIndex = this.allMonthName.indexOf(monthName);
      // if(userType == "1"){
      //   monthIndex = this.allMonthName.indexOf(monthName) - 1;
      // }else{
      //   monthIndex = this.allMonthName.indexOf(monthName);
      // }
      if (monthIndex === -1) {
        console.error('Invalid month name');
        return;
      }

      // this.previousMonthName = this.allMonthName[monthIndex - 1];//for previous month date calculation and view
      const previousMonthIndex = (monthIndex - 1 + this.allMonthName.length) % this.allMonthName.length;
      this.previousMonthName = this.allMonthName[previousMonthIndex]; // Wraps to December for January

      this.initialMonth = monthIndex;
      this.currentMonth = monthIndex;
      // this.currentYear = new Date().getFullYear();
      this.currentYear = this.extractYear(this.selectedQuarter);
      this.showCalendar = true;
      this.generateCalendar(this.currentMonth, this.currentYear);
      this.cdr.detectChanges(); // Force change detection
    } else {
      window.scroll({
        top: 0,
        left: 0,
        behavior: 'smooth'
      });
      this.file_download.openSnackBar_2("Select Account and Small C to assign dates", 2);
    }
  }

  // NextMode(){
  //   this.selectedMode
  // }
  disableModifyDates(month) {
    return this.selectedMonth.includes(month)
  }

 getNumberOfMonths(data) {
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([month, schedules]) =>
        Object.values(schedules).some(value => value !== undefined)
      )
    );
    this.allDatesSelectedMonths =[];
    let datesOfmonths=0;
    this.monthNames.forEach(month=>{
      if (cleanedData[month]){
        let datesOfmonth =this.getDatesForMonth(cleanedData[month]);
        datesOfmonths +=datesOfmonth.length;
        //let datesOfmonth = {cleanedData[month]['Marquee'],cleanedData[month]['Monthly'],cleanedData[month]['Regular'],cleanedData[month]['MarqueePlus']}
        // noOfDays += this.getDaysInMonth(this.extractYear(this.selectedQuarter),this.allMonthName.indexOf(month)+1);
         if (datesOfmonths>=this.totalNoofDays){         
          this.allDatesSelectedMonths=this.monthNames;      
        }else{
        }
      }
      
    })
  };

  getDaysInMonth(year, month){
    const date = new Date(year, month, 0);
    return date.getDate(); 
  }

   getDatesForMonth(monthData) {
    const allDates= [];  
    // Combine all date strings into one array
    for (const key in monthData) {
      if (monthData.hasOwnProperty(key)) {
        if ( monthData[key]){
          const dates = monthData[key].split(',');
          allDates.push(...dates);
        }
      }
    }
    return allDates;
  }
  closeCalendar(month: string, prevMonth?: string) {
    
    let count = 0;
    let totalDayss = this.getTotalDaysSelected();
    let allKeysSelected = false;
    this.selectedDateByMonth[month] = {};
    this.selectedDateByMonth[prevMonth] = {};
    this.modes.forEach(mode => {
      this.selectedDateByMonth[month][mode] = this.getModeSelectedDates(mode)[month]?.join(',');
      this.selectedDateByMonth[prevMonth][mode] = this.getModeSelectedDates(mode)[prevMonth]?.join(','); // get and store previous month date also
    });
    this.disablebtnCount += 1;
    let totalDays = this.getTotalDaysSelectedMonth(month);
    //let previousMonthTotalDays = this.getTotalDaysSelectedMonth(prevMonth);
   // totalDays = totalDays;// + previousMonthTotalDays;
    for (const key in this.selectedDates) {
      if (this.selectedDates.hasOwnProperty(key)) {
        if (this.selectedDates[key] && this.selectedDates[key][month]) {
          count += this.selectedDates[key][month].size;
          if (count === this.dates.filter(date => date !== null).length) {
            if (this.selectedMonth.indexOf(month) === -1) {
              this.selectedMonth.push(month);
            }
            if (!this.selectedDates[key]) {
              return;
            } else {
              this.showCalendar = false;
              this.cdr.detectChanges(); // Force change detection
            }
          } else {
            if (this.isEdit) {
              console.log('New mode after edit:', key);
            }
          }
        } else {
          this.selectedMode = key;
          allKeysSelected = false;
          break;
        }
      }
    }
    // Logic to update to the next mode using a separate variable
    this.dateLengthNotMet = false;
    if (totalDays !== (this.dates.filter(date => date !== null).length)) {
      this.selectedMonth = [...new Set(this.selectedMonth)];
      this.selectedMonth = this.selectedMonth.filter(item => item !== month);
      if (this.currentModeIndex == (this.modes.length - 1)) {
      //  console.log('sssssssssssssssssssss',this.dates.filter(date => date !== null).length);
        this.dateLengthNotMet = true;
        this.calendarIsValid = false;
      } else {
        this.calendarIsValid = true;
        if(!this.isEdit)
          this.isShowConfirmPopup = true;
      }
    }
    else {
      this.showCalendar = false;
      this.selectedMonth.push(month);
      this.selectedMonth = [...new Set(this.selectedMonth)];
      if (this.isEdit)
        this.selectedMonth = [];
    }
    if (this.currentModeIndex < this.modes.length - 1 ) {    
      this.currentModeIndex++;     
    }
    else if (this.currentModeIndex == this.modes.length - 1) {
      this.currentModeIndex = this.currentModeIndex;
      allKeysSelected = true;
    }   
    else {
      this.currentModeIndex = 0; // Wrap around to the first mode
    }
    this.selectedMode = this.modes[this.currentModeIndex];
    if(this.monthNames.length>1){
      this.getNumberOfMonths(this.selectedDateByMonth)
    }
  }

  onModeChange() {
    this.currentModeIndex = this.modes.indexOf(this.selectedMode);
    this.dateLengthNotMet = false;
    this.cdr.detectChanges(); // Force change detection
  }
  getModeSelectedDates(mode: string): { [key: string]: string[] } {    
    const allDates: { [key: string]: string[] } = {};
    if (this.selectedDates[mode]){
      Object.keys(this.selectedDates[mode]).forEach(month => {
        allDates[month] = Array.from(this.selectedDates[mode][month]);
      });
    }   
    return allDates;
  }
 
  getModeSelectedCount(mode: string, Umonth: string): number {
    let count = 0;
    if(this.monthNames.length==1){
      if (Object.keys(this.selectedDates).length > 0) {
        if (this.selectedDates[mode]){
          Object.keys(this.selectedDates[mode]).forEach(month => {
            if (month == Umonth) {
              count += this.selectedDates[mode][month].size;
            }
            if (this.previousMonthName && month == this.previousMonthName) {//for Previous month selected in various modes
              count += this.selectedDates[mode][this.previousMonthName].size;
            }
          });
        }
      }
    } else {
      let prvMonIx = this.allMonthName.indexOf(Umonth);
      let preMoFoRdateCalc = this.allMonthName[0];
      if (prvMonIx==0){
        prvMonIx =11;
        preMoFoRdateCalc = this.allMonthName[prvMonIx];
      }
      if (Object.keys(this.selectedDates).length > 0) {
        Object.keys(this.selectedDates[mode]).forEach(month => {
          if (month == Umonth) {
            count += this.selectedDates[mode][month].size;
          }
          // if (this.previousMonthName && month == this.previousMonthName) {//for Previous month selected in various modes
          //   console.log('wwwwwwwwwwwwwwwww',this.selectedDates[mode][this.previousMonthName]);
          //   count += this.selectedDates[mode][this.previousMonthName].size;
          // }
          // if (preMoFoRdateCalc && month == preMoFoRdateCalc) {//for Previous month selected in various modes
          //   let newArry = Array.from(this.selectedDates[mode][preMoFoRdateCalc]);
         
          //   newArry.forEach(date=>{
          //     let datesple =date.split('-');
          //     if (parseInt(datesple[2]) >= this.startDated){
          //       count =count+1;
          //     }
          //   })
          // }
        });
      }
    }
    
    return count;
  }

  getModeSelectedCountA(mode: string): number {
    let count = 0;
    Object.keys(this.selectedDates[mode]).forEach(month => {
      count += this.selectedDates[mode][month].size;
    });
    return count;
  }

  getTotalSelectedDates(): { [key: string]: { [key: string]: string[] } } {
    const allDates: { [key: string]: { [key: string]: string[] } } = {};
    this.modes.forEach(mode => {
      allDates[mode] = this.getModeSelectedDates(mode);
    });
    return allDates;
  }

  getTotalSelectedCount(): { [key: string]: number } {
    const allCounts: { [key: string]: number } = {};
    this.modes.forEach(mode => {
      allCounts[mode] = this.getModeSelectedCountA(mode);
    });
    return allCounts;
  }

  getSelectedDates(mode, month) {
    // if(this.getModeSelectedDates(mode)[month] != 'undefined')
    // {
    return this.getModeSelectedDates(mode)[month]?.join(', ')
    // }

  }

  clear(mode, selectedmonth, type) {
    if (type == 'Clear') {
      for (var key in this.selectedDates) {
        Object.keys(this.selectedDates[key]).forEach(month => {
          if (this.selectedDates[mode][selectedmonth]) {
            this.selectedDates[mode][selectedmonth].clear();
          }
          // if (this.selectedDates[mode][this.previousMonthName]) {
          //   this.selectedDates[mode][this.previousMonthName].clear();
          // }
        });
      }
      // this.selectedMode = 'Marquee';
      // this.totalSelectedDays = 0;
    }

    if (type == 'Close') {      
      this.selectedMonth = [...new Set(this.selectedMonth)];
      this.selectedMonth = this.selectedMonth.filter(item => item !== selectedmonth);
      this.selectedMode = 'Marquee';
      this.totalSelectedDays = 0;
      this.showCalendar = false;
      this.currentModeIndex = -1;
    //  if (this.calendarIsValid)
    this.closeCalendar(
      this.allMonthName[this.currentMonth],
      this.allMonthName[(this.currentMonth - 1 + this.allMonthName.length) % this.allMonthName.length]);
    }
    this.cdr.detectChanges(); // Force change detection
  }


  clearDatesOnModify(selectedmonth) {
    this.isShowConfirmPopup = true;
    for (var key in this.selectedDates) {
      Object.keys(this.selectedDates[key]).forEach(month => {
        if (month == selectedmonth && this.selectedDates[key][month]) {
          this.selectedDates[key][month].clear();
        }
      });
    }
    if (this.selectedMonth) {
      const index = this.selectedMonth.indexOf(selectedmonth);
      if (index > -1) { // only splice array when item is found
        this.selectedMonth.splice(index, 1); // 2nd parameter means remove one item only
      }
    }
    this.selectedMode = 'Marquee';
    this.totalSelectedDays = 0;
    if (this.isEdit) {
      this.disableAccountSmallc = true;
    }
    this.isEdit = false;
    this.monthModified.push(selectedmonth);
    this.selectedDates = {
      Marquee: {},
      Monthly: {},
      Regular: {},
      MarqueePlus: {},
      NoEvent:{}
    };
    this.modifyDatesButton = true;
    this.file_download.openSnackBar_2("Event for this month cleared successfully", 1);
  }



  arrayToCommaSeparatedString(array: any[]): string {
    if (!array || array.length === 0) {
      return ''; // Return an empty string or any message you prefer
    }
    return array.join(', ');
  }



  onAccountSelect(event: any) {

    this.filterData(event.value);

    let number = 0;
    for (var mode in this.selectedDates) {
      if (Object.keys(this.selectedDates[mode]).length == 0) {
        number += 1;
      }
    }
    if (number == 3) {
      this.getAccount = event.value;
    } else {

      if (true) {
        this.accountChange_Approve();
      }
    }

  }

  clearDates() {
    this.api_service
    this.selectedAccount = this.getAccount;
    this.selectedDates = {
      Marquee: {},
      Monthly: {},
      Regular: {}
    }
    this.selectedMode = 'Marquee';
    this.totalSelectedDays = 0;
    this.cdr.detectChanges();
    this.modalRef.hide()
  }

  accountChange_Approve() {
    this.modalRef = this.modalService.show(this.changeAccountBoxTemplate, {
      class: 'modal-dialog-centered',
    });
  }

  removeAccount() {
    this.selectedAccount = '';

  }

  onSmallCSelect(event: any) {
    this.selectedSmallC = event.value;
  }

  removeSmallC(option: string) {
    this.selectedSmallC = this.selectedSmallC.filter(item => item !== option);
  }

  isValidDate(date: Date | null): boolean {
    // return false
    if (!date) return false;
    const day = date.getDate();
    let month = date.getMonth() + 1;
    const year = date.getFullYear();
    // Get the range: 25th of the current month to 24th of the next month
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 31);
    return date >= start && date <= end;
  }

  getTotalDaysSelected(): number {
    let totalDays = 0;
    this.modes.forEach(mode => {
      if (this.selectedDates[mode]){
        Object.keys(this.selectedDates[mode]).forEach(month => {
          this.selectedDates[mode][month].forEach(dateString => {
            const date = new Date(dateString);
            if (this.isValidDate(date)) {
              totalDays++;
            }
          });
        });
      }
    });
    return totalDays;
  }

  getTotalDaysSelectedMonth(Smonth: string): number {
    let totalDays = 0;

    this.modes.forEach(mode => {
      if (this.selectedDates[mode] && this.selectedDates[mode][Smonth]) {
        this.selectedDates[mode][Smonth].forEach(dateString => {
          const date = new Date(dateString);
          if (this.isValidDate(date)) {
            totalDays++;
          }
        });
      }
    });

    return totalDays;
  }

  accountsdropdownOpen = false;
  smallcdropdownOpen = false;
  toggleDropdown(data: any): void {
    if (data == 'Accounts') {
      this.accountsdropdownOpen = !this.accountsdropdownOpen;
      this.smallcdropdownOpen = false;
      this.currentlyOpenDropdown = this.accountsdropdownOpen ? 'Accounts' : null;

    }
    if (data == 'SmallC') {
      this.smallcdropdownOpen = !this.smallcdropdownOpen;
      this.accountsdropdownOpen = false;
      this.currentlyOpenDropdown = this.smallcdropdownOpen ? 'SmallC' : null;
    }

    this.cdr.detectChanges;
  }
  toggleSelection(data: string, tData): void {
    if (tData == 'Accounts') {
      this.selectedAccount = data;
      this.accountsdropdownOpen =!this.accountsdropdownOpen;
      if (this.isEdit) {
        // this.smallCOptions = this.AccountSmallCList
        // .filter(item => item.customer_name.toUpperCase() === data.toUpperCase())
        // .map(item => item.sub_category_desc);
        // this.selectedSmallC = [];    
        this.selectedAccount = data;
      }
      else {
        this.smallCOptions = this.AccountSmallCList
          .filter(item => item.customer_name.toUpperCase() === data.toUpperCase())
          .map(item => item.sub_category_desc);
      }

    }
    if (tData == 'SmallC') {
      const index = this.selectedSmallC.indexOf(data);
      if (index > -1) {
        this.selectedSmallC.splice(index, 1);
      } else {
        this.selectedSmallC.push(data);
      }
    }
  }
  isChecked(data: string, tabData: any): boolean {
    if (tabData == 'Accounts') {
      if (this.selectedAccount) {
        // return this.selectedAccount.includes(data);
        return this.selectedAccount === data;
      }

    }
    if (tabData == 'SmallC') {
      if (this.selectedSmallC) {
        return this.selectedSmallC.includes(data);
      }

    }
  }

  extractYear(input: string): number {
    // Get the first two digits from the string
    const yearPrefix = input?input.slice(0, 2):'';
    // Convert the prefix to a full year as a number
    const fullYear = +`20${yearPrefix}`;
    return fullYear;
  }
}
function getQuarterData(key: string): string[] {
  const listQuarters: any = [{ 'MQ': ['January', 'February', 'March'] }, { 'JQ': ['April', 'May', 'June'] }, { 'SQ': ['July', 'August', 'September'] }, { 'DQ': ['October', 'November', 'December'] }]
  const quarterKey = key.split('-')[1]; // Strip the year part and get the quarter key
  for (const quarter of listQuarters) {
    if (quarter[quarterKey]) {
      return quarter[quarterKey];
    }
  }
  return [];
}

function parseDataArray(dataArray) {
  return dataArray.map(item => JSON.parse(item));
}



