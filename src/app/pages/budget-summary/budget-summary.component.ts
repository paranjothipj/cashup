import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormControl, FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';

@Component({
  selector: 'app-budget-summary',
  templateUrl: './budget-summary.component.html',
  styleUrls: ['./budget-summary.component.css'],
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatProgressSpinnerModule, MatInputModule, MatTableModule, MatSortModule, MatPaginatorModule, MatTooltipModule],

})
export class BudgetSummaryComponent {
  smallCOptions: string[] = [];
  // selectedAccount: string;
  selectedSmallC: string[] = [];
  selectedCsp: string[] = [];
  Nsmallc: string[] = ['Hair Care', 'Body Care', 'PBBU', 'Skin Care'];
  bhp: string[] = ['BHP', 'Non-Bhp'];
  accountList: string[] = [];
  smallCSelction = new FormControl('');
  // dataSource = new MatTableDataSource(ELEMENT_DATA);
  AccountDetailsData : any = [];
  
  SselectedSmallC: string[] = [];
  dropdownOpen =  false;
  showHiddenColumn = false;
  searchBoxTxt : string
  selectedAccount : string[] = [];
  cspsegment: string[] = ['Tea', 'B&W', 'CSP BU Segment3'];
////////////new one up///
  displayedColumns: string[] = ['month', 'quarter', 'basePack', 'basePackDescription', 'businessGroup', 'smallC', 'salesCategory','cspSegment','mrp', ];
  breadCrumbItems: Array<{}>;
  isLoading: boolean = false;
  dataSource: MatTableDataSource<any>;
  // dataSource = new MatTableDataSource(ELEMENT_DATA);
  Apidata: any;
  receivedData: any;
  flag : boolean = true;
  columnWidths: { [key: string]: number } = {};
  currentScrollTop = 0;

  // displayedColumns: string[];
   
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('tableContainer') tableContainer: ElementRef;
  public isCollapsed = true;
  subscription: any;

    
  bhps: string[] = ['BHP', 'Non-BHP', 'All'];
  // buSegments: string[] = ['Bu Segment','B&W', 'Hair(Dove+CP', 'PBBU'];

  selectedBhp: string = this.bhps[0];
  // selectedBuSegment: string = this.buSegments[0]; 
  defaultMessage_whenUpload : any = '';


  constructor(private api_service : ApiService,public tbdata: CommondataService ,  private sharedService: ShareMethodService, private router: Router,
    private file_download : FileDownloadService) {
  }
  getSmallC() {
    this.applyFilterAB()
  }

  getBhp() {
    this.applyFilterAB()
  }
  
  getCspSegment() {
    this.applyFilterAB()
  }

