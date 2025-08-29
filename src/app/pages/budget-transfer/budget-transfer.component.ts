import { Component, HostListener, OnInit, ViewChild, TemplateRef, Input, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy, NgZone, ViewEncapsulation} from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { MatTabChangeEvent, MatTabsModule } from '@angular/material/tabs';
import { Observable } from 'rxjs';
import { CommondataService } from 'src/app/services/commondata.service';
import { ApiService } from 'src/app/services/api.service';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { MatExpansionModule } from '@angular/material/expansion';
import { Router } from '@angular/router';
import { CommonModule, NgIf } from '@angular/common';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';


@Component({
  selector: 'app-budget-transfer',
  templateUrl: './budget-transfer.component.html',
  styleUrls: ['./budget-transfer.component.css'],
  changeDetection: ChangeDetectionStrategy.Default,
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [MatTableModule, MatTabsModule, MatFormFieldModule,MatPaginatorModule, MatSortModule, MatInputModule, MatTooltipModule,
    MatExpansionModule,CommonModule,FormsModule,NgIf,MatCheckboxModule,FormsModule],
})
export class BudgetTransferComponent implements OnInit{  
 
  detaileddisplayedColumns: string[] = []; 
  detailColumns: any;
  detailData: MatTableDataSource<any>;
  clonedetailData: any;
  displayedColumnsDetails: string[] = [
    'customer_name', 'bhp_type', 'tts_m1', 'tts_m2', 'tts_m3', 'tts_qtr',
    'm1_budget', 'm2_budget', 'm3_budget', 'total_budget', 'm1_mgp', 'm2_mgp',
    'm3_mgp', 'total_qgp'
  ];
  QuarterMonth: any;  
  isLoading: boolean = false;
  modalRef: BsModalRef;
  @ViewChild('saveButtonTemplateForBudgetTransfer') saveButtonTemplateForBudgetTransfer: TemplateRef<any>;
  loading : boolean = false;
  CanCreate: any;
  subscription: any;
  flag : boolean = true;
  displayMessage: string = '';
  bhps: string[] = ['BHP', 'Non-BHP', 'All'];
  accounts: string[] = ['Amazon', 'Flipkart'];
  smallC: string[] = [];
  selectedBhp: string = "BHP tag";
  selectedAccount: string = 'Account'; 
  selectedSmallC: string = 'Small C';  
  filterByBHPType: boolean = false;
  filterByAccount: boolean = false;  
  filterBySmallC: boolean = false;  
  userRoleId: string = '';
  selectedQtrData: any;  
  detailexpandedColumns:  { [key: string]: boolean } = {}; 
  detailedTableColumns: string[];
  detailedTableColumnsBudgetTransfer: string[];
  isSaveEnabled: boolean = false;
  enabledUpload: boolean = false;
  monthEnabled:number = 0;
  showStatus:boolean = false;
  currentMonthNameIndex: number;
  
constructor( private ngZone: NgZone,private modalService: BsModalService,private cd: ChangeDetectorRef, private api_service : ApiService,private router: Router,
            private commonData_Service : CommondataService,private sharedService: ShareMethodService, private file_download : FileDownloadService 
){}
  ngOnInit(): void {
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      if (data && (data.pageTitle =='BUDGET-TRANSFER'||data.pagetitle=='BUDGET-TRANSFER' || data.pagetitle =='Budget Transfer')){
        this.flag = true;
        this.selectedQtrData = data;  
        const monthName = new Date().toLocaleString('default', { month: 'long' });
        this.currentMonthNameIndex = this.selectedQtrData.monthsinqtr.indexOf(monthName)+1;
      //  this.enabledUpload = this.selectedQtrData.enableUpload;
        this.enabledUpload = true;
        this.monthEnabled =0;
        this.isLoading = true;
        if (data.monthsToUpload.length>0)
          this.monthEnabled = this.selectedQtrData.monthsinqtr.indexOf(data.monthsToUpload[0])+1;      
       // this.selectedQtrData.month = "April";
       this.detailData = new MatTableDataSource();
        if(this.flag == true){
          this.flag = false;
        }  this.isLoading = true;
        this.onTriggerMethod(this.selectedQtrData);       
      }          
    });
    this.userRoleId = localStorage.getItem('roleid');
    
  }
  transfer(elemt,column, event: MouseEvent){
    const checkbox1 = (event.target as HTMLInputElement);
    let dataToCheck = this.detailData.filteredData;   
    this.detailData.data.map((item)=>{
      if (item.account==elemt.account&&item.bhp_tag==elemt.bhp_tag &&item.small_c==elemt.small_c){
        item[column] =checkbox1.checked?1:0;
        if (this.monthEnabled==1&&checkbox1.checked&&column =='m1_value'){
          item['m2_status'] = 1;
        }else if (this.monthEnabled==1&&!checkbox1.checked&&column =='m1_value'){
          item['m2_status'] = 0;
        }else if (this.monthEnabled==2&&checkbox1.checked&&column =='m1_value'){
          if (item['m3_status'] == 2)//3333333333
            item['m3_status'] = 4;
          else
            item['m3_status'] = 3;//222
         
        } else if (this.monthEnabled==2&&checkbox1.checked&&column =='m2_value'){
          if (item['m3_status'] == 3)//222
            item['m3_status'] = 4;
          else
            item['m3_status'] = 2;//333
          
        }
        else if (this.monthEnabled==2&&!checkbox1.checked&&column =='m1_value'){
          if (item['m2_value']==1&&item['disable_m2']==0)
            item['m3_status'] = 2;//33333
          else if(item['m3_status']==4&&item['disable_m1']==0)
            item['m3_status'] = 2;//3333333
          else
            item['m3_status'] = 0;
        }else if (this.monthEnabled==2&&!checkbox1.checked&&column =='m2_value'){
          if (item['m1_value']==1&&item['disable_m1']==0)
            item['m3_status'] = 3;//222
          else
            item['m3_status'] = 0;
        }
      }
      return item;
    });
   // this.clonedetailData = this.detailData;
    this.isSaveEnabled = this.detailData.data.some(item=>((item.m1_value==1&&item.disable_m1==0)||(item.m2_value==1&&item.disable_m2==0)));
  //  this.detailData.filter = JSON.stringify({}); 
    this.cd.detectChanges();
    console.log('after check::',this.detailData.data);   
  }
  getMonthyr(){
    let yr = this.getYear(this.selectedQtrData);
    return this.selectedQtrData.monthsToUpload[0]+ "-"+yr;
  }
  getYear(monthQuaterData: any) {
    if (monthQuaterData) {
      const key = monthQuaterData.quarter;
      const year = key.substring(0, 2); // Extracting "24" from "24-DQ"
      const fullYear = `20${year}`; // Assuming "24" refers to the year 2024
      return fullYear;
    } else {
      const d = new Date();
      let fullYear = d.getFullYear();
      return fullYear;
    }

  }
  clickSaveBtn(){
    this.modalRef = this.modalService.show(this.saveButtonTemplateForBudgetTransfer, {
      class: 'modal-dialog-centered',
    } );
  }
  saveBudgetData(){    
   this.modalRef.hide();
   this.isLoading = true;
   this.isSaveEnabled = false;
   this.removeFilter();  
    this.api_service.updateBudgetTransferData(this.selectedQtrData, this.detailData.data).subscribe(
      (response: any) => {
        //this.loading = false;
        // this.modalRef.hide();
        this.file_download.openSnackBar_2("Budget Transfer successfully completed", 1);
        this.detailData = new MatTableDataSource();
        this.onTriggerMethod(this.selectedQtrData);
              },
      (error) => {
        this.isLoading = false;
        console.error('Error fetching data:', error);
      }
    );

  }
  onTriggerMethod(data: any) {   
    this.isLoading = true;
    this.api_service.getAPIbudgetTransfer(data).subscribe(
      (response: any) => {
        this.isLoading = false;
        this.detailedTableColumns = JSON.parse(response.data.key_data);//['customer_name','small_c','bhp_type','m1_budget','m2_budget','m2_status','m3_status'];//JSON.parse(response.data.column_details);
        
        delete this.detailedTableColumns['csp_segment'];
        this.detailColumns = JSON.parse(response.data.key_mapping);  
        delete this.detailColumns.csp_segment;
        this.displayMessage =''; 

        if (response.data.details){
          response.data.details.map((item)=>{
            item['disable_m1'] =item['m1_value'];
            item['disable_m2'] =item['m2_value'];
            return item;
          })
          this.detailData = new MatTableDataSource(response.data.details);
          this.showStatus = this.detailData.data.some(item=>((item.m1_value==1)||(item.m2_value==1)));
          this.clonedetailData = this.detailData; 
          this.accounts = response.data.details.map(item => item.account)
          .filter((value, index, self) => self.indexOf(value) === index);
        //   this.bhps = response.data.details.map(item => item.bhp_tag)
        //  .filter((value, index, self) => self.indexOf(value) === index); 
         this.smallC = response.data.details.map(item => item.small_c)
         .filter((value, index, self) => self.indexOf(value) === index);  
          this.detailData.filterPredicate = this.customFilterPredicate();
        }  else{
          this.detailData = new MatTableDataSource();
        }     
      },
      (error) => {
        console.error('Error fetching data:', error);
        //this.isReviseBudget = false; // Optionally set flag to false on error
      });
  }
  
  openUploadModal(currentPage: any){
    this.sharedService.callMethod();
  }

  applyFilter2(fromfilter,selValue){
    let bhpType = this.selectedBhp; 
    let accountname = this.selectedAccount;
    let smallC = this.selectedSmallC;
    if (fromfilter =='bhp'){
      this.filterByBHPType = true;     
    }
    if (fromfilter =='account'){
      this.filterByAccount = true;
    }   
    if (fromfilter =='smallC'){
      this.filterBySmallC = true;
    }
    this.detailData.filter = JSON.stringify({ bhpType,accountname,smallC});
   // this.detailsDataSource.filter = JSON.stringify({ accountname, bhpType });
  }
  customFilterPredicate(): (data: any, filter: string) => boolean {
    const filterFunction = (data: any, filter: string): boolean => {
      const filterCriteria = JSON.parse(filter);
      const { bhpType,accountname,smallC} = filterCriteria;
        if (this.filterByBHPType && this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces && matchesBhpType && matchesSmallC;
        }
        else if (this.filterByBHPType  && this.filterBySmallC){       
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return matchesBhpType && matchesSmallC;
        }else if (this.filterByAccount && this.filterBySmallC){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
           
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;  
          return AccountNameMathces  && matchesSmallC;
        }
        else if (this.filterByBHPType && this.filterByAccount){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          return AccountNameMathces && matchesBhpType;
        }else if(this.filterByBHPType){
          const matchesBhpType = bhpType ? data.bhp_tag.toLowerCase() === bhpType.toLowerCase() : true;      
          return matchesBhpType;
        }else if(this.filterByAccount){
          const AccountNameMathces = accountname ? data.account.toLowerCase()===accountname.toLowerCase() : true;
          return AccountNameMathces;
        }  
        else if (this.filterBySmallC){
          const matchesSmallC = smallC ? data.small_c.toLowerCase() === smallC.toLowerCase() : true;      
          return matchesSmallC;
        }  
    };
    return filterFunction;
  }

  removeFilter(): void{
    this.ngZone.run(() => {
      if (this.detailData)
        this.detailData.filter = JSON.stringify({});    
      this.selectedBhp ="BHP tag";
      this.selectedAccount = "Account";
      this.selectedSmallC = "Small C";
      this.filterByBHPType = false;
      this.filterByAccount = false;
      this.filterBySmallC = false;
     // this.detailData = this.clonedetailData;
      this.cd.detectChanges();
    });
  } 

  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('105', 'cancreate');
    // this.isDownloadTemp = this.CanCreate == 1;
    // this.isUploadFile = this.CanCreate == 1;
  } 
  getTooltipText(value,col){
    if (col =='m2_status'|| col =='m3_status'){
      if (value==1){
        return 'M1 to M2';
      }else if (value==2){
        return 'M2 to M3';
      }
      else if (value==3){
        return 'M1 to M3';
      }else if (value==4){
        return 'M1 to M3, M2 to M3';
      }

    }else if(col=='m2_value'||col=='m1_value'){
      return '';
    }
    else if (col=='m1_unutilised_budget'||col=='m2_unutilised_budget'){
      return this.valueInLaks(value)
    }
    else {
      return value;
    }

  }
  
  close() {
    this.modalRef.hide();
  }  
 
