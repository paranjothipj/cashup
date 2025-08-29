import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';

@Component({
  selector: 'app-sol-upload-mid-month',
  templateUrl: './sol-upload-mid-month.component.html',
  styleUrls: ['./sol-upload-mid-month.component.css'],  
  standalone: true,
  imports : [CdkVirtualScrollViewport,ScrollingModule,MatFormFieldModule, MatInputModule, MatTableModule, MatSortModule, MatPaginatorModule, MatTooltipModule,CommonModule,MatCheckboxModule, MatMenuModule,]
})
export class SolUploadMidMonthComponent implements OnInit, AfterViewInit {
  totalItems: number = 0;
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
  showMatMenu = false;
  isFilterActive: boolean = false
  finalFilterList: any = [];
  filterText: string = '';
  searchTerms: { [key: string]: string } = {};
  selectedColumnKey: string | null = null;
  selectedValue: any = []
  filteredData: any[];
  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;
  columnWidths: { [key: string]: number } = {
    ref_code: 100,
    promotion_code: 150,
    unique_code: 150,
    account: 150,
    basepack: 200,
    basepack_desc: 200,
    bhp_tag: 100,
    duration: 100,
    event_type: 100,
    promo_apply_type: 150,
    total_promo_discount: 100,
    quantity: 100,
    budget: 100,
    ppm_status: 100,
    cashup_status: 100,
};
expandedWidths: { [key: string]: number } = {
  ref_code: 200,
  promotion_code: 200,
  unique_code: 300,
  account: 150,
  basepack: 200,
  basepack_desc: 400,
  bhp_tag: 100,
  duration: 100,
  event_type: 100,
  promo_apply_type: 150,
  total_promo_discount: 100,
  quantity: 100,
  budget: 100,
  ppm_status: 100,
  cashup_status: 100,
};
originalWidths: { [key: string]: number } = {};
  constructor(
    private modalService: BsModalService,
    private api_service : ApiService,
    private sharedService : ShareMethodService,
    private modalRef: BsModalRef,
    private file_download: FileDownloadService,
    private cdr: ChangeDetectorRef,
    private elementRef: ElementRef,
  ){}

