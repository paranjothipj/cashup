import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';

@Component({
  selector: 'app-sol-final-file-mid-month',
  templateUrl: './sol-final-file-mid-month.component.html',
  styleUrls: ['./sol-final-file-mid-month.component.css'],
  standalone: true,
  imports : [MatFormFieldModule, MatInputModule, MatTableModule, MatSortModule, MatPaginatorModule, MatTooltipModule,CommonModule]
})
export class SolFinalFileMidMonthComponent implements OnInit, AfterViewInit {
 
  isLoading: boolean = false;
  showData : boolean = false;
  flag : boolean = false;
  headerData: any;
  headersCount : any;
  status : any;
  displayMessage: string;
  subscription: any;
  Apidata: any;
  currentScrollTop = 0;
  columnWidths: { [key: string]: number } = {};
  ppmdisplayedColumns: string[] = [];
  ppmColumns: any;
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('soluploadRef') soluploadRefPaginator : MatPaginator;
  displayedColumns: string[] = ['month', 'quarter', 'basePack', 'basePackDescription', 'businessGroup', 'smallC', 'salesCategory','cspSegment','mrp', ];
  columnHeaders = {
    month: 'Month',
    quarter: 'Year',
    basePack: 'Basepack',
    basePackDescription: 'BP Desc',
    businessGroup: 'Business Group',
    smallC: 'Small C',
    salesCategory:'Sales Category' ,
    cspSegment: 'CSP Segment',
    mrp: 'MRP',
   
  };
  toolTipText: string = '';
  selectedQuaterData: any;
  isEnableSignOff: boolean = false;
  isUploadEnable: boolean = false;
  @ViewChild('signOffsuccessful') signOffsuccessfulTemplate: TemplateRef<any>;
  totalItems = 0;

  constructor(
    private modalService: BsModalService,
    private api_service : ApiService,
    private sharedService : ShareMethodService,
    private modalRef: BsModalRef,
    private file_download: FileDownloadService,
  ){}

