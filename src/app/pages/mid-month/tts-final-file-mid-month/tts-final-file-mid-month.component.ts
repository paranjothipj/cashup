import {
  CdkVirtualScrollViewport,
  ScrollingModule,
} from "@angular/cdk/scrolling";
import { NgIf, NgFor, NgClass, CommonModule } from "@angular/common";
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
} from "@angular/core";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule, MatMenuTrigger } from "@angular/material/menu";
import { MatPaginator, MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { MatSort, MatSortModule } from "@angular/material/sort";
import { MatTableDataSource, MatTableModule } from "@angular/material/table";
import { MatTabChangeEvent, MatTabsModule } from "@angular/material/tabs";
import { MatTooltipModule } from "@angular/material/tooltip";
import { ApiService } from "src/app/services/api.service";
import { FileDownloadService } from "src/app/services/file-download.service";
import { ShareMethodService } from "src/app/services/share-method.service";

@Component({
  selector: "app-tts-final-file-mid-month",
  templateUrl: "./tts-final-file-mid-month.component.html",
  styleUrls: ["./tts-final-file-mid-month.component.css"],
  standalone: true,
  imports: [
    CdkVirtualScrollViewport,
    ScrollingModule,
    MatTabsModule,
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
    MatTooltipModule,
    MatSortModule,
  ],
})
export class TTSFinalFileMidMonthComponent implements OnInit, AfterViewInit {
  selectedTabIndex: any = "0";
  ppmdataSource = new MatTableDataSource();
  financeFormatDataSource = new MatTableDataSource();
  status_icon = "assets/uicons/sol/statusRed.svg";
  isLoading: boolean = false;
  headerData: any;
  constructor(
    private api_service: ApiService,
    private sharedService: ShareMethodService,
    private file_download: FileDownloadService,
    private cdr: ChangeDetectorRef,
    private elementRef: ElementRef
  ) {}
  @ViewChild("paginator") paginator: MatPaginator;
  @ViewChild("ffPaginator") ffPaginator: MatPaginator;
  pageSizes = [3, 5, 7];
  subscription: any;
  ppmdisplayedColumns: string[] = [];
  ffdisplayedColumns: string[] = [];
  ppmColumns: any;
  ffColumns: any;
  isEnableDownloadReport: boolean = false;

  selectedValue: any = [];
  filteredData: any[];
  isFilterActive: { [key: string]: boolean } = {
    0: false,
    1: false,
  };
  finalFilterList: any = [];
  filterText: string = "";
  searchTerms: { [key: string]: string } = {};
  selectedColumnKey: string | null = null;

  resizingColumn: string | null = null;
  initialX: number | null = null;
  initialWidth: number | null = null;

  ppmColumnWidths: { [key: string]: number } = {
    upload_reference: 150,
    promo_name: 200,
    promo_period: 150,
    start_date: 150,
    end_date: 150,
    customer_code: 150,
    product_code: 150,
    promo_mech: 150,
    invest_type: 150,
    promo_uom: 100,
    promo_discount: 100,
    promo_volume: 100,
    planned_qty: 100,
    invest_amount: 150,
    customer_chain: 200,
  };
  ppmExpandedWidths: { [key: string]: number } = {
    upload_reference: 150,
    promo_name: 400,
    promo_period: 150,
    start_date: 150,
    end_date: 150,
    customer_code: 150,
    product_code: 150,
    promo_mech: 150,
    invest_type: 150,
    promo_uom: 100,
    promo_discount: 100,
    promo_volume: 100,
    planned_qty: 100,
    invest_amount: 150,
    customer_chain: 200,
  };
  ppmOriginalWidths: { [key: string]: number } = {};
  ffExpandedWidths: { [key: string]: number } = {
    promo_type: 150,
    ref_code: 200,
    account: 150,
    basepack: 200,
    basepack_desc: 400,
    business_unit: 150,
    small_c: 100,
    m_brand: 150,
    brand_desc: 150,
    brand_code: 100,
    sub_brand: 150,
    master_segment: 150,
    csp_bu_segment: 300,
    mrp: 100,
    min_price_band: 100,
    min_units_in_cart: 100,
    max_price_band: 100,
    tag: 100,
    dates: 200,
    duration: 100,
    event_type: 100,
    promo_apply_type: 150,
    promo_discount: 100,
    ld_promo_discount: 100,
    total_promo_discount: 100,
    quantity: 100,
    budget: 100,
    total_value: 100,
    bhp_tag: 100,
    coe_reco_qty: 100,
    customer_code: 150,
    promo_desc: 400,
    quarter: 100,
    month: 100,
    uploaded_by_1: 300,
    remarks: 200,
  };
  ffOriginalWidths: { [key: string]: number } = {};
  ffColumnWidths: { [key: string]: number } = {
    promo_type: 150,
    ref_code: 100,
    account: 150,
    basepack: 200,
    basepack_desc: 200,
    business_unit: 150,
    small_c: 100,
    m_brand: 150,
    brand_desc: 150,
    brand_code: 100,
    sub_brand: 150,
    master_segment: 150,
    csp_bu_segment: 150,
    mrp: 100,
    min_price_band: 100,
    min_units_in_cart: 100,
    max_price_band: 100,
    tag: 100,
    dates: 100,
    duration: 100,
    event_type: 100,
    promo_apply_type: 150,
    promo_discount: 100,
    ld_promo_discount: 100,
    total_promo_discount: 100,
    quantity: 100,
    budget: 100,
    total_value: 100,
    bhp_tag: 100,
    coe_reco_qty: 100,
    customer_code: 150,
    promo_desc: 150,
    quarter: 100,
    month: 100,
    uploaded_by_1: 150,
    remarks: 200,
  };
  showMatMenu = false;
  @ViewChild(MatSort) sort: MatSort;
  monthQuaterData: any;
  ppmTotalItems: 0;
  financeTotalItems: 0;
  ngAfterViewInit() {
    this.ppmdataSource.paginator = this.paginator;
    this.financeFormatDataSource.paginator = this.ffPaginator;
  }

  ngOnInit() {
    this.subscription = this.sharedService.triggerMethod$.subscribe((data) => {
      this.isLoading = true;
      if (
        data &&
        (data.pagetitle == "TTSFINALFILEMIDMONTH" ||
          data.pagetitle == "PPM and fin view- Mid Month")
      ) {
        data.pageSize =25;
        data.pageindex = 1;
        this.monthQuaterData = data;
        this.getSolFileData(data);
        this.applyFilter([]);
      }
    });
    this.ppmdataSource = new MatTableDataSource();
    this.financeFormatDataSource = new MatTableDataSource();
  }
  onTabChange(event: MatTabChangeEvent) {
    this.selectedTabIndex = event.index;
    this.isFilterActive[this.selectedTabIndex] = false;
    this.subscription = this.sharedService.triggerMethod$.subscribe((data) => {
      this.isLoading = true;
      if (
        data &&
        (data.pagetitle == "TTSFINALFILEMIDMONTH" ||
          data.pagetitle == "PPM and fin view- Mid Month")
      ) {
        data.pageSize =25;
        data.pageindex = 1;
        this.monthQuaterData = data;
        this.getSolFileData(data);
      }
    });
  }
  downloadCSV(csvData: string, filename: string) {
    const blob = new Blob([csvData], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.setAttribute("href", url);
    a.setAttribute("download", filename);
    a.click();
    window.URL.revokeObjectURL(url);
    this.file_download.openSnackBar_2("Report downloaded successfully", 1);
  }
  exportToCsv(exportFrm: string) {
    if (exportFrm == "ppm" && this.ppmdataSource) {
      // const csvData = this.convertToCSV(this.ppmdataSource.filteredData);
      // this.downloadCSV(csvData, "PPM_Report.csv");
      this.isLoading = true;
    this.api_service.report_File_downLoad({
      "month": this.monthQuaterData.month,
      "quarter": this.monthQuaterData.quarter,
      "email": localStorage.getItem('email'),
      'request_type': 'TTSFINAL_FILE_PPM_MID'
    }).subscribe((res: any) => {
      if (res.message_code == "200" || res.message == "File uploaded successfully") {
        let respone = res;
        var link = document.createElement("a");
        link.setAttribute('download', 'FinalPPMReports');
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
    } else if (exportFrm == "ff" && this.financeFormatDataSource) {
      // const csvData = this.convertToCSVFF(
      //   this.financeFormatDataSource.filteredData
      // );
      // this.downloadCSVFF(csvData, "FF_Report.csv");
      this.isLoading = true;
      this.api_service.report_File_downLoad({
        "month": this.monthQuaterData.month,
        "quarter": this.monthQuaterData.quarter,
        "email": localStorage.getItem('email'),
        'request_type': 'TTSFINAL_FILE_FINANCE_MID'
      }).subscribe((res: any) => {
        if (res.message_code == "200" || res.message == "File uploaded successfully") {
          let respone = res;
          var link = document.createElement("a");
          link.setAttribute('download', 'FinalFinanceReports');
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
    this.file_download.openSnackBar_2("Report downloaded successfully", 1);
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
  convertToCSV(data: any[]): string {
    const header = this.ppmdisplayedColumns
      .map((col) => this.escapeCSV(this.ppmColumns[col]))
      .join(",");
    const rows = data.map((row) => {
      return this.ppmdisplayedColumns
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
    this.api_service.getMidMonthSolTSSFinalFileData(data).subscribe(
      (response: any) => {
        this.isLoading = false;
        this.headerData = JSON.parse(response.data.summary);
        // this.headerData ={'Home Care': 0, 'Nutrition': 0, 'Personal Care': 0, 'Beauty and Wellbeing': 0}
        this.isEnableDownloadReport = Object.values(this.headerData).some(
          (value) => value === 1
        );
        this.ppmdisplayedColumns = JSON.parse(response.data.ppm_column_key);
        this.ppmColumns = JSON.parse(response.data.ppm_column_headers);
        this.ffdisplayedColumns = JSON.parse(response.data.finance_column_key);
        this.ffColumns = JSON.parse(response.data.finance_column_headers);
        if (response.data.ppm_details) {
          this.ppmdataSource = new MatTableDataSource(
            response.data.ppm_details
          );
          this.ppmTotalItems = response.data.ppm_total;
          this.paginator.length =this.ppmTotalItems;
         // this.ppmdataSource.paginator = this.paginator;
          this.ppmdataSource.sort = this.sort;
        } else {
          this.ppmdataSource = new MatTableDataSource();
          this.ppmdataSource.paginator = this.paginator;
          this.ppmdataSource.sort = this.sort;
        }
        if (response.data.finance_details) {
          this.financeFormatDataSource = new MatTableDataSource(
            response.data.finance_details
          );
          this.financeTotalItems = response.data.finance_total;
          this.ffPaginator.length = this.financeTotalItems;
         // this.financeFormatDataSource.paginator = this.ffPaginator;
          this.financeFormatDataSource.sort = this.sort;
        } else {
          this.financeFormatDataSource = new MatTableDataSource();
          this.financeFormatDataSource.paginator = this.ffPaginator;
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

  getPaginationData(event?: PageEvent){
    this.monthQuaterData.pageindex =event.pageIndex+1;
    this.monthQuaterData.pageSize =event.pageSize;
    this.getSolFileData(this.monthQuaterData );
  }
  getPaginationData1(event?: PageEvent){
    this.monthQuaterData.pageindex =event.pageIndex+1;
    this.monthQuaterData.pageSize =event.pageSize;
    this.getSolFileData(this.monthQuaterData );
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
    const dataSources: any = {
      0: this.ppmdataSource,
      1: this.financeFormatDataSource,
    };

    const dataSource = dataSources[this.selectedTabIndex];
    if (dataSource?.data) {
      let options = this.getUniqueValues(key, dataSource.data); // Update to use filtered data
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
    const dataSources: any = {
      0: this.ppmdataSource,
      1: this.financeFormatDataSource,
    };

    const dataSource = dataSources[this.selectedTabIndex];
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
    this.isFilterActive[this.selectedTabIndex] =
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
    if (!this.isFilterActive[this.selectedTabIndex]) {
      this.selectedValue = [];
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
    const columntype: any = {
      0: this.ppmdataSource,
      1: this.financeFormatDataSource,
    };
    const column = columntype[this.selectedTabIndex];
    column.forEach((value) => {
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

  isAllSelected(type: any, column: string): boolean {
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
  trackByColumn(index: number, column: any): string {
    return column.key;
  }
  onResizeStart(event: MouseEvent, column: string): void {
    const dataSources: any = {
      0: this.ppmColumnWidths,
      1: this.ffColumnWidths,
    };
    this.resizingColumn = column;
    this.initialX = event.clientX;
    const tabSelected = dataSources[this.selectedTabIndex];
    this.initialWidth = tabSelected[column];
    document.addEventListener("mousemove", this.onResize.bind(this));
    document.addEventListener("mouseup", this.onResizeEnd.bind(this));
  }

  onResize(event: MouseEvent): void {
    const dataSources: any = {
      0: this.ppmColumnWidths,
      1: this.ffColumnWidths,
    };
    const tabSelected = dataSources[this.selectedTabIndex];
    if (
      this.resizingColumn &&
      this.initialX !== null &&
      this.initialWidth !== null
    ) {
      const deltaX = event.clientX - this.initialX;
      tabSelected[this.resizingColumn] = this.initialWidth + deltaX;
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
    // return text.length > maxLength
    //   ? text.substring(0, maxLength - 3) + "..."
    //   : text;
    let reText =
    text.length > maxLength ? text.substring(0, maxLength - 3) + "..." : text;
  return reText.length > 15 ? reText.substring(0, 15) + "..." : reText;
  }

  onMenuOpen(): void {
    this.showMatMenu = true;
  }
  onResizeToggle(event: any, column: string): void {
    const originalWidths: any = {
      0: this.ppmOriginalWidths,
      1: this.ffOriginalWidths,
    };
    const expandedWidths: any = {
      0: this.ppmExpandedWidths,
      1: this.ffExpandedWidths,
    };
    const columnWidths: any = {
      0: this.ppmColumnWidths,
      1: this.ffColumnWidths,
    };
    const orginalWidth = originalWidths[this.selectedTabIndex];
    const expandedWidth = expandedWidths[this.selectedTabIndex];
    const columWidth = columnWidths[this.selectedTabIndex];

    // If the column is expanded, restore the original width
    if (orginalWidth[column]) {
      columWidth[column] = orginalWidth[column];
      delete orginalWidth[column]; // Remove saved original width
    } else {
      // If the column is not expanded, save the original width and expand
      orginalWidth[column] = columWidth[column];
      columWidth[column] = expandedWidth[column] || columWidth[column];
    }
  }
}