  ngOnInit(): void {
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      this.flag = true; 
      data.pageSize =25;
      data.pageindex = 1;
      this.selectedQuaterData = data;
      if(data){
        this.isUploadEnable = data.enableUpload;
        if ( data.pagetitle.toLowerCase() =='soluploadbackmidmonth'|| data.pagetitle.toLowerCase() =='sol upload back-mid month'){
          this.onTriggerMethod(data);
          this.applyFilter([]) 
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

  onTriggerMethod(data: any) {
    this.Solupload_ApiMethod(data);    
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
    this.api_service.Signoff_mid_month_SOL(payload).subscribe(
      (response: any) => {
        this.isLoading = false;
        if (response.messageCode == "200") {
          this.file_download.openSnackBar_2("Mid Month SOL upload process completed", 1);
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

  getPaginationData(event?: PageEvent){
    this.flag = true;
    this.selectedQuaterData.pageindex =event.pageIndex+1;
    this.selectedQuaterData.pageSize =event.pageSize;
    this.Solupload_ApiMethod(this.selectedQuaterData);
  }

  Solupload_ApiMethod(data) {
    // this.norecords = '';
     this.displayMessage = '';
     this.isLoading = true; // Start the loader before the API call
   
     if (this.flag === true) {
       this.flag = false;
   
       this.api_service.getMidMonthSolUploadedDataWithPaginator(data).subscribe(
         (response: any) => {
          //this.sharedService.isSignedOffMethod({'module_from':'SOL Upload','isSignedOff':true});
           this.isLoading = false; // Stop the loader after the data is received
           if(response.data.ppm_details?.length > 0){
              this.showData = true;
           } else {
              this.showData = false;
           }
          this.headerData = JSON.parse(response.data.summary);
          this.headersCount = JSON.parse(response.data.count);
          this.isEnableSignOff = Object.values(this.headerData).every(value => value === 1);
          if (response.data.isSOLSignedOff==1){
            this.sharedService.isSignedOffMethod({'module_from':'SOL Upload','isSignedOff':true});
            this.isEnableSignOff = false;
            this.isUploadEnable = false;
          }  else{
            this.sharedService.isSignedOffMethod({'module_from':'SOL Upload','isSignedOff':false});
          }     
          // this.showData = true;
           if (response.data.ppm_details){
            this.totalItems = response.data.promo_total_records;
            this.soluploadRefPaginator.length = this.totalItems;
            this.Apidata = response.data.ppm_details;
            this.dataSource = new MatTableDataSource(this.Apidata);
            this.ppmdisplayedColumns = JSON.parse(response.data.ppm_column_key);       
            this.ppmColumns = JSON.parse(response.data.ppm_column_headers);
            //this.dataSource.filterPredicate = this.customFilterPredicate();
            //this.dataSource.paginator = this.soluploadRefPaginator;
            this.dataSource.sort = this.sort;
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

  // applyFilter(filterValue: string) {
  //   this.dataSource.filter = filterValue;
  // }

  exportToCsv() {
    if (this.dataSource) {
      this.isLoading = true;
      this.api_service.report_File_downLoad({
      "month": this.selectedQuaterData.month,
      "quarter": this.selectedQuaterData.quarter,
      "email": localStorage.getItem('email'),
      'request_type': 'SOL_UPLOAD_BACK_MID'
      }).subscribe((res: any) => {
          if (res.message_code == "200" || res.message == "File uploaded successfully") {
            let respone = res;
            var link = document.createElement("a");
            link.setAttribute('download', 'SOL_Upload_Report');
            link.href = atob(res.link);
            document.body.appendChild(link);
            link.click();
            link.remove();
            this.file_download.openSnackBar_2("Report downloaded successfully", 1);
            this.isLoading = false;
          } else {
            this.isLoading = false;
          }

        }, (error) => {
          this.isLoading = false;
        });
      // const csvData = this.convertToCSV(this.dataSource.filteredData);
      // this.file_download.openSnackBar_2("Report downloaded successfully", 1);
      // this.downloadCSV(csvData, 'SOL_Upload_Report.csv');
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
  
  getFilteredOptions(key: string): string[] {
    if(this.dataSource?.data){
      let options = this.getUniqueValues(key, this.dataSource.data); // Update to use filtered data
      options = ['All', ...options];
      const searchTerm = this.searchTerms[key] || '';
      if (!searchTerm) {
        return options;
      }
      return options.filter(option =>
        option.toString().toLowerCase().includes(searchTerm.toString().toLowerCase())
      );
    }
  }
  getUniqueValues(columnKey: string, dataSource?: any): any[] {
    const uniqueValues = [...new Set(dataSource.map(item => item[columnKey])
      .filter(value => value !== null && value !== undefined && value !== ''))];
    return uniqueValues;
  }
  onInputChange(value: string, key: string): void {
    this.searchTerms[key] = value;
  }
  applyFilter(filterValues: any[]): any[] {
    const dataSource = this.dataSource;
    this.showMatMenu = false;
    let filteredList: any[] = [];
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = '';
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
      }
    }
    this.isFilterActive = filterValues.length > 0 && filterValues.some(colEntry => 
      colEntry.values.length > 0 && 
      !(
        colEntry.values.length === 1 && colEntry.values.includes('All')
      ) && 
      colEntry.values.some(value => 
        typeof value === 'string' ? value.trim() !== '' : value !== undefined && value !== null
      )
    );
     if (!this.isFilterActive) {
      this.selectedValue = [];
      this.dataSource.filter = '';
      this.filteredData =  this.dataSource.data;
      this.finalFilterList = [];
      this.showMatMenu = true;
      this.cdr.detectChanges();
      return dataSource.data;
    }
    if (dataSource) {
      this.finalFilterList = this.selectedValue
      if (Object.keys(filterValues).length > 0) {
        dataSource.filterPredicate = (data: any, filter: string) => {
          return filterValues.every(colEntry => {
            const column = colEntry.column;
            const filterValuesForColumn = colEntry.values;
            if (filterValuesForColumn.includes('All')) {
              return true;
            }
            if (filterValuesForColumn && filterValuesForColumn.length > 0) {
              return filterValuesForColumn.some(filterValue => {
                const dataValue = data[column];
                if (typeof filterValue === 'string') {
                  return dataValue?.toString().toLowerCase() === filterValue.toLowerCase();
                } else {
                  return dataValue?.toString() === filterValue.toString();
                }
              });
            }
            return true;
          });
        };
        // Apply the filter
        dataSource.filter = 'apply_filter';
        filteredList = dataSource.filteredData;
        this.filteredData = filteredList;
        this.updateFilteredOptions(this.filteredData);
      } else {
        this.selectedValue = [];
        dataSource.filter = '';
        this.filteredData = dataSource.data;
      }
    }
    return filteredList;
  }
  updateFilteredOptions(filteredData): void {
    this.displayedColumns.forEach(value => {
      this.getUniqueValues(value, filteredData);
    });
  }
  toggleSelection(option: string, column: string): void {
    const ALL_OPTION = 'All';
    this.selectedValue = this.selectedValue || [];
    
    let selectedColumnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!selectedColumnEntry) {
      selectedColumnEntry = { column, values: [] };
      this.selectedValue.push(selectedColumnEntry);
    }
  
    if (option === ALL_OPTION) {
      selectedColumnEntry.values = [ALL_OPTION];
      this.applyFilter(this.selectedValue); 
    } else {
      const optionIndex = selectedColumnEntry.values.indexOf(option);
  
      if (optionIndex === -1) {
        selectedColumnEntry.values.push(option);
        const allIndex = selectedColumnEntry.values.indexOf(ALL_OPTION);
        if (allIndex !== -1) {
          selectedColumnEntry.values.splice(allIndex, 1);
        }
      } else {
        selectedColumnEntry.values.splice(optionIndex, 1);
      }
      if (selectedColumnEntry.values.length === 0) {
        this.selectedValue = this.selectedValue.filter(entry => entry.column !== column);
        this.applyFilter(this.selectedValue); 
      }
    }
    this.showMatMenu = true;
    this.selectedValue = this.selectedValue.map(entry => entry.column === column ? selectedColumnEntry : entry);
    this.isApplyButtonEnabled(column);
  }
    isSelected(option: string, column: string): boolean {
    const selectedColumnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!selectedColumnEntry) {
      return option === 'All'; 
    }
    return selectedColumnEntry.values.includes(option);
  }

  isAllSelected(type: any, column: string): boolean {
    const filteredOptions = this.getFilteredOptions(column);
    const columnEntry = this.selectedValue.find(entry => entry.column === column);
    if (!columnEntry || !columnEntry.values) {
      this.showMatMenu = false ;
      return false;
    }
    return columnEntry.values.length === filteredOptions.length;
  }
  applySelectedOptions(key: string, menuTrigger: MatMenuTrigger): void {
    this.applyFilter(this.selectedValue)
    menuTrigger.closeMenu();
  }
   getFilterCount(column: string): number {
    if (this.finalFilterList && this.finalFilterList.length > 0) {
      const columnEntry = this.finalFilterList.find(entry => entry.column === column);
      if (columnEntry && columnEntry.values.includes('All')) {
        return 0;
      }
      return columnEntry ? columnEntry.values.length : 0;
    } else {
      return 0;
    }
  }
  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
    const clickedInside = this.elementRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.handleOutsideClick();
    }
  }
  handleOutsideClick() {
    if (this.finalFilterList && this.finalFilterList.length > 0) {
      this.selectedValue = [...this.finalFilterList];
    } else {
      this.selectedValue = [];
      for (let key in this.searchTerms) {
        if (this.searchTerms.hasOwnProperty(key)) {
          this.searchTerms[key] = '';
        }
      }
    }
  }
 
  onMenuClose() {
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = '';
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
      }
    }
    this.showMatMenu = false;
  }
  isApplyButtonEnabled(column: string): boolean {
    const columnData = this.selectedValue.find(item => item.column === column);
    if (columnData?.values?.length > 0) {
      return true
    } else {
      return false
    }
  }
  trackByColumn(index: number, column: any): string {
    return column.key;
  }
  onResizeStart(event: MouseEvent, column: string): void {
    this.resizingColumn = column;
    this.initialX = event.clientX;
    this.initialWidth = this.columnWidths[column];
    document.addEventListener('mousemove', this.onResize.bind(this));
    document.addEventListener('mouseup', this.onResizeEnd.bind(this));
  }

  onResize(event: MouseEvent): void {
    if (this.resizingColumn && this.initialX !== null && this.initialWidth !== null) {
      const deltaX = event.clientX - this.initialX;
      this.columnWidths[this.resizingColumn] = this.initialWidth + deltaX;
    }
  }

  onResizeEnd(): void {
    this.resizingColumn = null;
    this.initialX = null;
    this.initialWidth = null;
    document.removeEventListener('mousemove', this.onResize.bind(this));
    document.removeEventListener('mouseup', this.onResizeEnd.bind(this));
  }
  isTextTruncated(text: string, columnWidth: number): boolean {
    if (!text) {
      return false;
    }
    const characterWidth = 7; // Approximate average character width in pixels
    return text.length * characterWidth > columnWidth;
  }
  getDisplayText(text: string, columnWidth: number): string {
    if (!text) {
      return '';
    }
    const characterWidth = 7; // Approximate average character width in pixels
    const maxLength = Math.floor(columnWidth / characterWidth);
    let reText = text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
    return reText.length > 15 ? reText.substring(0, 15) + '...' : reText  
  }

  onMenuOpen(): void {
    this.showMatMenu = true;
}
onResizeToggle(event:any,column: string): void {
  // If the column is expanded, restore the original width
  if (this.originalWidths[column]) {
    this.columnWidths[column] = this.originalWidths[column];
    delete this.originalWidths[column]; // Remove saved original width
  } else {
    // If the column is not expanded, save the original width and expand
    this.originalWidths[column] = this.columnWidths[column];
    this.columnWidths[column] = this.expandedWidths[column] || this.columnWidths[column];
  }
}

}
