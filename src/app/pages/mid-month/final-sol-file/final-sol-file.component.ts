import { CommonModule, NgClass, NgFor, NgIf } from "@angular/common";
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatPaginator, MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { MatTableDataSource, MatTableModule } from "@angular/material/table";
import { MatTooltipModule } from "@angular/material/tooltip";
import { BsModalService, BsModalRef } from "ngx-bootstrap/modal";
import { ApiService } from "src/app/services/api.service";
import { FileDownloadService } from "src/app/services/file-download.service";
import { ShareMethodService } from "src/app/services/share-method.service";
import { Router } from "@angular/router";
import { MatMenuModule, MatMenuTrigger } from "@angular/material/menu";
import {
  CdkVirtualScrollViewport,
  ScrollingModule,
} from "@angular/cdk/scrolling";
import { FormsModule } from "@angular/forms";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatTabsModule } from "@angular/material/tabs";

@Component({
  selector: "app-final-sol-file",
  templateUrl: "./final-sol-file.component.html",
  styleUrls: ["./final-sol-file.component.css"],
  standalone: true,
  imports: [
    MatSortModule,
    CdkVirtualScrollViewport,
    ScrollingModule,
    MatTabsModule,
    FormsModule,
    MatTableModule,
    NgIf,
    MatPaginatorModule,
    NgFor,
    MatTooltipModule,
    NgClass,
    MatCheckboxModule,
    MatMenuModule,
    CommonModule,
    MatInputModule,
  ],
})
export class FinalSolFileComponent implements OnInit, AfterViewInit {
  isLoading: boolean = false;
  showData: boolean = false;
  flag: boolean = false;
  headerData: any;
  headersCount: any;
  status: any;
  displayMessage: string;
  subscription: any;
  Apidata: any;
  currentScrollTop = 0;
  columnWidths: { [key: string]: number } = {};
  ppmdisplayedColumns: string[] = [];
  ppmColumns: any;
  dataSource: MatTableDataSource<any>;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild("soluploadRef") soluploadRefPaginator: MatPaginator;
  selectedAccount: string = "ALL";
  selectedTabIndex: string;
  filterByAccount: boolean = false;
  financeFormatDataSource = new MatTableDataSource();
  status_icon = "assets/uicons/sol/statusRed.svg";
  solheaderData: any;
  accounts: any;
  selectedValue: any = [];
  filteredData: any[];
  isFilterActive: boolean = false;
  finalFilterList: any = [];
  filterText: string = "";
  searchTerms: { [key: string]: string } = {};
  selectedColumnKey: string | null = null;
  monthQuaterData: any;
  apiResponse: any;
  finalSOL_File_columns: string[] = [];
  columnDefinitions: any[] = [];
  displayedColumns_for_final_sol_file: string[] = [];
  dataSourceFor_Final_SOL_File: any;
  constructor(
    private modalService: BsModalService,
    private api_service: ApiService,
    private sharedService: ShareMethodService,
    private modalRef: BsModalRef,
    private file_download: FileDownloadService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private elementRef: ElementRef
  ) {}
  @ViewChild("paginator") paginator: MatPaginator;
  ffdisplayedColumns: string[] = [];
  ffColumns: any;
  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;
  expandedWidths: { [key: string]: number } = {
    promo_type: 150,
    ref_code: 200,
    promo_code: 150,
    unique_code: 300,
    account: 120,
    basepack: 150,
    basepack_desc: 400,
    business_unit: 150,
    small_c: 120,
    m_brand: 150,
    brand_desc: 150,
    brand_code: 120,
    sub_brand: 150,
    master_segment: 150,
    csp_bu_segment: 150,
    mrp: 120,
    min_price_band: 120,
    min_units_in_cart: 120,
    max_price_band: 120,
    tag: 150,
    dates: 400,
    duration: 150,
    event_type: 120,
    promo_apply_type: 150,
    promo_discount: 150,
    ld_promo_discount: 150,
    total_promo_discount: 150,
    quantity: 120,
    budget: 150,
    total_value: 150,
    bhp_tag: 120,
    customer_code: 150,
    promo_desc: 400,
    quarter: 120,
    month: 120,
    uploaded_by_1: 200,
    remarks: 200,
  };
  originalWidths: { [key: string]: number } = {};
  showMatMenu = false;
  totalItems: 0;
  ngAfterViewInit() {
    this.financeFormatDataSource.paginator = this.paginator;
  }

