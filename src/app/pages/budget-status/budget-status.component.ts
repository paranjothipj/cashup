import { CommonModule, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, NgZone, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { CustomtoastComponent } from 'src/app/services/customtoast/customtoast.component';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-budget-status',
  templateUrl: './budget-status.component.html',
  styleUrls: ['./budget-status.component.css'],
  changeDetection: ChangeDetectionStrategy.Default,
  standalone: true,
  imports: [MatButtonModule, MatIconModule, ScrollingModule, CdkVirtualScrollViewport, MatTableModule, MatTabsModule, MatFormFieldModule, MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule, CommonModule, FormsModule, NgIf],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class BudgetStatusComponent implements OnInit {

  @ViewChild('details') details: TemplateRef<any>;
  @ViewChild('summaryPaginator') summaryPaginator: MatPaginator;
  @ViewChild('detailsPaginator') detailsPaginator: MatPaginator;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  detailData: any;
  pageTitle: string = '';
  showView: boolean = false;
  selectedMonth: any;
  selectedQuater: any;
  dataSource: any;
  isLoading: boolean = false;
  defaultMessage_whenUpload: string = '';
  subscription: any;
  flag: boolean = true;
  displayMessage: string = '';
  showUpload_Button: any;
  bhps: string[] = ['BHP', 'Non-BHP', 'All'];
  accounts: string[] = ['Amazon', 'Flipkart'];
  smallC: string[] = [];
  selectedBhp: string = "ALL";
  selectedAccount: string = 'Select Account';
  selectedSmallC: string = 'Select Small C';
  selectedbuSegment: string = 'Select BU Segment';
  filterByBHPType: boolean = false;
  filterByAccount: boolean = false;
  filterByBuSegment: boolean = false;
  filterBySmallC: boolean = false;
  isUploadEnabled: boolean = false;
  CVRevsionDecreasedAccList: any;
  data: any;
  isReviseBudget: boolean = false;
  userRoleId: string = '';
  configSuccess: MatSnackBarConfig = {
    panelClass: 'style-success',
    duration: 1000 * 3,
    horizontalPosition: 'right',
    verticalPosition: 'top',
  };
  keyMapping: any;
  keyData: any;
  displayedColumns: any;
  isPaginatorHidden: boolean;
  expandedElement: any | null = null;
  detailKeyData = ['small_c', "bhp_tag", 'name_param', 'm1_budget', 'm2_budget', 'm3_budget', 'qtr_budget'];
  detailKeyMapping: { [key: string]: string } = {

    small_c: 'Small C',
    bhp_tag: "BHP / Non BHP",
    name_param: 'Budget category',
    m1_budget: 'M1 Budget',
    m2_budget: 'M2 Budget',
    m3_budget: 'M3 Budget',
    qtr_budget: 'Quarter Budget',
  };

  constructor(private ngZone: NgZone,
    private cd: ChangeDetectorRef,
    private api_service: ApiService,
    private router: Router,
    private commonData_Service: CommondataService,
    private sharedService: ShareMethodService,
    private file_download: FileDownloadService,
    private _snackBar: MatSnackBar,
  ) { }
  ngOnInit() {
    this.userRoleId = localStorage.getItem('roleid');
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      this.data = data;
      this.setquarter_Month('budgetstatus');
      this.flag = true;
      if (data) {
        this.isUploadEnabled = data.enableUpload;
      }
    });
    this.pageTitle = localStorage.getItem('tts-path');
    this.selectedBhp = 'BHP tag'
    this.commonData_Service.changeDetected.subscribe((data: any) => {
      this.showUpload_Button = data;
    });

  }

  checkRevisedBudgetStatus(data) {
    this.api_service.midMonthBudgetRevisionQTRdata(data).subscribe(
      (response: any) => {
        this.isReviseBudget = response.messageCode === '200' && response.data ? true : false;
        if (this.isReviseBudget === false) {
          this.onTriggerMethod(this.data);
        }
      },
      (error) => {
        console.error('Error fetching data:', error);
        this.isReviseBudget = false; // Optionally set flag to false on error
      }
    );
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }


  onTriggerMethod(data: any) {
    data.pagetitle = this.router.url.replace('/', '').toUpperCase()
    this.getBudgetRevisionQTRdata(data);
  }


  applyFilter2() {
    const placeholders = {
      bhpType: 'BHP tag',
      smallC: 'Select Small C'
    };
    let bhpType = this.selectedBhp === placeholders.bhpType ? '' : this.selectedBhp;
    let smallC = this.selectedSmallC === placeholders.smallC ? '' : this.selectedSmallC;

    this.filterByBHPType = !!bhpType;
    this.filterBySmallC = !!smallC;

    let filteredData = this.dataSource.filter(item => {
      return (
        (!bhpType || item.bhp_tag.trim().toLowerCase() === bhpType.trim().toLowerCase()) &&
        (!smallC || item.small_c.trim().toLowerCase() === smallC.trim().toLowerCase())
      );
    });

    if (filteredData.length === 0) {
      this.detailData = [];
      this.cd.detectChanges();
    } else {
      this.detailData = filteredData;
    }
  }



  removeFilter(): void {
    this.ngZone.run(() => {
      this.detailData.filter = JSON.stringify({});
      this.selectedBhp = 'BHP tag';
      this.selectedAccount = 'Select Account';
      this.selectedbuSegment = "Select BU Segment";
      this.selectedSmallC = "Select Small C";
      this.filterByBHPType = false;
      this.filterByAccount = false;
      this.filterByBuSegment = false;
      this.filterBySmallC = false;
      this.detailData = this.dataSource;
      this.cd.detectChanges();
    });
  }

  setquarter_Month(data: any) {
    this.api_service.callDynamicMethodView(data).subscribe(
      (response) => {
        if (response.user_message.length > 0) {
          this.defaultMessage_whenUpload = response.user_message;
          this.showView = true;
        }
        else {
          this.showView = false;
        }
        this.setupUploadableMonths(response);

      },
      (error) => {
        console.error('Error fetching data:', error);
      }
    );
  }

  setupUploadableMonths(response: any) {
    if (this.data) {
      this.getBudgetRevisionQTRdata(this.data);
    }

  }


  getBudgetRevisionQTRdata(data?: any) {
    this.isLoading = true;
    if (this.flag == true) {
      this.flag = false;
      data = {
        quarter: data.quarter,
      };
      this.api_service.getBudgetStatusInfo(data).subscribe(
        (response: any) => {
          this.isLoading = false;
          if (response.messageCode == '200') {
            const { details, key_mapping, key_data } = response.data;

            if (!details || !Array.isArray(details)) {
              console.error('Invalid or missing data');
              this.dataSource = [];
              this.detailData = []
              return;
            }
            this.dataSource = details.map(item => {
              const parentNameParam = item.name_param; 
              return {
                ...item,
                details: item.details
                  .filter(detail => detail.name_param !== parentNameParam)
                  .map(detail => {
                    const { seq_no, ...rest } = detail;
                    return {
                      ...rest,
                      small_c: item.small_c,
                      bhp_tag: item.bhp_tag,
                      account: item.account
                    };
                  }),
              };
            });
            
            this.detailData = details.map(item => {
              const parentNameParam = item.name_param; 
              return {
                ...item,
                details: item.details
                  .filter(detail => detail.name_param !== parentNameParam)
                  .map(detail => {
                    const { seq_no, ...rest } = detail;
                    return {
                      ...rest,
                      small_c: item.small_c,
                      bhp_tag: item.bhp_tag,
                      account: item.account
                    };
                  }),
              };
            });
            this.detailData=  this.detailData.sort((a, b) => {
              return a.small_c.localeCompare(b.small_c);
            });

            this.keyMapping = JSON.parse(key_mapping || '{}');
            this.keyData = JSON.parse(key_data || '[]');
            this.displayedColumns = this.keyData.filter((key) => key !== 'details');
            this.smallC = response.data.details.map(item => item.small_c)
              .filter((value, index, self) => self.indexOf(value) === index);

            this.bhps = response.data.details.map(item => item.bhp_tag)
              .filter((value, index, self) => self.indexOf(value) === index);

            this.bhps = this.bhps.map(function (item) {
              return typeof item === "string" ? item.toString().toUpperCase() : item
            });

            this.bhps = [...new Set(this.bhps)];
            this.detailData.paginator = this.paginator;
           // this.detailData.sort = this.sort;
            this.dataSource = this.detailData
            setTimeout(() => { this.flag = true }, 200);
          }
          else {
            this.displayMessage = "data";
            if (this.dataSource) {
              this.dataSource = [];
            }
          }

        },
        (error) => {
          console.error('API call failed:', error);
          this.isLoading = false;
        }
      );
    } else {
      this.isLoading = false;
      this.displayMessage = "data";
      if (this.dataSource) {
        this.dataSource = [];
        this.flag = false
      }
    }
  }

  togglePaginator() {
    this.isPaginatorHidden = !this.isPaginatorHidden;
  }

  exportToCsv() {
    if (this.detailData) {
      this.isLoading = true;
      this.api_service.report_File_downLoad({
      "month": this.data.month,
      "quarter": this.data.quarter,
      "email": localStorage.getItem('email'),
      'request_type': 'BUDGET_STATUS'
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
      // const csvData = this.convertToCSV(this.detailData);
      // this.downloadCSV(csvData, 'BudgetStatus.csv');
    } else {
      console.error("Data source is empty or undefined.");
    }
  }
  getPadding(cloumn,val){
    let padd={
      'padding-left': '5px',
      'color':''
    };
    if (cloumn=='small_c'||cloumn=='qtr_budget'){
      padd ={
        'padding-left': '30px',
        'color':''
      }
    }else if (cloumn=='m1_budget' ||cloumn=='m2_budget'||cloumn=='m3_budget'){
      padd ={
        'padding-left': '18px',
        'color':''
      }    
    }
    if (cloumn=='name_param'){
      padd ={
        'padding-left': '6px',
        'color':''
      }
    }
    return padd;
  }
  convertToCSV(data: any[]): string {
    // Define headers to match the Excel structure
    const headers = ["Small C", "BHP Tag", "Budget Parameter", "M1 Budget", "M2 Budget", "M3 Budget", "Quarter Budget"];

    // Prepare rows
    const rows = data.flatMap(item => {
      // Add parent row
      const parentRow = {
        "Small C": item.small_c || "",
        "BHP Tag": item.bhp_tag,
        "Budget Parameter": item.name_param || "",
        "M1 Budget": item.m1_budget || 0,
        "M2 Budget": item.m2_budget || 0,
        "M3 Budget": item.m3_budget || 0,
        "Quarter Budget": item.qtr_budget || 0,
      };

      // Add detail rows
      const childRows = item.details.map(detail => ({
        "Small C": detail.small_c || item.small_c,
        "BHP Tag": detail.bhp_tag || item.bhp_tag,
        "Budget Parameter": detail.name_param,
        "M1 Budget": detail.m1_budget || 0,
        "M2 Budget": detail.m2_budget || 0,
        "M3 Budget": detail.m3_budget || 0,
        "Quarter Budget": detail.qtr_budget || 0,
      }));

      return [parentRow, ...childRows];
    });

    // Convert rows to CSV format
    const csvArray = [headers, ...rows.map(row => headers.map(header => row[header] || "0"))];
    return csvArray.map(row => row.join(",")).join("\n");
  }


  escapeCSV(value: any): string {
    if (value == null) {
      return '0';
    }
    if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
      value = value.replace(/"/g, '""');
      return `"${value}"`;
    }
    return value.toString();
  }

  downloadCSV(csvData: string, filename: string) {
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    a.click();
    window.URL.revokeObjectURL(url);
    this.file_download.openSnackBar_2("Report downloaded successfully", 1);
  }


  showToast(message: string): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this._snackBar.openFromComponent(CustomtoastComponent, {
      data: { "message": message, "token": 2 },
      ...this.configSuccess
    });
  }

  toggleRow(row: any): void {
    this.expandedElement = this.expandedElement === row ? null : row;
    this.cd.detectChanges();
  }

  getSortedDetails(element: any) {
    return element.sort((a: any, b: any) => a.seq_no - b.seq_no);
  }
  
  formatValue(value: any,keys): string | number {
    if (keys == 'm3_budget'||keys == 'm2_budget'||keys == 'm1_budget'||keys == 'qtr_budget') {
      let decimalPlaces: number = 2
    if (isNaN(value)) {
      throw new Error('Invalid number');
    }
    if (value!=''){
      const dividedValue = parseFloat(value) / 100000;
      return dividedValue.toFixed(decimalPlaces);
    }else{
      return value
    }
    
  }
    return value;
  }

  divideByPowerOfTen(value: number): any {
    let decimalPlaces: number = 2;
    if (value>0){
      if (isNaN(value)) {
        throw new Error('Invalid number');
      }
      const dividedValue = value / 100000;
      return dividedValue.toFixed(decimalPlaces);
    }else{
      return value;
    }
   
  }
}
