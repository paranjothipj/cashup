import { Component, OnInit, ViewChildren, QueryList } from '@angular/core';
import { DecimalPipe } from '@angular/common';

import { Observable } from 'rxjs';
import { Table } from './advanced.model';
import { tableData } from './data';
import { AdvancedService } from './advanced.service';
import { AdvancedSortableDirective, SortEvent } from './advanced-sortable.directive';
import { ApiService } from 'src/app/services/api.service';



@Component({
  selector: 'app-mrp',
  templateUrl: './bhp.component.html',
  styleUrls: ['./bhp.component.css'],
  providers: [AdvancedService, DecimalPipe]
})
export class BhpComponent implements OnInit {

  breadCrumbItems: Array<{}>;
  // Table data
  tableData: Table[];
  public selected: any;
  hideme: boolean[] = [];
  tables$: Observable<Table[]>;
  total$: Observable<number>;

  @ViewChildren(AdvancedSortableDirective) headers: QueryList<AdvancedSortableDirective>;
  public isCollapsed = true;

  constructor(public service: AdvancedService, private api_service : ApiService) {
    console.log("mrp method");
    this.tables$ = service.tables$;
    this.total$ = service.total$;
  }

  ngOnInit() {

    
    let data = {"raghav": "raga"};
    this.api_service.method_mrp(data).subscribe(
      (response) => {
        console.log(response);
      },
      (error) => {
        // Handle login error
        console.error('Login failed:', error);
        // this.router.navigate(['/dashboard']);        
      }
    );


    this.breadCrumbItems = [{ label: 'Tables' }, { label: 'Advanced Table', active: true }];
    /**
     * fetch data
     */
    this._fetchData();
  }

  changeValue(i) {
    this.hideme[i] = !this.hideme[i];
  }


  /**
   * fetches the table value
   */
  _fetchData() {   

    this.tableData = tableData;
    for (let i = 0; i <= this.tableData.length; i++) {
      this.hideme.push(true);
    }
  }

  /**
   * Sort table data
   * @param param0 sort the column
   *
   */
  onSort({ column, direction }: SortEvent) {
    // resetting other headers
    this.headers.forEach(header => {
      if (header.sortable !== column) {
        header.direction = '';
      }
    });
    this.service.sortColumn = column;
    this.service.sortDirection = direction;
  }

   // Download report, export code only for Excel
  // export excel 
  exportToCsv() {
    const csvData = this.convertToCSV(this.tableData);
    this.downloadCSV(csvData, 'BHP_Report.csv');
  }

  convertToCSV(objArray: any[]): string {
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

