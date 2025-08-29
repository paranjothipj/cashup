import { ENTER, COMMA } from '@angular/cdk/keycodes';
import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { environment } from 'src/environments/environment';
import { BsModalRef, BsModalService } from "ngx-bootstrap/modal";

@Component({
  selector: 'app-promo-quantity-grid-mid-month',
  templateUrl: './promo-quantity-grid-mid-month.component.html',
  styleUrls: ['./promo-quantity-grid-mid-month.component.css'],
  standalone: true,
  imports: [CdkVirtualScrollViewport,ScrollingModule,MatCheckboxModule, MatMenuModule, MatAutocompleteModule, MatSelectModule, CommonModule, MatTableModule, MatTabsModule, MatFormFieldModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, FormsModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule, MatPaginatorModule]
})
export class PromoQuantityGridMidMonthComponent implements OnInit, OnDestroy,AfterViewInit{
  subscription: any;
  monthQuaterData: any;
  defaultMessage_whenUpload: any;
  QuarterMonth: any;
  quarters: string[];
  uploadableEnable: any;
  uploadableQuarter: string[];
  uploadableMonths: unknown;
  CanCreate: any;
  isDownloadTemp: boolean;
  isUploadFile: boolean;
  dataSource: any;
  baseUrl = environment.baseUrl;
  fullResponseData: any;
  fullColumns: any[] = [];
  fullDisplayedColumns: string[] = [];
  fullDataSource:MatTableDataSource<any>;
  @ViewChild('PromoQtypaginator') PromoQtypaginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  showUploadButton: any;
  isSignedOff: any;
  fullFixedColumns: any;
  fullScrollableColumns: any;
  fullFixedColumnsKeys: any;
  singlesFixedColumns: any;
  fullScrollableColumnsKeys: any;
  displayedData: any;
  columnWidths: { [key: string]: number } = {
    promo_type: 100,
    ref_code: 120,
    customer_code: 150,
    account: 120,
    basepack: 100,
    basepack_desc: 200,
    business_unit: 150,
    small_c: 120,
    brand_desc: 150,
    brand_code: 120,
    csp_bu_segment: 150,
    min_price_band: 120,
    tag: 150,
    dates: 120,
    duration: 150,
    promo_apply_type: 150,
    event_type: 120,
    promo_discount: 150,
    ld_promo_discount: 150,
    additional_promo_discount: 150,
    total_promo_discount: 150,
    quantity: 120,
    mrp: 120,
    budget: 150,
    total_value: 150,
    bhp_tag: 120,
    coe_reco_qty: 150,
    promo_desc: 200,
    quarter: 120,
    month: 120,
    remarks: 200
  };
  expandedWidths: { [key: string]: number } = {
    promo_type: 150,
    ref_code: 200,
    customer_code: 150,
    account: 120,
    basepack: 150,
    basepack_desc: 450,
    business_unit: 250,
    small_c: 220,
    brand_desc: 350,
    brand_code: 120,
    csp_bu_segment: 150,
    min_price_band: 120,
    tag: 150,
    dates: 120,
    duration: 150,
    promo_apply_type: 150,
    event_type: 120,
    promo_discount: 150,
    ld_promo_discount: 150,
    additional_promo_discount: 150,
    total_promo_discount: 150,
    quantity: 120,
    mrp: 120,
    budget: 150,
    total_value: 150,
    bhp_tag: 120,
    coe_reco_qty: 150,
    promo_desc: 300,
    quarter: 120,
    month: 120,
    remarks: 200
  };
  originalWidths: { [key: string]: number } = {};
  fullDisplayName: any;
  isLoading: boolean = false;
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
  filterText: string = '';
  searchTerms: { [key: string]: string } = {};
  selectedColumnKey: string | null = null;
  showMatMenu = false; 
  showSignoff : boolean = false;  
  apiResponse: any;
  flag: boolean = true;
  displayMessage: string = "";
  @ViewChild('uploadingAnotherFile') uploadingAnotherFileTemplate: TemplateRef<any>;
  @ViewChild('sendingForSignOff') sendingForSignOffTemplate: TemplateRef<any>;
  @ViewChild('ConfirmSignOff') ConfirmSignOffTemplate: TemplateRef<any>;
  @ViewChild('breachesOnSmallCPopUp') breachesOnSmallCPopUp: TemplateRef<any>;
  @ViewChild('successSignOff') successSignOff: TemplateRef<any>;
  @ViewChild('successSignOffWithoutBreach') successSignOffWithoutBreach: TemplateRef<any>;
  modalRef: BsModalRef;
  cut_off_date: any = "";
  SingOffed_month : any;
  isDisableduploadbtn: boolean = true;
  listOfSmallC: any;
  totalItems: 0;
  constructor(private router: Router, private api_service: ApiService, private sharedService: ShareMethodService,
    private commonData_Service: CommondataService,private http: HttpClient,private elementRef: ElementRef,
    private cdRef: ChangeDetectorRef,private file_download: FileDownloadService,
    private modalService: BsModalService,
       ) {}

      
    ngOnInit() {
      this.api_service.register_midmonthqtyComponent(this);
      this.setquarter_Month('midmonthquantity');
      this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
        if (this.PromoQtypaginator){
          if (data&&(data.pagetitle=='Promo qty grid-Mid month' ||data.pagetitle=='MIDMONTHQUANTITY')) {
            this.monthQuaterData = data;
            this.monthQuaterData.pageSize =25;
            this.monthQuaterData.pageindex = 1;
            this.flag = true;
            this.showUploadButton = this.api_service.getUserPemission('111', 'cancreate');;
            this.isDisableduploadbtn = this.monthQuaterData.enableUpload;
            this.getConsolidatedPromoData(data, 'V', 'ALL');
          }
        }
       
      }); 
      this.fullDataSource = new MatTableDataSource([]); 
    }
    closeAndRecall(){
      this.getConsolidatedPromoData(this.monthQuaterData, 'V', 'ALL');
      this.modalRef.hide();
    }
    openUploadModal(){
      this.sharedService.callMethod();   
     }
     close() {
       this.modalRef.hide();
     }
     getYear(monthQuaterData: any) {
      const key = monthQuaterData.quarter;
      const year = key.substring(0, 2); // Extracting "24" from "24-DQ"
      const fullYear = `20${year}`; // Assuming "24" refers to the year 2024
      return fullYear;
    }
    
    ngAfterViewInit() {
      this.fullDataSource.paginator = this.PromoQtypaginator;
      this.cdRef.detectChanges();      
      //this.paginator.length = this.totalItems;  
      document.addEventListener('click', (event: MouseEvent) => {
        const targetElement = event.target as HTMLElement;
      const elementType = targetElement.tagName;
      if (elementType=='MODAL-CONTAINER'){
        this.closeDRemove();
      }
      });
    }

    getPaginationData(event?: PageEvent){
      this.flag = true;
      this.monthQuaterData.pageindex =event.pageIndex+1;
      this.monthQuaterData.pageSize =event.pageSize;
      this.getConsolidatedPromoData(this.monthQuaterData , 'V','ALL');
    }
     async getConsolidatedPromoData(data: any, type: string, action: string) {
      this.fullDataSource = new MatTableDataSource();
        let promoType = action;
        let reqType = type;
        let payload = {
          email_Id: localStorage.getItem('email'),
          quarter: data.quarter,
          month: data.month,
          promoType: promoType,
          reqType: reqType,
          reqModule: 'QU',
          pageindex: data.pageindex,
          pageSize:data.pageSize,
          pagename: 'PQG',
          pagetitle: data.pagetitle // Added this to show which page user is active
        }
        this.isLoading = true;
        await this.api_service.getMidMonthPromoUploadedDataWithPaginator(payload).subscribe(
          (response: any) => {
            this.isLoading = false;
            if (response.messageCode == "200") {              
              this.apiResponse = response.data;
              this.isSignedOff = response.data.MidMonthQtySignedOff;
              this.totalItems = response.data.total;
              if (this.isSignedOff ==2){
                this.isDisableduploadbtn = false;
              }
              if (response.data.MidMonthQtySignedOff==1||response.data.MidMonthQtySignedOff==2){
                this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff': true}); 
              }  else { 
                this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff':false,'dataAvail': true});
              }
              if (response.data && response.data!=null&&response.data.details!=null && response.data.column_key && response.data.column_names) {
                //this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff':false,'dataAvail': true});
                
                if (response.data.list_of_smallc!=null &&response.data.list_of_smallc!='')
                  this.listOfSmallC = Array.from(new Set(response.data.list_of_smallc.split(",")));
                else
                  this.listOfSmallC = [];  
                this.fullDataSource = new MatTableDataSource(response.data.details);
                this.PromoQtypaginator.length = this.totalItems;
                //this.fullDataSource.paginator = this.PromoQtypaginator;
                this.cdRef.detectChanges();
                  //this.fullDataSource.sort = this.sort;             
                this.setupTableData(response.data);
              } else {
                this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff':false,'dataAvail': false});
                this.fullResponseData = [];
                this.isSignedOff = 1;
                this.fullDataSource = new MatTableDataSource();
               // this.fullDataSource.paginator = this.PromoQtypaginator;               
              }
            } else if (response.messageCode === '201') {
              this.fullResponseData = [];
              this.fullDataSource = new MatTableDataSource();
             // this.fullDataSource.paginator = this.PromoQtypaginator;
            }
          },
          (error) => {
            // Handle error
            this.fullResponseData = [];
            this.fullDataSource = new MatTableDataSource();
            this.fullDataSource.paginator = this.PromoQtypaginator;
            console.error('Request failed:', error);
          }
        );
      }
      setupTableData(data: any) {
        if (!data || !data.details || !data.column_key || !data.column_names) {
          return;
        }
        try {
          let columnKeys = JSON.parse(data.column_key);
          let columnNames = JSON.parse(data.column_names);
          let fixedColumnKeys = [
            'promo_type', 'is_mid_month','old_ref_code','ref_code', 'account', 'basepack', 'basepack_desc',
            'mrp'
          ];
    
          let displayedColumns = columnKeys.map((key: string) => ({
            key: key,
            displayName: columnNames[key] || key,
            isFixed: fixedColumnKeys.includes(key)
          }));
          this.fullDisplayName = displayedColumns
          const columnsToRemove = ['additional_promo_discount'];
          if (data.details){
            this.fullResponseData = (data.details);            
            this.fullFixedColumns = displayedColumns.filter(col => col.isFixed);
            this.fullScrollableColumns = displayedColumns.filter(col => !col.isFixed && !columnsToRemove.includes(col.key));
            this.fullFixedColumnsKeys = this.fullFixedColumns.map(col => col.key);
            this.fullScrollableColumnsKeys = this.fullScrollableColumns.map(col => col.key);
            // this.fullDataSource = new MatTableDataSource(this.fullResponseData);
            // this.fullDataSource.paginator = this.paginator;
            // this.paginator.length = this.totalItems;
            // this.fullDataSource.sort = this.sort;
          } else{
            this.fullResponseData = [];
            this.fullDataSource = new MatTableDataSource();
          }
        } catch (error) {
          console.error("Error", error.message);
        }
      }
      customFilterPredicate(): any {
        throw new Error('Method not implemented.');
      }
      setquarter_Month(data: any) {
        this.api_service.callDynamicMethodView(data).subscribe(
          (response) => {
            if (response.user_message.length > 0) {
              this.defaultMessage_whenUpload = response.user_message;
            }
            this.QuarterMonth = response;
            this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message');
            this.commonData_Service.setStorage('quarter', Object.keys(response.enable)[0]);
            this.setupUploadableMonths(response);
          },
          (error) => {
            console.error('Error fetching data:', error);
          }
        );
        this.checkCreatePermissions();
      }
      setupUploadableMonths(response: any) {
        if (response.upload_option == 'enable') {
          this.uploadableEnable = response.enable;
          this.uploadableQuarter = Object.keys(response.enable);
          this.uploadableMonths = Object.values(response.enable)[0];
    
        }
      }
      checkCreatePermissions() {
        this.CanCreate = this.api_service.getUserPemission('111', 'cancreate');
        this.isDownloadTemp = this.CanCreate == 1;
        this.isUploadFile = this.CanCreate == 1;
      }
    
    
      exportToCsv() {
        if (this.fullDataSource) {
          this.isLoading = true;
        this.api_service.report_File_downLoad({
        "month": this.monthQuaterData.month,
        "quarter": this.monthQuaterData.quarter,
        "email": localStorage.getItem('email'),
        'request_type': 'PROMO_QTY_GRID_MID'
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
          // const csvData = this.convertToCSV(this.fullDataSource.filteredData);
          // this.downloadCSV(csvData, 'Promo-Data.csv');
        } else {
          console.error("Data source is empty or undefined.");
        }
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
    
      convertToCSV(data): any {
        let columns: string[] = [];
        let displayNames: Item[] ;
        //let displayNames: { [key: string]: string } = {};
        columns = [...this.fullFixedColumnsKeys, ...this.fullScrollableColumnsKeys];
        displayNames = this.fullDisplayName // Assuming this is your mapping
        // Create CSV headers
       // const headers = this.fullDisplayName.map(item => item.displayName);
       const headers = columns
        .map(key => {
          const item = displayNames.find(d => d.key === key); // Find the matching item by 'key'
          return item ? item.displayName : null; // Return displayName or null if not found
        })
        .filter(displayName => displayName !== null);
        // Convert data to CSV
        const csvRows = [];
        csvRows.push(headers.join(',')); // Add headers row
    
        for (const row of data) {
          const values = columns.map(key => {
            let value = row[key] !== undefined && row[key] !== null ? row[key] : '';
            // If value contains commas, enclose it in double quotes
            if (String(value).includes(',')) {
              value = `"${value}"`;
            }
            return value;
          });
          csvRows.push(values.join(','));
        }    
        return csvRows.join('\n');
      }
    
      DownloadTemplate(type) {
        let email_id = localStorage.getItem("email");
        const baseURL = environment.pyApiurl + `api/ss/promo_template`;
        // Create the payload
        const payload = {
          email: email_id
        };
        // Make the POST request
        this.http.post(baseURL, payload).subscribe((response: any) => {
          if (response.link) {
            const link = atob(response.link); // Decode the base64 link
            const fileName = 'Promo_template_download.csv'; // Set the file name with .csv extension
            this.downloadCSVFromLink(link, fileName);
          } else {
            console.error('No link found in the response');
          }
          // this.modalRef.hide();
        }, (error) => {
          console.error('Error downloading the file', error);
        });
      }
    
      downloadCSVFromLink(link: string, filename: string) {
        const a = document.createElement('a');
        a.setAttribute('href', link);
        a.setAttribute('download', filename);
        document.body.appendChild(a); // Append the anchor element to the document body
        a.click();
        document.body.removeChild(a); // Remove the anchor element from the document body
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
    
      ngOnDestroy(): void {
        this.sharedService.passSelectedMethod(null);
        if (this.subscription) {
          this.subscription.unsubscribe();
        }
      }
      removeUnderscores(text: string): string {
        return text ? text.replace(/_/g, ' ') : '';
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
      getFilteredOptions(key: string): string[] {
        if(this.fullDataSource?.data){
        let options = this.getUniqueValues(key, this.fullDataSource.data); // Update to use filtered data
        options = ['All', ...options];
        const searchTerm = this.searchTerms[key] || '';
        if (!searchTerm) {
          return options;
        }
        return options.filter(option =>
          option.toString().toLowerCase().includes(searchTerm.toString().toLowerCase())
        );  }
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
        const dataSource = this.fullDataSource;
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
        this.fullDisplayedColumns.forEach(value => {
          this.getUniqueValues(value, filteredData);
        });
        this.fullScrollableColumns.forEach(value => {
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
      trackByColumn(index: number, column: any): string {
        return column.key;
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

    delete_mid_month_quantity(){
      this.isLoading = true;
        this.monthQuaterData.year = this.getYear(this.monthQuaterData);
        this.api_service.Delete_mid_month_promo_qty_Not_SignedOff(this.monthQuaterData).subscribe(
          (response: any) => {           
            this.isLoading = false;
            this.close();
            if (response.messageCode == "200") {
              if(response.data.message == "Mid month promos are deleted successfully"){
                this.file_download.openSnackBar_2("File deleted successfully can reupload", 1);
                // this.openUploadModal();
                this.fullDataSource = new MatTableDataSource([]);
                this.fullResponseData = [];
                this.apiResponse = [];
                this.displayMessage = '';
                this.isSignedOff = 1;
                this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff':false,'dataAvail': false});
                 setTimeout(() => {
                  this.flag = true;
                 // this.openUploadModal();   
                  this.sharedService.callMethod();   
                }, 200);
              }
                      
            }
          },
          (error: any) => {
            console.error("API call failed:", error);
            this.isLoading = false;
          }
        );
      // } else {
      //   this.isLoading = false;
      // }
    }

    successSingoff(){
      this.isSignedOff =1; 
      this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff':true});
      this.getConsolidatedPromoData( this.monthQuaterData, 'V', 'ALL');
    }
    triggerSignOff() {
      this.closeDRemove();
      // pagetitle = BUDGET SIGNOFF for this page
      this.isLoading = true;
      this.flag = true;
      if (this.flag == true) {
        this.flag = false; 
        const year = this.getYear(this.monthQuaterData);
        this.monthQuaterData.year = year.toString();    
        this.api_service.Signoff_mid_month_promo_qty(this.monthQuaterData).subscribe(
          (response: any) => {          
            this.isLoading = false;
            if (response.messageCode == "200") {
              this.flag = true;
              //this.onTriggerMethod(this.monthQuaterData);
              this.setquarter_Month("midmonthquantity");  
              this.isSignedOff =1;            
              if (this.listOfSmallC.length!=0){
                if(response.data.message == "Successfully Signed Off"){
                  this.SingOffed_month = response.data.lmonth;
                  this.cut_off_date = response.data.cut_of_date;                         
                } 
                this.sharedService.isSignedOffMethod({'module_from':'midmonthqty','isSignedOff': true}); 
                this.isSignedOff =1; 
                this.getConsolidatedPromoData(this.monthQuaterData, 'V', 'ALL');  // for refresh the data with ref code
                
                this.OpenSucessSignOff_POP_UP();
                return;        
              } else {
                this.modalRef = this.modalService.show(this.successSignOffWithoutBreach, {
                  class: 'modal-dialog-centered'
                });
              }
              if (response.data.details == null) {
                this.displayMessage = "";
                return;
              } else {
                this.displayMessage = "data";
              }
            }
          },
          (error: any) => {
            console.error("API call failed:", error);
            this.isLoading = false;
          }
        );
      } else {
        this.isLoading = false;
      }
    }

    OpenSendingSignOff_POP_UP(){
      this.isLoading = false;
      this.modalRef = this.modalService.show(this.sendingForSignOffTemplate, {
        class: 'modal-dialog-centered'
      });
      return;
    }
    OpenReupload_POP_UP(){
      this.isLoading = false;
      this.modalRef = this.modalService.show(this.uploadingAnotherFileTemplate, {
        class: 'modal-dialog-centered'
      });
      return;
    }
    
    OpenSucessSignOff_POP_UP(){
      this.isLoading = false;
      this.close();
      this.modalRef = this.modalService.show(this.successSignOff, {
        class: 'modal-dialog-centered'
      });
      return;
    }

    OpenApproval_POP_UP(){
      this.isLoading = false;
      this.modalRef.hide();
      //this.listOfSmallC= ['Health Care','Bueaty Care','Home Care','Wealth Care','home Care']
      const modalBackdrop = document.createElement('bs-modal-backdrop');
      modalBackdrop.classList.add('modal-backdrop', 'fade', 'show');
      document.body.appendChild(modalBackdrop);
      this.modalRef = this.modalService.show(this.breachesOnSmallCPopUp, {
        class: 'modal-dialog-centered',         
      });
      return;
    }
    closeDRemove(){
      this.modalRef.hide();
      const modalBackdrop = document.querySelector('bs-modal-backdrop.modal-backdrop');
      if(modalBackdrop)
        document.body.removeChild(modalBackdrop)
    }
    
    onTriggerMethod(data: any) {
      if (data){
        data.pagetitle = this.router.url.replace("/", "").toUpperCase();
        if (
          data.pagetitle == "CV Revision" ||
          (data.pagetitle == "CVREVISION" && this.flag == true)
        ) {
         // this.defaultApiMethod(data);
        }
      }   
    }

    ChangeNavigation() {
      this.close();
      this.router.navigate(['/requestsummary']);
    }
    ChangeNavigationToBugetRevsion(){
      this.closeDRemove();     
      this.router.navigate(['/budgetrevision']);
    }

    

}
interface Item {
  key: string;
  displayName: string;
  isFixed: boolean;
}