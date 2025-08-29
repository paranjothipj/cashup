import { Component, OnInit, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommondataService } from 'src/app/services/commondata.service';
import { ApiService } from 'src/app/services/api.service';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DecimalFormatPipe } from 'src/app/services/decimal-format.pipe';
import { CommonModule } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { FormControl } from '@angular/forms';
import { MatOptionSelectionChange } from '@angular/material/core';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  selector: 'app-mrp',
  templateUrl: './mrp.component.html',
  styleUrls: ['./mrp.component.css'],
  standalone: true,
  imports: [ScrollingModule,MatCheckboxModule,MatMenuModule,MatSelectModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, MatTableModule, MatSortModule, MatPaginatorModule, MatTooltipModule, DecimalFormatPipe, CommonModule],
})
export class MrpComponent implements OnInit {
  displayMessage: any = '';
  showMatMenu = false;
  displayedColumns: string[] = ['month', 'quarter', 'basePack', 'basePackDescription', 'businessGroup', 'smallC', 'salesCategory', 'cspSegment', 'mrp',];
  breadCrumbItems: Array<{}>;
  isLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  Apidata: any;
  receivedData: any;
  flag: boolean = true;
  currentScrollTop = 0;
  columnHeaders = {
    month: 'Month',
    quarter: 'Year',
    basePack: 'Basepack',
    basePackDescription: 'BP Desc',
    businessGroup: 'Business Group',
    smallC: 'Small C',
    salesCategory: 'Sales Category',
    cspSegment: 'CSP Segment',
    mrp: 'MRP',

  };
  columnWidths: { [key: string]: number } = {
    month: 100,
    quarter: 100,
    basePack: 150,
    basePackDescription: 200,
    businessGroup: 150,
    smallC: 100,
    salesCategory: 150,
    cspSegment: 150,
    mrp: 100,
  };
  expandedWidths: { [key: string]: number } = {
    month: 120,
    quarter: 120,
    basePack: 200,
    basePackDescription: 300,
    businessGroup: 250,
    smallC: 150,
    salesCategory: 250,
    cspSegment: 250,
    mrp: 150,
  };
  originalWidths: { [key: string]: number } = {};
  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('tableContainer') tableContainer: ElementRef;
  public isCollapsed = true;
  subscription: any;
  canCreate: boolean = false;
  canApprove: boolean = false;
  showUpload_Button: any;
  norecords: any;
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
    @ViewChild('textWidthMeasurer', { static: true }) textWidthMeasurer: ElementRef;
    @ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;
    @ViewChild('virtualScrollWrapper', { read: ElementRef }) virtualScrollWrapper: ElementRef;


  constructor(private elementRef: ElementRef, private api_service: ApiService, public tbdata: CommondataService, private sharedService: ShareMethodService,
    private file_download: FileDownloadService, private cdRef: ChangeDetectorRef
  ) {

  }

  ngOnInit() {
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data){      
      this.isUploadEnabled = data.enableUpload;
      this.onTriggerMethod(data);
      this.applyFilter([])
      this.flag = true;
      }
    });
    this.dataSource = new MatTableDataSource([]);
    this.checkCreatePermissions();
    this.tbdata.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    })
  }

  openUploadModal(currentPage: any) {
    this.sharedService.callMethod();
  }

  checkCreatePermissions() {
    this.canCreate = this.api_service.getUserPemission('102', 'cancreate');
    this.canApprove = this.api_service.getUserPemission('102', 'canview');
    console.log(this.canApprove);
    console.log(this.canCreate);
  }

  waiting : any;
  ApiMethod(data) {
    // this.norecords = '';
    this.displayMessage = '';
    this.isLoading = true; // Start the loader before the API call

    if (this.flag === true && (data.pagetitle === 'MRP' || data.pagetitle === '')) {
      this.flag = false;

      this.api_service.method_mrp(data).subscribe(
        (response: any) => {
          //this.isLoading = false; // Stop the loader after the data is received

          // if (response.data.data == null || response.data.data === undefined) {
          //   this.norecords = 'No records to show';
          // }
          if(response.message == 'No data found'){
            this.dataSource = new MatTableDataSource();
            this.displayMessage = response.message;
            setTimeout(()=> {
              if(response.data.data == null){
                this.isLoading = false;
              } 
            }, 500)

            //this.isLoading = false;
          }
          if(response.message === 'Success'){
            this.waiting = 'completed'
            if(response.data.data == null){
              this.dataSource = new MatTableDataSource([]);
            } else {
              this.displayMessage = '';
              this.Apidata = response.data.data;
              this.dataSource.data = this.Apidata;
              this.dataSource.filterPredicate = this.customFilterPredicate();
              this.dataSource.paginator = this.paginator;
              this.dataSource.sort = this.sort;
              this.showMatMenu = true;
              this.isLoading = false;
            }
             return;
          } 

          // if (response.messageCode === '202' || response.data.data == null) {
          //   this.displayMessage = response.message;
          //   this.dataSource = new MatTableDataSource();
          //   return;
          // }
          // console.log(response);
          // this.Apidata = response.data.data;
          // this.dataSource.data = this.Apidata;
          // this.dataSource.filterPredicate = this.customFilterPredicate();
          // this.dataSource.paginator = this.paginator;
          // this.dataSource.sort = this.sort;
          // this.showMatMenu = true;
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



  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onTriggerMethod(data: any) {
    this.ApiMethod(data);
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

  exportToCsv() {
    if (this.dataSource) {
      const csvData = this.convertToCSV(this.dataSource.filteredData);
      this.downloadCSV(csvData, 'MRP_Report.csv');
      this.file_download.openSnackBar_2("Report downloaded successfully", 1);
    } else {
      console.error("Data source is empty or undefined.");
    }
  }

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
    return text.length > maxLength ? text.substring(0, maxLength - 3) + '...' : text;
  }
  getFilteredOptions(key: string): string[] {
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
 
  onMenuOpen(): void {
    this.showMatMenu = true;
}
}