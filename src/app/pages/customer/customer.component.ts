import { Component, OnInit, ViewChildren, QueryList, ViewChild } from '@angular/core';
import { Observable } from 'rxjs';
import { CommondataService } from 'src/app/services/commondata.service';
import { ApiService } from 'src/app/services/api.service';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatSort, MatSortModule} from '@angular/material/sort';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';


@Component({
  selector: 'app-customer',
  templateUrl: './customer.component.html',
  styleUrls: ['./customer.component.css'],
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatTableModule, MatSortModule, MatPaginatorModule],
})
export class CustomerComponent implements OnInit {
  displayedColumns: string[] = ['account_name', 'apo_customer', 'customer_name','customer_name','customer_name','customer_name', 'account_type', 'sales_category'];
  breadCrumbItems: Array<{}>;
  
  dataSource: MatTableDataSource<any>;
  // dataSource = new MatTableDataSource(ELEMENT_DATA);
  Apidata: any;
  // displayedColumns: string[];
  columnWidths: { [key: string]: number } = {};
   

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  public isCollapsed = true;

  constructor(private api_service : ApiService,private tbdata: CommondataService) {
    
  }

  ngOnInit() {

    let data = {};
    this.api_service.method_customer(data).subscribe(
      (response) => {
        // this.tableData = response;   
        this.Apidata = (response['data']['customer']);
        this.dataSource = new MatTableDataSource(this.Apidata);
        this.dataSource.filterPredicate = this.customFilterPredicate();
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort; 
        // this._fetchData();
      },
      (error) => {
        // Handle login error
        console.error('Login failed:', error);
        // this.router.navigate(['/dashboard']);        
      }
    );
    if(this.Apidata)
      {
        
        // this.dataSource = new MatTableDataSource(ELEMENT_DATA);
        
      }
    

    // this.breadCrumbItems = [{ label: 'Tables' }, { label: 'Advanced Table', active: true }];
    /**
     * fetch data
     */
    // this._fetchData();
    // this.dataSource.paginator = this.paginator;
    // this.dataSource.sort = this.sort;
  }

  // applyFilter(event: Event) {
  //   const filterValue = (event.target as HTMLInputElement).value;
  //   this.dataSource.filter = filterValue.trim().toLowerCase();

  //   if (this.dataSource.paginator) {
  //     this.dataSource.paginator.firstPage();
  //   }
  // }

  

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
      this.downloadCSV(csvData, 'Customer_Report.csv');
    } else {
      console.error("Data source is empty or undefined.");
      // Optionally, you can show a user-friendly message or handle this case appropriately.
    }
  }
  
  convertToCSV(objArray: any): string {
    const header = Object.keys(objArray[0]).join(',');
    const rows = objArray.map(obj => Object.values(obj).join(','));
    return [header, ...rows].join('\n');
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

    const mouseUpHandler = () => {
      document.removeEventListener('mousemove', mouseMoveHandler);
      document.removeEventListener('mouseup', mouseUpHandler);
    };

    document.addEventListener('mousemove', mouseMoveHandler);
    document.addEventListener('mouseup', mouseUpHandler);
  }

  

}