  ngOnInit(): void {
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      this.flag = true; 
      this.selectedQuaterData = data;
      let pagination :any= {pageindex:'',pageSize:''};
      pagination.pageindex = this.soluploadRefPaginator.pageIndex + 1;
      pagination.pageSize= this.soluploadRefPaginator.pageSize; 
      if(data){
        this.isUploadEnable = data.enableUpload;
        if ( data.pagetitle.toLowerCase() =='solupload'|| data.pagetitle.toLowerCase() =='sol upload'){
          this.onTriggerMethod(data,pagination);   
        }
      }       
    });
    this.dataSource = new MatTableDataSource([]);    
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.sharedService.isSignedOffMethod(null);
  }

  ngAfterViewInit(): void {
    //Called after ngAfterContentInit when the component's view has been initialized. Applies to components only.
    //Add 'implements AfterViewInit' to the class.
    this.dataSource.paginator = this.soluploadRefPaginator;

  }

  onTriggerMethod(data: any,pagination) {
    this.Solupload_ApiMethod(data,pagination);    
  }

  getKeys(obj: any): string[] {
  if(obj)
    return Object.keys(obj);
  else
    return ;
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

  getYear(monthQuaterData: any) {
    const key = monthQuaterData.quarter;
    const year = key.substring(0, 2); // Extracting "24" from "24-DQ"
    const fullYear = `20${year}`; // Assuming "24" refers to the year 2024
    return fullYear;
  }

  close1() {
    this.modalRef.hide();
  }

  showSignOffConfirm(){
    this.modalRef = this.modalService.show(this.signOffsuccessfulTemplate, {
      class: 'modal-dialog-centered'
    });
    return;
  }
  promoSignOffSolUpload(){
    const year = this.getYear(this.selectedQuaterData);
    let payload = {
      emailid: localStorage.getItem('email'),
      quarter: this.selectedQuaterData.quarter,
      month: this.selectedQuaterData.month,
      promoType: 'SU',
      reqType: 'S',
      reqModule: 'SU',
      userId: localStorage.getItem('userid'),
      year:year.toString(),
      pagename : 'SU'  // Added this to show which page user is active
    };
    this.api_service.getPromoUploadedData(payload).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (response.messageCode == "200") {
          this.file_download.openSnackBar_2("SOL upload back process completed", 1);
          this.isEnableSignOff = false;
          this.sharedService.isSignedOffMethod({'module_from':'SOL Upload','isSignedOff':true});
          
        } else if (response.messageCode === '201') {
          // Handle messageCode 201
          // this.errorMessage = response.message;
          // this.modalRef = this.modalService.show(this.handel202ErrorTemplate, {
          //   class: 'modal-dialog-centered'
          // });
        } else if (response.messageCode === '202') {
          // Handle messageCode 201
          // this.errorMessage = response.message;
          // this.modalRef = this.modalService.show(this.handel202ErrorTemplate, {
          //   class: 'modal-dialog-centered'
          // });
        }
      },
      (error) => {
        // Handle error
        console.error('Request failed:', error);
        this.isLoading = false;
      }
    );

  }

  Solupload_ApiMethod(data,pagination) {
    // this.norecords = '';
     this.displayMessage = '';
     this.isLoading = true; // Start the loader before the API call
   
     if (this.flag === true) {
       this.flag = false;
   
       this.api_service.getSolUploadedData(data,pagination).subscribe(
         (response: any) => {
          //this.sharedService.isSignedOffMethod({'module_from':'SOL Upload','isSignedOff':true});
           this.isLoading = false; // Stop the loader after the data is received
           if(response.data.ppm_details?.length > 1){
              this.showData = true;
           } else {
              this.showData = false;
           }
           this.totalItems = response.data.total; 
          this.headerData = JSON.parse(response.data.summary);
          this.headersCount = JSON.parse(response.data.count);
          this.isEnableSignOff = Object.values(this.headerData).every(value => value === 1);
          if (response.data.isSOLSignedOff==1){
            this.sharedService.isSignedOffMethod({'module_from':'SOL Upload','isSignedOff':true});
            this.isEnableSignOff = false;
          }  else{
            this.sharedService.isSignedOffMethod({'module_from':'SOL Upload','isSignedOff':false});
          }     
          // this.showData = true;
           if (response.data.ppm_details){
            this.Apidata = response.data.ppm_details;
            this.dataSource.data = this.Apidata;
            this.ppmdisplayedColumns = JSON.parse(response.data.ppm_column_key);       
            this.ppmColumns = JSON.parse(response.data.ppm_column_headers);
            //this.dataSource.filterPredicate = this.customFilterPredicate();
            this.dataSource.paginator = this.soluploadRefPaginator;
            this.dataSource.sort = this.sort;
            this.soluploadRefPaginator.length = this.totalItems;
           }else{
            this.dataSource = new MatTableDataSource();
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

  getStatusIcon(status: string): string {
    if (status === 'done'){
      this.toolTipText ="SOL codes generated for BU";
    }else{
      this.toolTipText ="SOL codes pending for BU";
    }
    return status === 'done' ? 'assets/uicons/sol/statusGreen.svg' : 'assets/uicons/sol/statusRed.svg';
  }

  openUploadModal(){
   this.sharedService.callMethod();   
  }
  close() {
    this.modalRef.hide();
  }
  submitFileUpload(){

  }
 
  customFilterPredicate() {
    return (data: any, filter: string): boolean => {
      const filterArray = filter.split(',').map(f => f.trim().toLowerCase());
      return filterArray.some((filterValue: string) => {
        return this.displayedColumns.some((column: string) => {
          const columnValue = data[column];
          return columnValue !== null && columnValue !== undefined && columnValue.toString().toLowerCase().includes(filterValue);
        });
      });
    };
  }

  applyFilter(filterValue: string) {
    this.dataSource.filter = filterValue;
  }

  exportToCsv() {
    if (this.dataSource) {
      const csvData = this.convertToCSV(this.dataSource.filteredData);
      this.file_download.openSnackBar_2("SOL final file downloaded successfully", 1);
      this.downloadCSV(csvData, 'SOL_Upload_Report.csv');
    } else {
      console.error("Data source is empty or undefined.");
    }
  }

  convertToCSV(data: any[]): string {
    // const array = [this.displayedColumns, ...data.map(item => this.displayedColumns.map(col => item[col]))];
    // return array.map(row => row.join(',')).join('\n');
    const header = this.ppmdisplayedColumns.map(col => this.ppmColumns[col]).join(',');
    const rows = data.map(row => {
      return this.ppmdisplayedColumns.map(col => row[col]).join(',');
    });
    return [header, ...rows].join('\r\n');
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
  
  getPaginationData(event?: PageEvent){
    this.Solupload_ApiMethod(this.selectedQuaterData , {pageindex: event.pageIndex + 1, pageSize: event.pageSize});
  }

}