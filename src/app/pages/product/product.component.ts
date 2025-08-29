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
  selector: 'app-product',
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.css'],
  standalone: true,
  imports: [MatFormFieldModule, MatInputModule, MatTableModule, MatSortModule, MatPaginatorModule],
})
export class ProductComponent implements OnInit {
  displayedColumns: string[] = [    
    'basepack_code',
    'basepack_desc',  
    'business_unit_desc',
    'sub_category_desc',
    'csp_segment_desc',  
  ];

  dataSource: MatTableDataSource<any>;
  Apidata: any;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  public isCollapsed = true;
  breadCrumbItems: Array<{}>;

  constructor(private api_service : ApiService,private tbdata: CommondataService) {
    
  }

  ngOnInit() {
    let data = {};
    this.api_service.method_product(data).subscribe(
      (response) => {
        this.Apidata = response['data']['products'].map(product => ({
          ...product,
          quarter: 'MQ-24', // Adding static quarter value
          month: 'May' // Adding static month value
        }));
        this.dataSource = new MatTableDataSource(this.Apidata);
        this.dataSource.filterPredicate = this.customFilterPredicate();
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      (error) => {
        console.error('Failed to fetch product data:', error);
      }
    );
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
    console.log(this.dataSource);
    if (this.dataSource) {
      const csvData = this.convertToCSV(this.dataSource.filteredData);
      this.downloadCSV(csvData, 'Product_Report.csv');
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
}
