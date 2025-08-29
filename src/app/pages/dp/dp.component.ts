import { Component, OnInit, ViewChildren, QueryList, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { debounceTime, distinctUntilChanged, Observable } from 'rxjs';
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
import { PageEvent } from '@angular/material/paginator';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ENTER, COMMA } from '@angular/cdk/keycodes';
import { MatOptionSelectionChange } from '@angular/material/core';
import { NgIf } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { ScrollingModule,CdkVirtualScrollViewport } from '@angular/cdk/scrolling';


@Component({
  selector: 'app-dp',
  templateUrl: './dp.component.html',
  styleUrls: ['./dp.component.css'],
  standalone: true,
  imports: [CdkVirtualScrollViewport,ScrollingModule,MatCheckboxModule, MatMenuModule, MatAutocompleteModule, MatSelectModule, MatFormFieldModule, NgIf, ReactiveFormsModule, FormsModule, MatProgressSpinnerModule, MatInputModule, MatTableModule, MatSortModule, MatPaginatorModule, MatTooltipModule, CommonModule],
})

export class DpComponent implements OnInit {
  displayMessage: any = 'Upload DP list for this quarter';
  dataSource: MatTableDataSource<any>;
  displayedColumns: string[] = [
    'monthYear',
    'quarter',
    'basepack',
    'basepackDesc',
    'businessUnit',
    'smallC',
    'cspBuSegment',
    'modiCustomer',
    'account',
    'volume',
    'value'
  ];
  Apidata: any;
  receivedData: any;
  flag: boolean = true;
  currentScrollTop = 0;
  isCollapsed = true;
  subscription: any;
  isLoading: boolean = false;
  dpPageData; any;

  columnHeaders = {
    monthYear: 'Month-Year',
    quarter: 'Quarter',
    basepack: 'Basepack',
    basepackDesc: 'BP Desc',
    businessUnit: 'Business Unit',
    smallC: 'Small C',
    cspBuSegment: 'CSP BU Segment',
    modiCustomer: 'Modi Customer',
    account: 'Account',
    volume: 'Volume',
    value: 'Value'
  };
  columnWidths: { [key: string]: number } = {
    monthYear: 150,
    quarter: 100,
    basepack: 100,
    basepackDesc: 150,
    businessUnit: 150,
    smallC: 100,
    cspBuSegment: 100,
    modiCustomer: 150,
    account: 150,
    volume: 150,
    value: 150
  };
  expandedWidths: { [key: string]: number } = {
    monthYear: 150,
    quarter: 100,
    basepack: 100,
    basepackDesc: 400,
    businessUnit: 200,
    smallC: 200,
    cspBuSegment: 200,
    modiCustomer: 200,
    account: 200,
    volume: 200,
    value: 200
  };
  totalItems = 0;
  canCreate: any;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('tableContainer') tableContainer: ElementRef;
  showUpload_Button: any;
  searchField: FormControl;
  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;
  selectedValues: { [key: string]: string[] } = {};
  myControl = new FormControl();
  separatorKeysCodes: number[] = [ENTER, COMMA];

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
  showMatMenu = false;
  originalWidths: { [key: string]: number } = {};
  constructor(private api_service: ApiService, private sharedService: ShareMethodService, private commonshared: CommondataService, private file_download: FileDownloadService, private cdRef: ChangeDetectorRef, private elementRef: ElementRef,) { }

