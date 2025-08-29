import { Component, OnInit, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommondataService } from 'src/app/services/commondata.service';
import { ApiService } from 'src/app/services/api.service';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ENTER, COMMA } from '@angular/cdk/keycodes';
import { FormControl } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule, NgIf } from '@angular/common';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { ScrollingModule,CdkVirtualScrollViewport } from '@angular/cdk/scrolling';


@Component({
  selector: 'app-bhp',
  templateUrl: './bhp.component.html',
  styleUrls: ['./bhp.component.css'],
  standalone: true,
  imports: [CdkVirtualScrollViewport,ScrollingModule,MatCheckboxModule, MatMenuModule, MatAutocompleteModule, MatSelectModule, MatFormFieldModule, MatInputModule, NgIf, MatProgressSpinnerModule, MatTableModule, MatSortModule, MatPaginatorModule, MatTooltipModule, CommonModule],
})
export class BhpComponent implements OnInit {
  CanCreate: boolean = false;
  CanApprove: boolean = false;
  displayedColumns: string[] = ['customer_name', 'basepack', 'basepack_desc', 'business_unit', 'sub_category', 'csp_segment', 'quarter', 'month', 'year'];
  breadCrumbItems: Array<{}>;
  isLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  Apidata: any;
  receivedData: any;
  flag: boolean = true;
  currentScrollTop = 0;
  userRollId: string;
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

  };
  columnWidths: { [key: string]: number } = {
    customer_name: 150,
    basepack: 150,
    basepack_desc: 200,
    business_unit: 150,
    sub_category: 100,
    csp_segment: 150,
    quarter: 100,
    month: 100,
    year: 100,
  };

  expandedWidths: { [key: string]: number } = {
    customer_name: 170,
    basepack: 170,
    basepack_desc: 400,
    business_unit: 200,
    sub_category: 150,
    csp_segment: 200,
    quarter: 150,
    month: 150,
    year: 150,
  };

  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('tableContainer') tableContainer: ElementRef;
  public isCollapsed = true;
  subscription: any;
  showUpload_Button: any;
  defaultMessage_whenUpload: string = "";
  selectedValues: { [key: string]: string[] } = {};
  myControl = new FormControl();
  separatorKeysCodes: number[] = [ENTER, COMMA];
  isUploadEnabled: boolean = false;

  selectedValue: any = []
  filteredData: any[];
  isFilterActive: boolean = false;
  finalFilterList: any = [];
  isFilterVisible = {
    month: false,
    quarter: false,
    basePack: false,
    basePackDescription: false,
    businessGroup: false,
    smallC: false,
    salesCategory: false,
    cspSegment: false,
    mrp: false
  };
  filterText: string = '';
  searchTerms: { [key: string]: string } = {};
  subscription_For_BHP_Quarter : any;
  messageFromTopbara : string ='';
  selectedQtr:string='';
  showMatMenu = false;
  originalWidths: { [key: string]: number } = {};
  totalItems: any;
  data: any;

  constructor(private api_service: ApiService, private tbdata: CommondataService, private sharedService: ShareMethodService,
    private file_download: FileDownloadService, private elementRef: ElementRef, private cdRef: ChangeDetectorRef){
      
    }
 
  ngOnInit() {
    //this.setquarter_Month('bhp');
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if(data){
        this.data = data
        this.setquarter_Month('bhp');
        this.selectedQtr = data.quarter
        this.isUploadEnabled = data.enableUpload;
        let pagination :any= {pageindex:'',pageSize:''};
        pagination.pageindex = this.paginator?.pageIndex?this.paginator?.pageIndex + 1: 1;
        pagination.pageSize= this.paginator?.pageSize? this.paginator?.pageSize:25;
        this.flag = true;
        this.onTriggerMethod(data,pagination);
        this.applyFilter([]);
        
      }

    });
    //this.showUpload_Button = this.tbdata.getStorage('showUpload_Button');
    this.tbdata.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    })
    this.userRollId =localStorage.getItem('roleid');
    this.subscription_For_BHP_Quarter = this.sharedService.res_uploaded_Quarter$.subscribe((data:any) => {
      // this.messageFromTopbara = data;
      if(data.pending){
        this.messageFromTopbara = data.pending;
      }
   });
  }

  openUploadModal(currentPage: any) {
    this.sharedService.callMethod();
  }

  setquarter_Month(data: any) {
    this.api_service.callDynamicMethodView(data).subscribe((response) => {
      this.defaultMessage_whenUpload = response.user_message;
      if (response.user_message.length > 0) {
        this.defaultMessage_whenUpload = response.user_message;
        //this.isPendingforApproval 
     }
     if(response.pending == this.selectedQtr){
      this.messageFromTopbara = response.pending;
    }else {
      this.messageFromTopbara = "";
    }
    })
  }
  displayMessage: string = '';
  ApiMethod(data,pagination) {
    this.isLoading = true;
    data.requestType = 'A';
    if (this.flag == true && (data.pagetitle == "BHP" || data.pagetitle == '')) {
      this.flag = false;
      this.displayMessage = '';
      this.api_service.method_bhp(data,pagination).subscribe(
        (response:any) => {
          // this.tableData = response;          
          this.isLoading = false;
          if (response['messageCode'] === '202' || response['data'] == null) {
            // Display the message in the UI
            this.displayMessage = response['message'];
            // if(!data.enableUpload){
            //   this.displayMessage = "No records to show";
            // }             
            return;
          }
          this.displayMessage = '';
          this.Apidata = (response['data']['bhp_details']);
          this.dataSource = new MatTableDataSource(this.Apidata);
          this.totalItems = response.data.total;
          this.dataSource.filterPredicate = this.customFilterPredicate();
          this.paginator.length = this.totalItems;
          // setTimeout(() => {
          //   this.dataSource.paginator = this.paginator;
          // }, 2000);
          this.dataSource.sort = this.sort;
          this.showMatMenu = true
        },
        (error) => {
          // Handle login error
          console.error('BHP API Failed:', error);
          this.isLoading = false;
        }
      );
    } else {
      this.isLoading = false;
    }
    this.checkCreatePermissions();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('101', 'cancreate');
    this.CanApprove = this.api_service.getUserPemission('101', 'canapprove');
  }

  onTriggerMethod(data: any,pagination) {
    this.ApiMethod(data,pagination);
  }

  // applyFilter(event: Event) {
  //   const filterValue = (event.target as HTMLInputElement).value;
  //   this.dataSource.filter = filterValue.trim().toLowerCase();

  //   if (this.dataSource.paginator) {
  //     this.dataSource.paginator.firstPage();
  //   }
  // }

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

  exportToCsv() {
    this.isLoading = true;
    this.api_service.report_File_downLoad({
      "month": this.data.month,
      "quarter": this.data.quarter,
      "email": localStorage.getItem('email'),
      'request_type': 'BHP'
    }).subscribe((res: any) => {
      if (res.message_code == "200" || res.message == "File uploaded successfully") {
        let respone = res;
        var link = document.createElement("a");
        link.setAttribute('download', 'dpReports');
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
   
  }

  // convertToCSV(data: any[]): string {
  //   const array = [this.displayedColumns, ...data.map(item => this.displayedColumns.map(col => item[col]))];
  //   return array.map(row => row.join(',')).join('\n');
  // }

  convertToCSV(data: any[]): string {
    // const array = [this.displayedColumns, ...data.map(item => this.displayedColumns.map(col => item[col]))];
    // return array.map(row => row.join(',')).join('\n');
    const header = this.displayedColumns.map(col => this.columnHeaders[col]).join(',');
    const rows = data.map(row => {
      return this.displayedColumns.map(col => row[col]).join(',');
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

  onPageChange(event: any) {
    // Store the current scroll position
    this.currentScrollTop = this.tableContainer.nativeElement.scrollTop;

    // Delay setting the scroll position to allow the table to update
    setTimeout(() => {
      this.tableContainer.nativeElement.scrollTop = this.currentScrollTop;
    }, 0);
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
    return text.length > maxLength ? text.substring(0, 15) + '...' : text;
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
      );    }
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

    if (!this.dataSource || !this.dataSource.data) {
      console.error('dataSource is not initialized or has no data');
      return;
    }

    const dataSource = this.dataSource;
    this.showMatMenu = false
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
      dataSource.filter = '';
      this.filteredData = dataSource.data;
      this.finalFilterList = [];
      this.showMatMenu = true;
      this.cdRef.detectChanges();
      return dataSource.data;
    }
    if (dataSource) {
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
    this.finalFilterList = this.selectedValue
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

  isAllSelected(column: string): boolean {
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
  getPaginationData(event?: PageEvent){
    this.flag = true;
    this.ApiMethod(this.data , {pageindex: event.pageIndex + 1, pageSize: event.pageSize});
  }

}