  ngOnInit() {
    this.selectedAccount = "All";
    this.subscription = this.sharedService.triggerMethod$.subscribe((data) => {
      this.isLoading = true;
      
      // sometimes Pagetitle is getting null when refresh the page so, to handle this implemented this logic
      // Check if data exists and has pagetitle property
      if (
        data &&
        data.pagetitle &&
        (data.pagetitle === "FINALSOLFILE" || data.pagetitle === "finalsolfile" || data.pagetitle =='SOL file- Mid Month')
      ) {
        data.pageSize =25;
        data.pageindex = 1;
        this.monthQuaterData = data;
        this.getSolFileData(data);
        this.applyFilter([]);
      } else {
        // Handle pagetitle might be null/undefined
        console.warn("Invalid data or pagetitle is missing.");
      }
    });
  }

  onTabChange(event: Event) {}
  getPaginationData(event?: PageEvent){
      this.flag = true;
      this.monthQuaterData.pageindex =event.pageIndex+1;
      this.monthQuaterData.pageSize =event.pageSize;
      this.getSolFileData(this.monthQuaterData);
  }
  exportToCsv(exportFrm: string) {
    if (exportFrm == "ppm" && this.financeFormatDataSource) {
      this.isLoading = true;
      this.api_service.report_File_downLoad({
      "month": this.monthQuaterData.month,
      "quarter": this.monthQuaterData.quarter,
      "email": localStorage.getItem('email'),
      'request_type': 'SOL_FINAL_MID'
      }).subscribe((res: any) => {
          if (res.message_code == "200" || res.message == "File uploaded successfully") {
            let respone = res;
            var link = document.createElement("a");
            link.setAttribute('download', 'SOL_Final_Report');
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
      // const csvData = this.convertToCSVFF(
      //   this.financeFormatDataSource.filteredData
      // );
      // this.downloadCSVFF(csvData, "SOL_Final_Report.csv");
    } else {
      console.error("Data source is empty or undefined.");
    }
  }



  downloadCSVFF(csvData: string, filename: string) {
    const blob = new Blob([csvData], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", filename);
    a.click();
    window.URL.revokeObjectURL(url);
    this.file_download.openSnackBar_2(
      "SOl final file downloaded successfully",
      1
    );
  }
  convertToCSVFF(data: any[]): string {
    const header = this.ffdisplayedColumns
      .map((col) => this.escapeCSV(this.ffColumns[col]))
      .join(",");
    const rows = data.map((row) => {
      return this.ffdisplayedColumns
        .map((col) => this.escapeCSV(row[col]))
        .join(",");
    });
    return [header, ...rows].join("\r\n");
  }

  escapeCSV(value: any): string {
    if (value == null) {
      return "";
    }
    if (
      typeof value === "string" &&
      (value.includes(",") || value.includes('"') || value.includes("\n"))
    ) {
      value = value.replace(/"/g, '""');
      return `"${value}"`;
    }
    return value.toString();
  }

  getColumnStyle(colName) {
    if (colName == "promo_name") {
      let width = { "min-width": "270px !important;" };
      return width;
    }
  }

  getKeys(obj: any): string[] {
    return Object.keys(obj);
  }
  getSolFileData(data) {
    this.isLoading = true;
    this.api_service.Default_api_Final_SOL_file_with_paginator(data).subscribe(
      (response: any) => {
        this.showMatMenu = true;
        this.isLoading = false;
        let summaryData = JSON.parse(response.data.summary);
        this.headerData = summaryData[0].promo_upload;
        this.solheaderData = summaryData[0].sol_signoff;
        this.totalItems = response.data.total;
        // this.headerData ={'Home Care': 0, 'Nutrition': 0, 'Personal Care': 0, 'Beauty and Wellbeing': 0}
        // this.isEnableDownloadReport = Object.values(this.headerData).some(value => value === 1);
        this.ffdisplayedColumns = JSON.parse(response.data.finance_column_key);
        this.ffColumns = JSON.parse(response.data.finance_column_headers);
        if (response.data.finance_details) {
          this.financeFormatDataSource = new MatTableDataSource(
            response.data.finance_details
          );
          this.paginator.length = this.totalItems;
          this.cdr.detectChanges();
         // this.financeFormatDataSource.paginator = this.paginator;
          this.financeFormatDataSource.sort = this.sort;
          this.accounts = response.data.finance_details
            .map((item) => item.account)
            .filter((value, index, self) => self.indexOf(value) === index);
          this.financeFormatDataSource.filterPredicate =
            this.customFilterPredicate();
        } else {
          this.financeFormatDataSource = new MatTableDataSource();
          this.financeFormatDataSource.paginator = this.paginator;
          this.financeFormatDataSource.sort = this.sort;
        }
        this.isLoading = false;
      },
      (error) => {
        console.error("API call failed:", error);
        this.isLoading = false;
      }
    );
  }
  applyFilter2(fromfilter, selValue) {
    let accountname = this.selectedAccount;
    if (fromfilter == "account") {
      this.filterByAccount = true;
    }
    this.financeFormatDataSource.filter = JSON.stringify({ accountname });
    if (accountname == "All") {
      this.financeFormatDataSource.filter = JSON.stringify({});
    }
    // this.detailsDataSource.filter = JSON.stringify({ accountname, bhpType });
  }
  customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { accountname, bhpType, buSegment, smallC } = filterCriteria;

      if (this.filterByAccount) {
        const AccountNameMathces = accountname
          ? data.account.toLowerCase() === accountname.toLowerCase()
          : true;
        return AccountNameMathces;
      }
      if (accountname.toLowerCase() == "All") return data;
    };
    return filterFunction;
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  truncateText(text: string | null | undefined, maxLength: number): string {
    if (!text) {
      return ""; // Return an empty string for null, undefined, or empty values
    }

    if (text.length > maxLength) {
      return text.slice(0, maxLength) + "...";
    }

    return text;
  }
  getFilteredOptions(key: string): string[] {
    if (this.financeFormatDataSource?.data) {
      let options = this.getUniqueValues(
        key,
        this.financeFormatDataSource.data
      ); // Update to use filtered data
      options = ["All", ...options];
      const searchTerm = this.searchTerms[key] || "";
      if (!searchTerm) {
        return options;
      }
      return options.filter((option) =>
        option
          .toString()
          .toLowerCase()
          .includes(searchTerm.toString().toLowerCase())
      );
    }
  }
  getUniqueValues(columnKey: string, dataSource?: any): any[] {
    const uniqueValues = [
      ...new Set(
        dataSource
          .map((item) => item[columnKey])
          .filter(
            (value) => value !== null && value !== undefined && value !== ""
          )
      ),
    ];
    return uniqueValues;
  }
  onInputChange(value: string, key: string): void {
    this.searchTerms[key] = value;
  }
  applyFilter(filterValues: any[]): any[] {
    const dataSource = this.financeFormatDataSource;
    this.showMatMenu = false;
    let filteredList: any[] = [];
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = "";
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = "";
        }
      }
    }
    this.isFilterActive =
      filterValues.length > 0 &&
      filterValues.some(
        (colEntry) =>
          colEntry.values.length > 0 &&
          !(colEntry.values.length === 1 && colEntry.values.includes("All")) &&
          colEntry.values.some((value) =>
            typeof value === "string"
              ? value.trim() !== ""
              : value !== undefined && value !== null
          )
      );

    if (!this.isFilterActive) {
      this.selectedValue = [];      
      this.selectedAccount ='All';
      this.financeFormatDataSource.filter = JSON.stringify({});
      this.filterByAccount = false;
      dataSource.filter = "";
      this.filteredData = dataSource.data;
      this.finalFilterList = [];
      this.showMatMenu = true;
      this.cdr.detectChanges();
      return dataSource.data;
    }
    if (dataSource) {
      this.finalFilterList = this.selectedValue;
      if (Object.keys(filterValues).length > 0) {
        dataSource.filterPredicate = (data: any, filter: string) => {
          return filterValues.every((colEntry) => {
            const column = colEntry.column;
            const filterValuesForColumn = colEntry.values;
            if (filterValuesForColumn.includes("All")) {
              return true;
            }
            if (filterValuesForColumn && filterValuesForColumn.length > 0) {
              return filterValuesForColumn.some((filterValue) => {
                const dataValue = data[column];
                if (typeof filterValue === "string") {
                  return (
                    dataValue?.toString().toLowerCase() ===
                    filterValue.toLowerCase()
                  );
                } else {
                  return dataValue?.toString() === filterValue.toString();
                }
              });
            }
            return true;
          });
        };
        // Apply the filter
        dataSource.filter = "apply_filter";
        filteredList = dataSource.filteredData;
        this.filteredData = filteredList;
        this.updateFilteredOptions(this.filteredData);
      } else {
        this.selectedValue = [];
        dataSource.filter = "";
        this.filteredData = dataSource.data;
      }
    }
    return filteredList;
  }
  updateFilteredOptions(filteredData): void {
    this.ffdisplayedColumns.forEach((value) => {
      this.getUniqueValues(value, filteredData);
    });
  }
  toggleSelection(option: string, column: string): void {
    const ALL_OPTION = "All";
    this.selectedValue = this.selectedValue || [];
    let selectedColumnEntry = this.selectedValue.find(
      (entry) => entry.column === column
    );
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
        this.selectedValue = this.selectedValue.filter(
          (entry) => entry.column !== column
        );
        this.applyFilter(this.selectedValue);
      }
    }
    this.showMatMenu = true;
    this.selectedValue = this.selectedValue.map((entry) =>
      entry.column === column ? selectedColumnEntry : entry
    );
    this.isApplyButtonEnabled(column);
  }

  isSelected(option: string, column: string): boolean {
    const selectedColumnEntry = this.selectedValue.find(
      (entry) => entry.column === column
    );
    if (!selectedColumnEntry) {
      return option === "All";
    }
    return selectedColumnEntry.values.includes(option);
  }

  isAllSelected(column: string): boolean {
    const filteredOptions = this.getFilteredOptions(column);
    const columnEntry = this.selectedValue.find(
      (entry) => entry.column === column
    );
    if (!columnEntry || !columnEntry.values) {
      this.showMatMenu = false;
      return false;
    }
    return columnEntry.values.length === filteredOptions.length;
  }
  applySelectedOptions(key: string, menuTrigger: MatMenuTrigger): void {
    this.applyFilter(this.selectedValue);
    menuTrigger.closeMenu();
  }
  getFilterCount(column: string): number {
    if (this.finalFilterList && this.finalFilterList.length > 0) {
      const columnEntry = this.finalFilterList.find(
        (entry) => entry.column === column
      );
      if (columnEntry && columnEntry.values.includes("All")) {
        return 0;
      }
      return columnEntry ? columnEntry.values.length : 0;
    } else {
      return 0;
    }
  }
  @HostListener("document:click", ["$event"])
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
          this.searchTerms[key] = "";
        }
      }
    }
  }

  onMenuClose() {
    for (let key in this.searchTerms) {
      if (this.searchTerms.hasOwnProperty(key)) {
        this.searchTerms[key] = "";
        const inputElement = document.getElementById(key) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = "";
        }
      }
    }
    this.showMatMenu = false;
  }
  isApplyButtonEnabled(column: string): boolean {
    const columnData = this.selectedValue.find(
      (item) => item.column === column
    );
    if (columnData?.values?.length > 0) {
      return true;
    } else {
      return false;
    }
  }
  onResizeStart(event: MouseEvent, column: string): void {
    this.resizingColumn = column;
    this.initialX = event.clientX;
    this.initialWidth = this.columnWidths[column];
    document.addEventListener("mousemove", this.onResize.bind(this));
    document.addEventListener("mouseup", this.onResizeEnd.bind(this));
  }

  onResize(event: MouseEvent): void {
    if (
      this.resizingColumn &&
      this.initialX !== null &&
      this.initialWidth !== null
    ) {
      const deltaX = event.clientX - this.initialX;
      this.columnWidths[this.resizingColumn] = this.initialWidth + deltaX;
    }
  }

  onResizeEnd(): void {
    this.resizingColumn = null;
    this.initialX = null;
    this.initialWidth = null;
    document.removeEventListener("mousemove", this.onResize.bind(this));
    document.removeEventListener("mouseup", this.onResizeEnd.bind(this));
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
      return "";
    }
    const characterWidth = 7; // Approximate average character width in pixels
    const maxLength = Math.floor(columnWidth / characterWidth);
    let newTXTTr= text.length > maxLength
      ? text.substring(0, maxLength - 3) + "..."
      : text;
    if (newTXTTr.length<15)
      return newTXTTr;
    else
      return  newTXTTr.slice(0, 15) + "...";
  }

  onMenuOpen(): void {
    this.showMatMenu = true;
  }
  onResizeToggle(event: any, column: string): void {
    // If the column is expanded, restore the original width
    if (this.originalWidths[column]) {
      this.columnWidths[column] = this.originalWidths[column];
      delete this.originalWidths[column]; // Remove saved original width
    } else {
      // If the column is not expanded, save the original width and expand
      this.originalWidths[column] = this.columnWidths[column];
      this.columnWidths[column] =
        this.expandedWidths[column] || this.columnWidths[column];
    }
  }
}