  ngOnInit() {
    this.checkCreatePermissions();
    this.searchField = new FormControl();
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data) {
        this.dpPageData = data;
        this.onTriggerMethod(data);
        this.applyFilter([])
        this.flag = true;
      }
    });
    this.dataSource = new MatTableDataSource([]);
    // this.dataSource.paginator = this.paginator;
    // this.ApiMethod({ pagetitle: 'DP' });
    //this.canCreate = localStorage.getItem('canCreate');
    //this.showUpload_Button = this.commonshared.getStorage('showUpload_Button');
    this.commonshared.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    });
    // if (this.paginator){
    //   this.paginator.page.subscribe(() => this.ApiMethod({ pagetitle: 'DP',pageindex:this.paginator.pageIndex,pageSize :this.paginator.pageSize }));
    // }
  }
  getServerData(event?: PageEvent) {
    this.flag = true;
    this.ApiMethod({ pagetitle: 'DP', quarter: this.dpPageData.quarter, month: this.dpPageData.month, pageindex: event.pageIndex + 1, pageSize: event.pageSize });

  }
  ngAfterViewInit() {

  }

  CanCreate : boolean = false;
  CanApprove: boolean = false;
  CanView: boolean = false;
  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('103', 'cancreate');
    this.CanApprove = this.api_service.getUserPemission('103', 'canapprove');
    this.CanView = this.api_service.getUserPemission('103', 'canview');
    //console.log("can Create=",this.CanCreate, "Can Approve=", this.CanApprove, "Can View= ", this.CanView);
  }

  openUploadModal(currentPage: any){
    this.sharedService.callMethod();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onTriggerMethod(data: any) {
    if (data.pagetitle.toLowerCase() == 'dp') {
      this.flag = true;
      if (this.paginator)
        this.ApiMethod({ quarter: data.quarter, month: data.month, pagetitle: 'DP', pageindex: this.paginator.pageIndex, pageSize: this.paginator.pageSize });
      else
        this.ApiMethod({ quarter: data.quarter, month: data.month, pagetitle: 'DP', pageindex: 0, pageSize: 25 });
      // this.ApiMethod(data);
    }

  }

  ApiMethod(data) {
    this.isLoading = true;
    if (this.flag && (data.pagetitle === "DP" || data.pagetitle === '')) {
      this.flag = false;
      this.displayMessage = '';
      this.api_service.method_dp_paginator(data).subscribe(
        (response: any) => {
          this.isLoading = false;
          if (response['messageCode'] === '202' || response['data'] == null) {
            // Display the message in the UI
            this.displayMessage = response['message'];
            return;
          }
          this.displayMessage = '';
          if (response.messageCode == '200') {
            this.dataSource.data = response.data.dp;
            this.totalItems = response.data.total;
            this.paginator.length = this.totalItems;
            this.displayMessage = '';
            this.showMatMenu = true
          }
          if (response.messageCode !== '200') {
            this.dataSource.data = [];
            this.dataSource.filterPredicate = this.customFilterPredicate();
            this.dataSource.paginator = this.paginator;
            this.dataSource.sort = this.sort;
          }

        },
        (error) => {
          this.isLoading = false;
          this.dataSource.data = [];
          this.dataSource.filterPredicate = this.customFilterPredicate();
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;

        }

      );
      // this.api_service.method_dp(data).subscribe(
      //   (response: any) => {
      //     if (response['messageCode'] === '202' || response['data'] == null) {
      //       // Display the message in the UI
      //       this.displayMessage = response['message'];
      //       return;
      //     }
      //     this.displayMessage = '';
      //     if(response.messageCode == '200')
      //       {
      //         this.Apidata = response.data.dp;
      //         this.dataSource.data = this.Apidata;
      //         this.dataSource.filterPredicate = this.customFilterPredicate();
      //         this.dataSource.paginator = this.paginator;
      //         this.dataSource.sort = this.sort;          
      //       }
      //       if(response.messageCode !== '200')
      //         {
      //           this.dataSource.data = [];
      //           this.dataSource.filterPredicate = this.customFilterPredicate();
      //           this.dataSource.paginator = this.paginator;
      //           this.dataSource.sort = this.sort;            
      //         }
      //       this.isLoading = false;
      //   },
      //   (error) => {
      //     console.error('API Error:', error);
      //     this.isLoading = false;
      //     this.dataSource.data = [];
      //     this.dataSource.filterPredicate = this.customFilterPredicate();
      //     this.dataSource.paginator = this.paginator;
      //     this.dataSource.sort = this.sort;

      //   }
      // );
    } else {
      this.isLoading = false;
    }
  }

  // customFilterPredicate() {
  //   return (data: any, filter: string): boolean => {
  //     const filterArray = JSON.parse(filter);
  //     return filterArray.every((filterValue: string) => {
  //       return this.displayedColumns.some((column: string) => {
  //         const columnValue = data[column];
  //         return columnValue !== null && columnValue !== undefined && columnValue.toString().toLowerCase().includes(filterValue);
  //       });
  //     });
  //   };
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

  // applyFilter(filterValue: string) {
  //  this.searchField.valueChanges.pipe(debounceTime(2000),
  //     distinctUntilChanged()
  //   ).subscribe(term => {  
  //      this.ApiMethod({pagetitle: 'DP',filter:this.searchField.value,quarter:this.dpPageData.quarter,month:this.dpPageData.month,pageindex: this.paginator.pageIndex+1,pageSize: this.paginator.pageSize})
  //       this.dataSource.filter = this.searchField.value;
  //     });
  // }
  exportToCsv() {
    this.isLoading = true;
    this.api_service.report_File_downLoad({
      "month": this.dpPageData.month,
      "quarter": this.dpPageData.quarter,
      "email": localStorage.getItem('email'),
      'request_type': 'DP'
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
    // if (this.dataSource) {
    //   // const csvData = this.convertToCSV(this.dataSource.filteredData);
    //   const csvData = this.convertToCSV(this.dataSource.filteredData);      
    //   this.downloadCSV(csvData, 'DP_Report.csv');      
    //   this.dataSource.filteredData = this.dataSource.filteredData.map(row => {
    //     row.value =  row.value/100000;
    //     row.volume =  row.volume/100000;
    //     return row;
    //   });
    // } else {
    //   console.error("Data source is empty or undefined.");
    // }
  }

  convertToCSV(data: any[]): string {
    const header = this.displayedColumns.map(col => this.columnHeaders[col]).join(',');
    const rows = data.map(row => {
      row.value = row.value * 100000;
      row.volume = row.volume * 100000;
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
}