  res = {
    "message": "Success",
    "messageCode": "200",
    "data": [
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "10011",
            "basePackDescription": "Surf Excel Detergent 1kg",
            "businessGroup": "Home Care",
            "smallC": "Laundry Detergent",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "130.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "10014",
            "basePackDescription": "Surf Excel Detergent 1kg",
            "businessGroup": "Home Care",
            "smallC": "Laundry Detergent",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "240.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "10015",
            "basePackDescription": "Surf Excel Detergent 1kg",
            "businessGroup": "Home Care",
            "smallC": "Laundry Detergent",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "20.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "10016",
            "basePackDescription": "Fudgsicle Chocolate Ice Pops",
            "businessGroup": "Home Care",
            "smallC": "Laundry Detergent",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "64.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "13052",
            "basePackDescription": "13052 : VIM LIQUID YELLOW POUCH 225 ML",
            "businessGroup": "Home Care",
            "smallC": "HHC",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "200.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "13316",
            "basePackDescription": "13316 : VIM SPRAY SHUDHHAM 450ML",
            "businessGroup": "Home Care",
            "smallC": "HHC",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "300.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "13319",
            "basePackDescription": "13319 : VIM BAR 5X110G",
            "businessGroup": "Home Care",
            "smallC": "HHC",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "300.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "13337",
            "basePackDescription": "13337 : SURF XL EW 7KG",
            "businessGroup": "Home Care",
            "smallC": "Laundry",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "201.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "14001",
            "basePackDescription": "14001 : OK CUBE 200 GMS",
            "businessGroup": "Home Care",
            "smallC": "Laundry",
            "salesCategory": "BG_BB01 : ORAL CARE",
            "mrp": "313.00",
            "cspSegment": "Wholesalers"
        },
        {
            "month": "June",
            "quarter": "24-JQ",
            "basePack": "35098",
            "basePackDescription": "35098 : COMFORT FRAGRANCE HANGER32G",
            "businessGroup": "Home Care",
            "smallC": "Laundry",
            "salesCategory": "BG_BB78",
            "mrp": "210.00",
            "cspSegment": "Wholesalers"
        }
    ],
    "error": false
  }

  ngOnInit() {
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      this.onTriggerMethod(data); 
      this.ApiMethod(data);   
       this.flag = true;        
    });
  
  }

  

  isChecked(data: string,tabData: any): boolean {
    if(tabData == 'SmallC-Detailed')
      {
        return this.selectedSmallC.includes(data);
      }
      if(tabData == 'Bhp-Summary')
        {
          return this.selectedSmallC.includes(data);
        }
    if(tabData == 'CSP-Detailed')
      {
        return this.selectedCsp.includes(data);
      }
  }
  
  toggleSelection(data: string, tData): void {
    if(tData == 'SmallC-Detailed')
      {
        const index = this.selectedSmallC.indexOf(data);
        if (index > -1) {
          this.selectedSmallC.splice(index, 1);
        } else {
          this.selectedSmallC.push(data);
        }
        this.applyFilterAB();
      }
      if(tData == 'Bhp-summary')
        {
          const index = this.selectedSmallC.indexOf(data);
          if (index > -1) {
            this.selectedSmallC.splice(index, 1);
          } else {
            this.selectedSmallC.push(data);
          }
          this.applyFilterAB();
        }
    if(tData == "CSP-Detailed")
      {
        const index = this.selectedCsp.indexOf(data);
        if (index > -1) {
          this.selectedCsp.splice(index, 1);
        } else {
          this.selectedCsp.push(data);
        }
        this.applyFilterAB();
      }
  }
  
  
  isAllSelected(data:any): boolean {
    if(data == 'SmallC-Detailed')
      {
        return this.selectedSmallC.length === this.Nsmallc.length;
      }
      if(data == 'Bhp-Summary')
        {
          return this.selectedSmallC.length === this.bhp.length;
        }
    if(data == 'CSP-Detailed')
      {
        return this.selectedCsp.length === this.cspsegment.length;
      }
  }
  
  toggleAllSelection(data: any): void {
  
    if(data == 'SmallC-Detailed')
      {
        if (this.isAllSelected(data)) {
          this.selectedSmallC = [];
        } else {
          this.selectedSmallC = [...this.Nsmallc];
        }
      }
      if(data == 'bhp-Summary')
        {
          if (this.isAllSelected(data)) {
            this.selectedSmallC = [];
          } else {
            this.selectedSmallC = [...this.bhp];
          }
        }
    if(data == 'CSP-Detailed')
      {
        if (this.isAllSelected(data)) {
          this.selectedCsp = [];
        } else {
          this.selectedCsp = [...this.cspsegment];
        }
      }
  }
  
  
  SmallCdropdownOpen = false;
  BhpdropdownOpen = false;
  CSPdropdownOpen = false;

  toggleDropdown(data:any): void {
    if(data == 'SmallC-Detailed')
      {
        this.SmallCdropdownOpen = !this.SmallCdropdownOpen;
      }
      if(data == 'Bhp-Summary')
        {
          this.BhpdropdownOpen = !this.BhpdropdownOpen;
        }
    if(data == 'CSP-Detailed')
      {
        this.CSPdropdownOpen = !this.CSPdropdownOpen;
      }
  }

  applyFilterA() {
    const searchValue = this.searchBoxTxt.toLowerCase();
    // const filterSmallc = this.selectedSmallC ? this.selectedSmallC.toLowerCase() : null;
    const filterCspSegment = this.selectedAccount.map(segment => segment.toLowerCase());
  
    // this.dataSource.filterPredicate = (data: any, filter: string) => {
      // const matchesSearch = !searchValue || JSON.stringify(data).toLowerCase().includes(searchValue);
      // const matchesSmallc = !filterSmallc || data.smallc.toLowerCase() === filterSmallc;
      // const matchesCspSegment = !filterCspSegment.length || filterCspSegment.includes(data.csp_bu_segment.toLowerCase());
  
      // return matchesSearch && matchesSmallc && matchesCspSegment;
    // };
  
    // this.dataSource.filter = `${searchValue}${filterSmallc}${filterCspSegment}`;
  }
  

    applyFilterAB() {
      let filteredData = this.AccountDetailsData;
      // if (this.searchBoxTxt) {
      //   filteredData = filteredData.filter(item =>
      //     Object.keys(item).some(k => item[k]?.toString().toLowerCase().includes(this.searchBoxTxt.toLowerCase()))
      //   );
      // }
  
      if (this.selectedSmallC.length > 0) {
        filteredData = filteredData.filter(item => this.selectedSmallC.includes(item.smallc));
      }
  
      if (this.selectedCsp.length > 0) {
        filteredData = filteredData.filter(item => this.selectedCsp.includes(item.csp_bu_segment));
      }
      this.dataSource = new MatTableDataSource(filteredData);
    }
  
  
    // selectedCsp
    applyFilterB(filterValue: any) {
      this.searchBoxTxt = filterValue;
      this.applyFilterAB();
    
    }

  ApiMethod(data){
    // let data = {};
   
    this.isLoading = true;
    if( this.flag == true && (data.pagetitle == "Budget Summary" || data.pagetitle == '')){
      this.flag = false
      // this.api_service.method_mrp(data).subscribe(
      //   (response) => {
          // this.tableData = response;   
          this.Apidata = (this.res['data']);
          this.dataSource = new MatTableDataSource(this.Apidata);
          this.dataSource.filterPredicate = this.customFilterPredicate();
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
          this.isLoading = false;
      //   },
      //   (error) => {
      //     // Handle login error
      //     console.error('Login failed:', error);
      //     this.isLoading = false;
      //   }
      // );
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

  applyFilter(filterValue: string) {
    const filterArray = filterValue.split(',').map(value => value.trim().toLowerCase());
    this.dataSource.filter = JSON.stringify(filterArray);
  }

  customFilterPredicate() {
    return (data: any, filter: string): boolean => {
      const filterArray = JSON.parse(filter);
      return filterArray.every((filterValue: string) => {
        return this.displayedColumns.some((column: string) => {
          return data[column].toString().toLowerCase().includes(filterValue);
        });
      });
    };
  }

  exportToCsv() {
    if (this.dataSource) {
      const csvData = this.convertToCSV(this.dataSource.filteredData);
      this.downloadCSV(csvData, 'BudgetSummary_Report.csv');
    } else {
      console.error("Data source is empty or undefined.");
    }
  }

  convertToCSV(data: any[]): string {
    const array = [this.displayedColumns, ...data.map(item => this.displayedColumns.map(col => item[col]))];
    return array.map(row => row.join(',')).join('\n');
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

  onResizeStart(event: MouseEvent, column: string) {
    const startX = event.pageX;
    const startWidth = this.columnWidths[column];

    const mouseMoveHandler = (moveEvent: MouseEvent) => {
      const newWidth = startWidth + (moveEvent.pageX - startX);
      if (newWidth > 50) { // Minimum column width
        this.columnWidths[column] = newWidth;
      }
    };
}

onPageChange(event: any) {
  // Store the current scroll position
  this.currentScrollTop = this.tableContainer.nativeElement.scrollTop;

  // Delay setting the scroll position to allow the table to update
  setTimeout(() => {
    this.tableContainer.nativeElement.scrollTop = this.currentScrollTop;
  }, 0);
}

}