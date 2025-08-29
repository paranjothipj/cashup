import { Component, OnInit, computed, forwardRef, inject, signal, ChangeDetectorRef, TemplateRef, ViewChild, HostListener, CUSTOM_ELEMENTS_SCHEMA, AfterViewInit } from '@angular/core';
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
import {cloneDeep} from 'lodash';

import { MatCardModule } from '@angular/material/card';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { DateUtilityPipe } from 'src/app/services/date-utility.pipe';
import { Router, RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { CommonModule } from '@angular/common';
import { el } from '@fullcalendar/core/internal-common';
import { CommondataService } from 'src/app/services/commondata.service';
import { MatDialog,MatDialogModule } from '@angular/material/dialog';
import { EventCalenderHistoricalPopupComponent } from './event-calender-historical-popup/event-calender-historical-popup/event-calender-historical-popup.component';
import * as _ from 'lodash';

@Component({
  selector: 'app-event-calendar-historical',
  templateUrl: './event-calendar-historical.component.html',
  styleUrls: ['./event-calendar-historical.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    DateUtilityPipe,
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
  ],
  schemas: [
    CUSTOM_ELEMENTS_SCHEMA
  ],

})

export class EventCalendarHistoricalComponent implements OnInit,AfterViewInit {
  modalRef: BsModalRef;
  @ViewChild('modifyDates') modifyDatesTemplate: TemplateRef<any>;
  @ViewChild('modifyedMonthEventSent') modifyedMonthEventSentTemplate: TemplateRef<any>;
  @ViewChild('requestSentForApproval') requestSentForApprovalTemplate: TemplateRef<any>;
  @ViewChild('changeAccountBox') changeAccountBoxTemplate: TemplateRef<any>;
  selectedChip: string = '';
  category: string = '';
  startDated: number = 0;
  endDated: number = 0;
  disablebtnCount: number = 0;
  selectedCategories: string[] = [];
  selectedDate: Date;
  selectedYear: number;
  selectedQuarter: string;
  years: number[] = [2022, 2023, 2024, 2025];
  getAccount: string;
  categories: string[] = ['PBBU', 'Hair care', 'Skin Care', 'B&W'];
  quarters: any[] = []; // Sample quarters
  months: string[] = []; // Sample months
  listQuarters: any = [{ 'MQ': ['January', 'February', 'March'] }, { 'JQ': ['April', 'May', 'June'] }, { 'SQ': ['July', 'August', 'September'] }, { 'DQ': ['October', 'November', 'December'] }]
  extensionResponse: any;
  monthModified = [];
  errorMessage: string;
  modifyDates = [
    { name: 'Modify Dates' },
    { name: 'Event Extention' },
  ];
  modes: string[] = ['Marquee', 'Monthly', 'Regular','NoEvent','MarqueePlus',];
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
  selectedDatesCopy: { [key: string]: { [key: string]: Set<string> } } = {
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
  isModifyORExtension: string = '';
  enableSignOffModify: boolean = true;
  enableExtensionModifyRespons: any;
  monthlyIcon: string = '';
  regularIcon: string = '';
  noEventIcon: string = '';
  marqueeIcon: string = '';
  marqueePluesIcon: string = '';
  monthlyDaysChanges: number = 0; 
  regularDaysChanges: number = 0; 
  noEventDaysChanges: number = 0; 
  marqueeDaysChanges: number = 0; 
  marqueePlusDaysChanges: number = 0; 
  selectedmonthDays: number =0;
  disableExtenNextbtn: boolean = false;
  trackBackdrop: boolean = false;
  constructor(private _snackBar: MatSnackBar, private file_download: FileDownloadService,
    private router: Router, private modalService: BsModalService,private commonData_Service : CommondataService,
    private sharedService: ShareMethodService,
    public api_service: ApiService, private cdr: ChangeDetectorRef,
    public CommonData: CommondataService) {
    //this.patchData();
  }
   @HostListener('window:click', ['$event'])
  onBackdropClick(event: MouseEvent): void {
    const targetElement = event.target as HTMLElement;
    if (targetElement.nodeName=='BS-MODAL-BACKDROP' || targetElement.nodeName =='MODAL-CONTAINER'){
      console.log('dsdfdsfdsfdsf');
      if (this.trackBackdrop){
        this.router.navigate(['/eventhistorysummary']);
        this.trackBackdrop =false;

      }
    }  
  }

  goBack() {
    //if (Object.keys(this.selectedDateByMonth).length > 0) {
    if (this.isShowConfirmPopup) {
      const dialogRef = this.dialog.open(EventCalenderHistoricalPopupComponent, {
        data: {},
        width: '500px',
        height: '230px'
      });
      dialogRef.afterClosed().subscribe(result => {
        if (result.event == 'Proceed') {
          this.router.navigate(['/eventhistorysummary']);
        }
        let element: HTMLElement = document.getElementById('sign-off-div') as HTMLElement;
        element.click();
      });
    } else {
      this.router.navigate(['/eventhistorysummary']);
    }
    //this.router.navigate(['/eventsummary']);
  }

  ngOnInit(): void {
    if (this.CommonData.getJsonData('event_edit')) {
      this.isEdit = true;
      this.EventEditAPI();
    }
    else {
      this.ViewAPI();
    }
    this.sharedService.triggerMethod$.subscribe(data => {
      if (data) {
        this.modifyDatesButton = data.enableUpload;       
      }
    });

    this.selectedTab = this.sharedService.getvalue_ev_cal();
    this.generateCalendar(new Date().getMonth(), new Date().getFullYear());
    this.selectedDate = new Date();
    this.selectedYear = this.selectedDate.getFullYear();
    this.buMapping = JSON.parse(localStorage.getItem("bumapping"));
    this.CanApprove = this.api_service.getUserPemission('125', 'canapprove');
    this.CanCreate = this.api_service.getUserPemission('125', 'cancreate');  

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
        this.GetAccountSmallCDetails(avalues[0],quarter);
        if (avalues.length > 0 && avalues.join(', ') == 'ALL' && !this.isEdit) {
          this.quarters = getQuarterData(quarter);
          this.monthNames = getQuarterData(quarter);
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
  getEventModify_Extension_enable(month,clkFrom){  
    let dataToCheck = {
      'username': localStorage.getItem('username'),
      'email': localStorage.getItem('email'),
      'year': this.extractYear(this.selectedQuarter),
      'month': this.monthNames.toString(),
      'quarter': this.selectedQuarter,
      'account': this.selectedAccount,
      'smallc': this.selectedSmallC.toString(),
      'request_type':clkFrom=='Modify'?'modify':'exten'
    } 
    this.api_service.event_calendar_exten_modify_enable(dataToCheck).subscribe(
      (response: any) => {
        this.enableExtensionModifyRespons = response;
        if (response.enable=='disable'){
          this.file_download.openSnackBar_2(response.user_message
            ?response.user_message:'Timelines not active', 2);
          return; 
        }
        this.disableExtenNextbtn = false;
        this.openCalendar(month,clkFrom);
      });
  }

  EventEditAPI() {
   // this.modifyDatesButton = false;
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
      'request_from': 'H'
    };
    this.selectedQuarter = tempData.quarter;
    // if(this.isModifyORExtension=='Modify'){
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
          }
        },
        (error) => {
          // Handle login error
          this.isLoading = false;
          console.error('Login failed:', error);
        }
      );
    // }else{
    //   this.api_service.get_event_calendar_extension(data).subscribe(
    //     (response: any) => {
    //       this.isLoading = false;
    //       if (response&&response.data){
    //         this.toggleSelection(response.data.customer_name, 'Accounts');
    //         this.toggleSelection(response.data.sub_category, 'SmallC');
    //         this.isChecked(response.data.customer_name, 'Accounts');
    //         this.isChecked(response.data.sub_category, 'SmallC');
    //         this.initializeData(response.data.events);
    //         this.editedMonth = response.data.qtr_months;
    //         this.monthNames = [response.data.qtr_months];
    //         this.isModified = true;          
    //       }
    //       // this.selectedAccount = response.customer_name;
    //     },
    //     (error) => {
    //       // Handle login error
    //       this.isLoading = false;
    //       console.error('Login failed:', error);
    //     }
    //   );
    //}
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
      this.selectedDatesCopy = null;
      this.selectedDatesCopy = cloneDeep(this.selectedDates);//{...this.selectedDates}//
    }
    this.cdr.detectChanges();
  }
  resetToToday(): void {
    this.selectedDate = new Date();
    this.selectedYear = this.selectedDate.getFullYear();
  }
  close_popup() {
    this.modalRef.hide();
  }

  isChanged(){
    if(!_.isEqual(this.selectedDates, this.selectedDatesCopy)){   
      let totalDayClick = this.getTotalDaysSelected();
      if(this.selectedmonthDays==totalDayClick){
        return true;
      } else {
        return false;
      }
    }else{
      return false;
    }
  }
  modifyDatesPopup(month): void {
    if( _.isEqual(this.selectedDates, this.selectedDatesCopy)){
      this.showCalendar = false;
      this.isModifyORExtension = '';
      return;
    }
    this.popupMonth = month;
    if (this.modalRef) {
      this.modalRef.hide();
    }
    this.modalRef = this.modalService.show(this.modifyDatesTemplate, {
      class: 'modal-dialog-centered'
    });
  }
  // Method to show the 'Modified Month Event Sent' popup
  modifyedMonthEventSentPopup(month): void {
    this.modalRef = this.modalService.show(this.modifyedMonthEventSentTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  // Method to show the 'Request Sent for Approval' popup
  requestSentForApprovalPopup(month): void {
    this.modalRef.hide(); // Hide the current modal
    const modalBackdrop = document.createElement('bs-modal-backdrop');
      modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
      document.body.appendChild(modalBackdrop);
    this.modalRef = this.modalService.show(this.requestSentForApprovalTemplate, {
      class: 'modal-dialog-centered'
    });
    this.trackBackdrop = true;
  }

  trackRequest(from): void {
    this.modalRef.hide(); 
    this.closeDRemove();
    if (from=='ok'){
      this.router.navigate(['/eventhistorysummary']);
    }else{
      this.commonData_Service.setStorage('uploadedtrackrequest', 1);
      this.router.navigate(['/requestsummary']);
    }
  }

  close() {
    this.modalRef.hide();
  }
  onSignOff() {
    this.sendData();
  }

  completeModifySignOff(monthName){   
    let monthlyCount = this.selectedDates['Monthly'][monthName]?this.selectedDates['Monthly'][monthName].size:0;
    let monthlyPrevCount = this.selectedDatesCopy['Monthly'][monthName]?this.selectedDatesCopy['Monthly'][monthName].size: 0;
    let regularCount = this.selectedDates['Regular'][monthName]?this.selectedDates['Regular'][monthName].size: 0;
    let regularPrevCount = this.selectedDatesCopy['Regular'][monthName]?this.selectedDatesCopy['Regular'][monthName].size:0;
    let marqueeCount = this.selectedDates['Marquee'][monthName]?this.selectedDates['Marquee'][monthName].size:0;
    let marqueePrevCount = this.selectedDatesCopy['Marquee'][monthName]?this.selectedDatesCopy['Marquee'][monthName].size:0;
    let marqueePlusCount = this.selectedDates['MarqueePlus'][monthName]?this.selectedDates['MarqueePlus'][monthName].size:0;
    let marqueePlusPrevCount = this.selectedDatesCopy['MarqueePlus'][monthName]?this.selectedDatesCopy['MarqueePlus'][monthName].size:0;
    if (this.isModifyORExtension == 'Modify'){
      if (monthlyCount!=monthlyPrevCount ){
        this.file_download.openSnackBar_2('Event Days cannot be increased or decreased for a month', 2);
        return;
      }
      if (regularCount != regularPrevCount ){
        this.file_download.openSnackBar_2('Event Days cannot be increased or decreased for a month', 2);
        return;
      }
      if (marqueeCount != marqueePrevCount ){
        this.file_download.openSnackBar_2('Event Days cannot be increased or decreased for a month', 2);
        return;
      }
      if (marqueePlusCount != marqueePlusPrevCount ){
        this.file_download.openSnackBar_2('Event Days cannot be increased or decreased for a month', 2);
        return;
      }
    }
    if (this.isModifyORExtension == 'Extension'){
      if(this.monthlyDaysChanges ==0&&this.marqueeDaysChanges==0&&this.noEventDaysChanges==0&&this.regularDaysChanges==0&&this.marqueePlusDaysChanges==0){
        this.file_download.openSnackBar_2('No extension done, please use modification flow', 2);
        this.disableExtenNextbtn = true;
        return;
      }else{
        this.disableExtenNextbtn = false;
      }
      console.log("Monthly::"+this.monthlyDaysChanges+"Marquee::"+this.marqueeDaysChanges+"NoEvent::"+this.noEventDaysChanges+"Regular::"+this.regularDaysChanges+"MPlues::"+this.marqueePlusDaysChanges);
    }
    if(!_.isEqual(this.selectedDates, this.selectedDatesCopy))
      this.enableSignOffModify = false;
    this.showCalendar = false;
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
    let data = {
      "account": this.selectedAccount,
      "qtr": this.selectedQuarter,
      "qtr_months": qtrMonths,
      "smallC": this.selectedSmallC.toString(),
      "year": this.currentYear,
      'request_from':'H'
    };
    window.scroll({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
    if (this.selectedAccount && this.selectedSmallC.length > 0) {
      this.selectedDateByMonth[qtrMonths] = {};
      this.modes.forEach(mode => {
        this.selectedDateByMonth[qtrMonths][mode] = this.getModeSelectedDates(mode)[qtrMonths]?.join(',');
      });     
      const cleanedData = Object.fromEntries(
        Object.entries(this.selectedDateByMonth).filter(([month, schedules]) =>
          Object.values(schedules).some(value => value !== undefined)
        )
      );
      this.api_service.method_event_calendar({ ...data, ...cleanedData }, this.monthNames.toString(), this.isModifyORExtension).subscribe((res:any) => {
    // this.api_service.method_event_calendar({ ...data, ...this.selectedDateByMonth }, this.monthNames.toString(), this.isModifyORExtension).subscribe(res => {
        if (res["messageCode"] == 200) {
          this.isLoading = false;
          if (!this.isModified)
            this.file_download.openSnackBar_2(res["message"], 1);
          else {
            if (this.isModifyORExtension == 'Modify'){
              this.file_download.openSnackBar_2('Event calendar modified successfully', 1);
              this.router.navigate(['/eventhistorysummary']);
            } else{
              this.file_download.openSnackBar_2('Event calendar Extend successfully', 1);
              this.extensionResponse =res.data;
              this.requestSentForApprovalPopup(qtrMonths);
             // this.router.navigate(['/eventhistorysummary']);
            }
          }          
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
      let lastDateByS = new Date(year, month, this.endDated);
      lastDateByS.setHours(23, 59, 59, 999);
      this.selectedmonthDays= new Date(year, month - 1, this.startDated).getTime() - lastDateByS.getTime();
      if (this.selectedmonthDays < 0) {
        this.selectedmonthDays = Math.abs(this.selectedmonthDays);
      }
      this.selectedmonthDays = Math.round(this.selectedmonthDays / (1000 * 3600 * 24));
    } else {
      this.selectedmonthDays = new Date(CurrentYear,this.currentMonth+1, 0).getDate();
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
    const offset = date.getTimezoneOffset();
    const selectedDate = new Date(date.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];   
    const monthKey = this.allMonthName[this.currentMonth];
    if (!this.selectedDates[this.selectedMode][monthKey]) {
      this.selectedDates[this.selectedMode][monthKey] = new Set<string>();
    }
    if (this.selectedDates[this.selectedMode][monthKey].has(selectedDate)) {
      return;
      this.selectedDates[this.selectedMode][monthKey].delete(selectedDate);
    } else {
      // Remove the date from other modes and months
      this.modes.forEach(mode => {
        Object.keys(this.selectedDates[mode]).forEach(month => {
          this.selectedDates[mode][month].delete(selectedDate);
        });
      });
      this.selectedDates[this.selectedMode][monthKey].add(selectedDate);
    }
    if (this.isModifyORExtension=='Extension'){
      this.monthlyIcon = '';
      this.regularIcon = '';
      this.noEventIcon = '';
      this.marqueeIcon = '';
      this.marqueePluesIcon = '';
      this.disableExtenNextbtn = false;
      if (this.selectedDates['Monthly'][monthKey]&&this.selectedDatesCopy['Monthly'][monthKey]) {
        if (this.selectedDatesCopy['Monthly'][monthKey].size==this.selectedDates['Monthly'][monthKey].size) {
          this.monthlyIcon = '';
          this.monthlyDaysChanges = 0;
        }else if (this.selectedDatesCopy['Monthly'][monthKey].size<this.selectedDates['Monthly'][monthKey].size) {
          this.monthlyIcon = 'increase_icon.svg';
          this.monthlyDaysChanges = this.selectedDates['Monthly'][monthKey].size-this.selectedDatesCopy['Monthly'][monthKey].size;
        }if (this.selectedDatesCopy['Monthly'][monthKey].size>this.selectedDates['Monthly'][monthKey].size) {
          this.monthlyIcon = 'decrease_icon.svg';  
          this.monthlyDaysChanges = -(this.selectedDatesCopy['Monthly'][monthKey].size-this.selectedDates['Monthly'][monthKey].size);
        }
      }else if ((this.selectedDates['Monthly'][monthKey]&&this.selectedDates['Monthly'][monthKey].size>=0) &&this.selectedDatesCopy['Monthly'][monthKey]==undefined){
        this.monthlyIcon = 'increase_icon.svg';
        this.monthlyDaysChanges = this.selectedDates['Monthly'][monthKey].size;
      }else if (this.selectedDates['Monthly'][monthKey]==undefined &&this.selectedDatesCopy['Monthly'][monthKey]?.size>0){
        this.monthlyIcon = '';
        this.monthlyDaysChanges = 0;
      }
      else if ((this.selectedDates['Monthly'][monthKey]==undefined) &&this.selectedDatesCopy['Monthly'][monthKey]==undefined){
        this.monthlyIcon = '';
        this.monthlyDaysChanges = 0;
      }
      if (this.selectedDates['Marquee'][monthKey]&&this.selectedDatesCopy['Marquee'][monthKey]) {
        if (this.selectedDatesCopy['Marquee'][monthKey].size==this.selectedDates['Marquee'][monthKey].size) {
          this.marqueeIcon = '';
          this.marqueeDaysChanges = 0;
        }
        else if (this.selectedDatesCopy['Marquee'][monthKey].size>this.selectedDates['Marquee'][monthKey].size) {
          this.marqueeIcon = 'decrease_icon.svg';
          this.marqueeDaysChanges = -(this.selectedDatesCopy['Marquee'][monthKey].size-this.selectedDates['Marquee'][monthKey].size);
        } else if (this.selectedDatesCopy['Marquee'][monthKey].size<this.selectedDates['Marquee'][monthKey].size) {
          this.marqueeIcon = 'increase_icon.svg';
          this.marqueeDaysChanges = this.selectedDates['Marquee'][monthKey].size-this.selectedDatesCopy['Marquee'][monthKey].size;         
        }
      } else if (this.selectedDates['Marquee'][monthKey]?.size>=0 &&this.selectedDatesCopy['Marquee'][monthKey]==undefined){
        this.marqueeIcon = this.selectedDates['Marquee'][monthKey]?.size>0?'increase_icon.svg':'';
        this.marqueeDaysChanges = this.selectedDates['Marquee'][monthKey].size;
      } else if (!this.selectedDates['Marquee'][monthKey] &&this.selectedDatesCopy['Marquee'][monthKey]?.size>0){
        this.marqueeIcon = '';
        this.marqueeDaysChanges = 0
      }else if (this.selectedDates['Marquee'][monthKey]==undefined &&this.selectedDatesCopy['Marquee'][monthKey]==undefined){
        this.marqueeIcon = '';
        this.marqueeDaysChanges = 0
      }

      if (this.selectedDates['MarqueePlus'][monthKey]&&this.selectedDatesCopy['MarqueePlus'][monthKey]) {
        if (this.selectedDatesCopy['MarqueePlus'][monthKey].size==this.selectedDates['MarqueePlus'][monthKey].size) {
          this.marqueePluesIcon = '';
          this.marqueePlusDaysChanges = 0;
        }
        else if (this.selectedDatesCopy['MarqueePlus'][monthKey].size>this.selectedDates['MarqueePlus'][monthKey].size) {
          this.marqueePluesIcon = 'decrease_icon.svg';
          this.marqueePlusDaysChanges = -(this.selectedDatesCopy['MarqueePlus'][monthKey].size-this.selectedDates['MarqueePlus'][monthKey].size);
          this.disableExtenNextbtn = true;
        }else if (this.selectedDatesCopy['MarqueePlus'][monthKey].size<this.selectedDates['MarqueePlus'][monthKey].size) {
          this.marqueePluesIcon = 'increase_icon.svg';
          this.marqueePlusDaysChanges = this.selectedDates['MarqueePlus'][monthKey].size-this.selectedDatesCopy['MarqueePlus'][monthKey].size;
        }
      } else if ((this.selectedDates['MarqueePlus'][monthKey]&&this.selectedDates['MarqueePlus'][monthKey].size>=0) &&this.selectedDatesCopy['MarqueePlus'][monthKey]==undefined){
        this.marqueePluesIcon = this.selectedDates['MarqueePlus'][monthKey].size>0?'increase_icon.svg':'';
        this.marqueePlusDaysChanges = this.selectedDates['MarqueePlus'][monthKey].size;
      } else if (!this.selectedDates['MarqueePlus'][monthKey] &&(this.selectedDatesCopy['MarqueePlus'][monthKey]&&this.selectedDatesCopy['MarqueePlus'][monthKey].size>0)){
        this.marqueePluesIcon = '';
        this.marqueePlusDaysChanges =0;
      }else if ((this.selectedDates['MarqueePlus'][monthKey]==undefined) &&this.selectedDatesCopy['MarqueePlus'][monthKey]==undefined){
        this.marqueePluesIcon = '';
        this.marqueePlusDaysChanges =0;
      }
      if (this.selectedDates['Regular'][monthKey]&&this.selectedDatesCopy['Regular'][monthKey]) {
        if (this.selectedDatesCopy['Regular'][monthKey].size==this.selectedDates['Regular'][monthKey].size) {
          this.regularIcon = '';
          this.regularDaysChanges = 0;
        }
        else if (this.selectedDatesCopy['Regular'][monthKey].size>this.selectedDates['Regular'][monthKey].size) {
          this.regularIcon = 'decrease_icon.svg';
          this.regularDaysChanges = -(this.selectedDatesCopy['Regular'][monthKey].size-this.selectedDates['Regular'][monthKey].size);
        
        }else if (this.selectedDatesCopy['Regular'][monthKey].size<this.selectedDates['Regular'][monthKey].size) {
          this.regularIcon = 'increase_icon.svg';
          this.regularDaysChanges = this.selectedDates['Regular'][monthKey].size-this.selectedDatesCopy['Regular'][monthKey].size;         
        }
      } else if ((this.selectedDates['Regular'][monthKey]&&this.selectedDates['Regular'][monthKey].size>=0) &&this.selectedDatesCopy['Regular'][monthKey]==undefined){
        this.regularIcon = this.selectedDates['Regular'][monthKey].size>0?'increase_icon.svg':'';
        this.regularDaysChanges = this.selectedDates['Regular'][monthKey].size;
      } else if (this.selectedDates['Regular'][monthKey]==undefined &&(this.selectedDatesCopy['Regular'][monthKey]&&this.selectedDatesCopy['Regular'][monthKey].size>0)){
        this.regularIcon = '';
        this.regularDaysChanges = 0;
      }
       else if ((this.selectedDates['Regular'][monthKey]==undefined)&&this.selectedDatesCopy['Regular'][monthKey]==undefined){
        this.regularIcon = '';
        this.regularDaysChanges = 0;
      }
      //For NoEvent 
      if (this.selectedDates['NoEvent'][monthKey]&&this.selectedDatesCopy['NoEvent'][monthKey]) {
        if (this.selectedDatesCopy['NoEvent'][monthKey].size==this.selectedDates['NoEvent'][monthKey].size) {
          this.noEventIcon = '';
          this.noEventDaysChanges = 0;
        }
        else if (this.selectedDatesCopy['NoEvent'][monthKey].size>this.selectedDates['NoEvent'][monthKey].size) {
          this.noEventIcon = 'decrease_icon.svg';
          this.noEventDaysChanges = -(this.selectedDatesCopy['NoEvent'][monthKey].size-this.selectedDates['NoEvent'][monthKey].size);
        }else if (this.selectedDatesCopy['NoEvent'][monthKey].size<this.selectedDates['NoEvent'][monthKey].size) {
          this.noEventIcon = 'increase_icon.svg';
          this.noEventDaysChanges = this.selectedDates['NoEvent'][monthKey].size-this.selectedDatesCopy['NoEvent'][monthKey].size
        }
      } else if ((this.selectedDates['NoEvent'][monthKey]&&this.selectedDates['NoEvent'][monthKey].size>=0) &&this.selectedDatesCopy['NoEvent'][monthKey]==undefined){
        this.noEventIcon = this.selectedDates['NoEvent'][monthKey].size>0?'increase_icon.svg':'';
        this.noEventDaysChanges = this.selectedDates['NoEvent'][monthKey].size;
      } else if (this.selectedDates['NoEvent'][monthKey]==undefined &&(this.selectedDatesCopy['NoEvent'][monthKey]&&this.selectedDatesCopy['NoEvent'][monthKey].size>0)){
        this.noEventIcon = '';
        this.noEventDaysChanges = 0;
      }
      else if ((this.selectedDates['NoEvent'][monthKey]==undefined) &&this.selectedDatesCopy['NoEvent'][monthKey]==undefined){
        this.noEventIcon = '';
        this.noEventDaysChanges = 0;
      }
    }
    if ((this.monthlyIcon=='decrease_icon.svg'&&this.selectedDates['Monthly'][monthKey].size==0)||(this.marqueeIcon =='decrease_icon.svg'&&this.selectedDates['Marquee'][monthKey].size ==0)||(this.marqueePluesIcon =='decrease_icon.svg'&&this.selectedDates['MarqueePlus'][monthKey].size ==0)||(this.regularIcon =='decrease_icon.svg'&&this.selectedDates['Regular'][monthKey].size ==0)){
      this.disableExtenNextbtn = true;
    }else{
      this.disableExtenNextbtn = false;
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
  checkIfDatePassed(date: any): boolean {
    const givenDate = new Date(date);
    let currentDate = new Date();
    if (this.isModifyORExtension == 'Modify'){
      currentDate.setDate(currentDate.getDate() + 1);
    }
    currentDate.setHours(0, 0, 0, 0);
    givenDate.setHours(0, 0, 0, 0);
    return givenDate < currentDate; 
  }
  getDateColor(date: Date | null): string {
    if (this.startDated > 0) {
      if (!this.isValidDate(date)) return '';
    }
    let dateISexPried = this.checkIfDatePassed(date);
    let disableBtn = dateISexPried?'disabledDate': '';
   // let disableBtn = "";// for Test purpose 
    const mode = this.getDateMode(date);
    switch (mode) {
      case 'Marquee':
        return 'marquee-color '+disableBtn;
      case 'Monthly':
        return 'monthly-color '+disableBtn;
      case 'Regular':
        return 'regular-color '+disableBtn;
      case 'MarqueePlus':
        return 'marqueeplus-color '+disableBtn;
      case 'NoEvent': 
        return 'noevent-color '+disableBtn;
      default:
        return '';
    }
  }

  ngAfterViewInit(): void {   
    document.addEventListener('click', (event: MouseEvent) => {
      const targetElement = event.target as HTMLElement;
    const elementType = targetElement.tagName;
    if (elementType=='MODAL-CONTAINER'){
      this.closeDRemove();
    }
    });
  }

  closeDRemove(){
    if (this.modalRef)
      this.modalRef.hide();
    const modalBackdrop = document.querySelector('bs-modal-backdrop.modal-backdrop');
    if(modalBackdrop)
      document.body.removeChild(modalBackdrop)
  }

  openCalendar(monthName: string,from?) {  
    this.isModifyORExtension = from;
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
    return Object.keys(data).filter(month => {
      const monthData = data[month];
      return monthData && Object.keys(monthData).some(category => monthData[category]);
    }).length;
  };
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
  //  let previousMonthTotalDays = this.getTotalDaysSelectedMonth(prevMonth);
  //  totalDays = totalDays + previousMonthTotalDays;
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
  }

  onModeChange() {
    this.currentModeIndex = this.modes.indexOf(this.selectedMode);
    this.dateLengthNotMet = false;
    this.cdr.detectChanges(); // Force change detection
  }
  getModeSelectedDates(mode: string): { [key: string]: string[] } {    
    const allDates: { [key: string]: string[] } = {};
    Object.keys(this.selectedDates[mode]).forEach(month => {
      allDates[month] = Array.from(this.selectedDates[mode][month]);
    });;
    return allDates;
  }
 
  getModeSelectedCount(mode: string, Umonth: string): number {
    let count = 0;
    if(this.monthNames.length==1){
      if (Object.keys(this.selectedDates).length > 0) {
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
    return count;
  }


  getModeSelectedCountModify(mode: string, Umonth: string): number{
    let count = 0;
    if(this.monthNames.length==1){
      if (Object.keys(this.selectedDatesCopy).length > 0) {
        Object.keys(this.selectedDatesCopy[mode]).forEach(month => {
          if (month == Umonth) {
            count += this.selectedDatesCopy[mode][month].size;
          }
          if (this.previousMonthName && month == this.previousMonthName) {//for Previous month selected in various modes
            count += this.selectedDatesCopy[mode][this.previousMonthName].size;
          }
        });
      }
    }
    return count;
  }
  
  getFutureDatesCount(dates: Set<string>): number {
    const today = new Date();
    if (this.isModifyORExtension == 'Modify'){
      today.setDate(today.getDate() + 1);
    }
    today.setHours(0, 0, 0, 0);
    let remainingDateCount = 0;
    if (dates){
      dates.forEach(dateStr => {
        const date = new Date(dateStr);
        if (date > today) {
          remainingDateCount++;
        }
      });
    }
    return remainingDateCount;
  }

  getModeSelectedCountA(mode: string): number {
    let count = 0;
    Object.keys(this.selectedDates[mode]).forEach(month => {
      count += this.selectedDates[mode][month].size;
    });
    return count;
  }

  resetAllExtensionModify(){
    if(this.modalRef)
      this.modalRef.hide();
    this.showCalendar = false;
    this.selectedDates = cloneDeep(this.selectedDatesCopy);
    this.marqueeIcon ='';
    this.regularIcon ='';
    this.marqueePluesIcon ='';
    this.monthlyIcon ='';
    this.isModifyORExtension = '';
    this.noEventIcon = "";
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
            const today = new Date();
            const todayFormatted = today.toISOString().split('T')[0];
            const filteredDates = new Set(
              [...this.selectedDates[mode][selectedmonth]].filter(date => date <= todayFormatted)
            );
            this.selectedDates[mode][selectedmonth]= filteredDates;
          }
          if (this.selectedDates[mode][this.previousMonthName]) {
            this.selectedDates[mode][this.previousMonthName].clear();
          }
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
      NoEvent: {}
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



  // onAccountSelect(event: any) {
  //   this.filterData(event.value);
  //   let number = 0;
  //   for (var mode in this.selectedDates) {
  //     if (Object.keys(this.selectedDates[mode]).length == 0) {
  //       number += 1;
  //     }
  //   }
  //   if (number == 3) {
  //     this.getAccount = event.value;
  //   } else {

  //     if (true) {
  //       this.accountChange_Approve();
  //     }
  //   }

  // }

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

  // accountChange_Approve() {
  //   this.modalRef = this.modalService.show(this.changeAccountBoxTemplate, {
  //     class: 'modal-dialog-centered',
  //   });
  // }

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
      Object.keys(this.selectedDates[mode]).forEach(month => {
        this.selectedDates[mode][month].forEach(dateString => {
          const date = new Date(dateString);
          if (this.isValidDate(date)) {
            totalDays++;
          }
        });
      });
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