close1() {
  this.modalRef.hide();
}

  getFormatValue(value,column) {
    // if (column!='bhp_type'&&column!='csp_segment'&&column!='request_id'&&column!='small_c'){
    //   if (column=='tts_m1'||column=='tts_m2'||column=='tts_m3'||column=='tts_qtr'){
    //     return parseFloat(value.replace('%','')).toFixed(2)+"%";
    //   }
    //   return parseFloat(value.replace('%','')).toFixed(2);
    // }
    return value;
  }
  valueInLaks(vale){
    if(vale!=''&&vale!=null){
      let reval= parseFloat(vale.replace(/,/g, ''))/100000;
    return reval.toFixed(2); 
    }else{
      return vale;
    }
  }

  gettextAlign(column){
    if (column!='csp_segment' && column!='small_c'&& column!='bhp_type'){
      //if (this.expandedColumns[column]) {
        return {       
          // 'text-align': 'center'
        };
      //} 
      
    } 
    else {
      return {
        // 'text-align': '-webkit-center',
      }
    }   
  }

  getTextAlignDetails(column){
    if (column!='csp_segment' && column!='small_c'&& column!='bhp_type'&& column!='customer_name'){
      if (column=='m1_value'||column=='m2_value'){
        return '';
        // {
        //   'padding-left':'5px'
        // }
      }
        return {       
          'margin-left': '30px'
        };
    }
     else{
      return {

        // 'text-align': '-webkit-center',
      }
    }  
  }
  getSpcaeSummary(colu){
    if (colu!='rev_tts_qtr'&& colu!='total_budget'&&colu!= 'total_qgp'&&colu!= 'tts_qtr'){
      return {
        'justify-content': 'space-between'
      }
    }else{
      return {
        'justify-content': 'space-around'
      }
    }
  }

  exportToCsv() {
    if (this.detailData) {
      let convertedData = this.detailData.filteredData.map(item => ({
        account: item.account,
        small_c: item.small_c,
        bhp_tag: item.bhp_tag,
        m1_unutilised_budget: (this.currentMonthNameIndex>1)?item.m1_unutilised_budget:'',
        m2_unutilised_budget: this.currentMonthNameIndex>2?item.m2_unutilised_budget:'',
  
      }));
      const csvData = this.convertToCSV(convertedData);
      this.downloadCSV(csvData, 'BudgetTransfer_Report.csv');
    }
  }
  convertToCSV(data: any[]): string {  
   let columnsGet= [
    'account',
    'small_c',
    'bhp_tag',
    'm1_unutilised_budget',
    'm2_unutilised_budget'
   ];
   let columnWithDisplayname ={
    'account': 'Account',
    'small_c': 'Small C',
    'bhp_tag':"BHP/NON-BHP",
    'm1_unutilised_budget':' M1 unutilised budget',
    'm2_unutilised_budget':' M2 unutilised budget'
   }

  
    const header = columnsGet.map(col => this.escapeCSV(columnWithDisplayname[col])).join(',');
    const rows = data.map(row => {
      return columnsGet.map(col => this.escapeCSV(row[col])).join(',');
    });
    return [header, ...rows].join('\r\n');
  }

  escapeCSV(value: any): string {
    if (value == null) {
      return '';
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
    window.scrollTo({
      top: 0,
      behavior: 'smooth' // Optional for smooth scrolling
    });
    this.file_download.openSnackBar_2("Report downloaded successfully", 1);
  }


}
