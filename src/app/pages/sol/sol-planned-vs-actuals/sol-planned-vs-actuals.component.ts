import { Component, HostListener, OnInit, ViewChild, TemplateRef, Input, SimpleChanges, ChangeDetectorRef, ChangeDetectionStrategy, NgZone} from '@angular/core';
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
import { trigger, state, style, transition, animate } from '@angular/animations';
import { ScrollingModule, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBarConfig, MatSnackBar } from '@angular/material/snack-bar';
import { CustomtoastComponent } from 'src/app/services/customtoast/customtoast.component';


@Component({
  selector: 'app-sol-planned-vs-actual',
  templateUrl: './sol-planned-vs-actuals.component.html',
  styleUrls: ['./sol-planned-vs-actuals.component.css'],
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
export class SolPlannedVsActuals implements OnInit{
   @ViewChild(MatPaginator) paginator: MatPaginator;
   @ViewChild(MatSort) sort: MatSort; 
   detailData: any;
   dataSource: any;
   isLoading: boolean = false;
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
   filterBySmallC: boolean = false;
   data: any;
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
   expandedElement: any | null = null;
   detailKeyData = ['account','small_c', "bhp_tag", 'name_param', 'm1_budget', 'm2_budget', 'm3_budget'];
   detailKeyMapping: { [key: string]: string } = {
    account: 'Account',
     small_c: 'Small C',
     bhp_tag: "BHP / Non BHP",
     name_param: 'Budget category',
     m1_budget: 'M1 Budget',
     m2_budget: 'M2 Budget',
     m3_budget: 'M3 Budget',
    //  qtr_budget: 'Quarter Budget',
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
       this.flag = true;
       if (this.data&&(this.data.pagetitle=='SOLPLANNEDVSACTUALS'||this.data.pagetitle=='SOL release summary')){
        this.getSolPlannedVsActualdata(this.data);    
        this.selectedBhp = 'BHP tag';
        this.selectedAccount = 'Select Account';
        this.selectedbuSegment = "Select BU Segment";
        this.selectedSmallC = "Select Small C";
        this.filterByBHPType = false;
        this.filterByAccount = false;
        this.filterBySmallC = false;
       }      
     });
     this.selectedBhp = 'BHP tag'
     this.commonData_Service.changeDetected.subscribe((data: any) => {
       this.showUpload_Button = data;
     }); 
   }
 
   ngOnDestroy(): void {
     if (this.subscription) {
       this.subscription.unsubscribe();
     }
   } 

   applyFilter2() {
     const placeholders = {
       bhpType: 'BHP tag',
       smallC: 'Select Small C',
       account: 'Select Account'
     };
     let bhpType = this.selectedBhp === placeholders.bhpType ? '' : this.selectedBhp;
     let smallC = this.selectedSmallC === placeholders.smallC ? '' : this.selectedSmallC;
     let account = this.selectedAccount === placeholders.account ? '' : this.selectedAccount;
 
     this.filterByBHPType = !!bhpType;
     this.filterBySmallC = !!smallC;
     this.filterByAccount = !!account;
     let filteredData;
     if (this.filterByAccount&&this.filterBySmallC&&this.filterByBHPType){
      filteredData = this.dataSource.filter(item => {
        return (
           (!bhpType || item.bhp_tag.trim().toLowerCase() === bhpType.trim().toLowerCase()) &&
           (!smallC || item.small_c.trim().toLowerCase() === smallC.trim().toLowerCase())&&
          (!account || item.account.trim().toLowerCase() === account.trim().toLowerCase())
        );
      });
     }
     else if (this.filterByBHPType&&this.filterBySmallC){
      filteredData = this.dataSource.filter(item => {
        return (
           (!bhpType || item.bhp_tag.trim().toLowerCase() === bhpType.trim().toLowerCase()) &&
           (!smallC || item.small_c.trim().toLowerCase() === smallC.trim().toLowerCase())
        );
      });
     }

    else if (this.filterByBHPType&&this.filterByAccount){
      filteredData = this.dataSource.filter(item => {
        return (
           (!bhpType || item.bhp_tag.trim().toLowerCase() === bhpType.trim().toLowerCase()) &&
          (!account || item.account.trim().toLowerCase() === account.trim().toLowerCase())
        );
      });
    }
    else if (this.filterByBHPType&&this.filterBySmallC){
      filteredData = this.dataSource.filter(item => {
        return (
           (!bhpType || item.bhp_tag.trim().toLowerCase() === bhpType.trim().toLowerCase()) &&
           (!smallC || item.small_c.trim().toLowerCase() === smallC.trim().toLowerCase())
        );
      });
    }

    else if (this.filterByAccount&&this.filterBySmallC){
      filteredData = this.dataSource.filter(item => {
        return (
           (!smallC || item.small_c.trim().toLowerCase() === smallC.trim().toLowerCase())&&
          (!account || item.account.trim().toLowerCase() === account.trim().toLowerCase())
        );
      });
     }
     else if (this.filterByAccount){
      filteredData = this.dataSource.filter(item => {
        return (
          (!account || item.account.trim().toLowerCase() === account.trim().toLowerCase())
        );
      });
     } 
     else if (this.filterByBHPType){
      filteredData = this.dataSource.filter(item => {
        return (
           (!bhpType || item.bhp_tag.trim().toLowerCase() === bhpType.trim().toLowerCase())
        );
      });
     } 
     else if (this.filterBySmallC){
      filteredData = this.dataSource.filter(item => {
        return (
           (!smallC || item.small_c.trim().toLowerCase() === smallC.trim().toLowerCase())
        );
      });
     } 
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
       this.filterBySmallC = false;
       this.detailData = this.dataSource;
       this.cd.detectChanges();
     });
   }
 
   getSolPlannedVsActualdata(data?: any) {
     this.isLoading = true;
     if (this.flag == true) {
       this.flag = false;
       data = {
         quarter: data.quarter,
       };
       this.api_service.getSolPlannedVSActual(data).subscribe(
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
               const parentNameParam = item.type; 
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
               const parentNameParam = item.type; 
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
 
             this.keyMapping = JSON.parse(key_mapping || '{}');
             this.keyData = JSON.parse(key_data || '[]');
             this.displayedColumns = this.keyData.filter((key) => key !== 'details');
             this.smallC = response.data.details.map(item => item.small_c)
               .filter((value, index, self) => self.indexOf(value) === index);
            this.accounts = response.data.details.map(item => item.account).filter((value, index, self) => self.indexOf(value) === index);
             this.bhps = response.data.details.map(item => item.bhp_tag)
               .filter((value, index, self) => self.indexOf(value) === index); 
             this.bhps = this.bhps.map(function (item) {
               return typeof item === "string" ? item.toString().toUpperCase() : item
             }); 
             this.bhps = [...new Set(this.bhps)];
             this.accounts = [...new Set(this.accounts)];          
             this.detailData.paginator = this.paginator;
             this.detailData.sort = this.sort;
             this.dataSource = this.detailData;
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
   getColorForNegative(cloumn,val){
    let color ={
      'color': ''
    }
    if (cloumn=='m1_budget' ||cloumn=='m2_budget'||cloumn=='m3_budget'){
      //const dividedValue = val / 100000;
     //let formval = val.toFixed(2);
      let formval = val;
    if (formval.includes('.')&&formval!='0')
      formval = parseFloat(formval).toFixed(2);
      if(formval.includes('-')){
        color ={
          'color': 'red'
        }
      }
   }
  }

   getPadding(cloumn,val){
    let padd={
      'padding-left': '5px',
      'color':''
    };
    if (cloumn=='account'){
      padd ={
        'padding-left': '45px',
        'color':''
      }
    }else if (cloumn=='m1_budget' ||cloumn=='m2_budget'||cloumn=='m3_budget'){
      padd ={
        'padding-left': '18px',
        'color':''
      }
     // const dividedValue = val / 100000;
    let formval = val;
    if (formval.includes('.')&&formval!='0')
      formval = parseFloat(formval).toFixed(2);
      if(formval.includes('-')){
        padd ={
          'padding-left': '18px',
          'color': 'red'
        }
      }
      
    }else if (cloumn=='name_param'){
      padd ={
        'padding-left': '18px',
        'color':''
      }
    }
    return padd;
  }
 
   exportToCsv() {
     if (this.detailData) {
       this.isLoading = true;
       this.api_service.report_File_downLoad({
       "month": this.data.month,
       "quarter": this.data.quarter,
       "email": localStorage.getItem('email'),
       'request_type': 'Sol_Final_Release'
       }).subscribe((res: any) => {
           if (res.message_code == "200" || res.message == "File uploaded successfully") {
             let respone = res;
             var link = document.createElement("a");
             link.setAttribute('download', 'Sol_Final_Release');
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
    const sortingOrder = [
      'Final SOL budget released',
      'Signed off budget',
      'SOL budget release (regular)',
      'Midmonth changes',
      'SOL budget release (midmonth)',
      'Final budget for the month'
    ];
    return element.sort((a, b) => {
      const indexA = sortingOrder.indexOf(a.name_param);
      const indexB = sortingOrder.indexOf(b.name_param);
      return indexA - indexB;
    });
    // return element.sort((a: any, b: any) => a.seq_no - b.seq_no);
   }
   
   formatValue(value: any,key): string | number {
    if ((key=='m1_budget' ||key=='m2_budget'||key=='m3_budget')&&value!=''&&value!='0'){ 
       let decimalPlaces: number = 2
    //  if (isNaN(value)) {
    //    throw new Error('Invalid number');
    //  }
    // const dividedValue = value / 100000;
    let newVal =parseFloat(value).toFixed(decimalPlaces);
    return newVal.replace('-','');
   }else {
    value = value.length > 15 ? value.substring(0, 15) + '...' : value;
   }
     return value;
   }
   getFifftenChar(value){
   return value.length > 15 ? value.substring(0, 15) + '...' : value;
   }
 
   divideByPowerOfTen(value: any): any {
     let decimalPlaces: number = 2;
     if (value!=''&&value!='0'){
      //  if (isNaN(value)) {
      //    throw new Error('Invalid number');
      //  }
      // const dividedValue = value / 100000;
      let newVal =parseFloat(value).toFixed(decimalPlaces);
     return newVal.replace('-','');
       return parseFloat(value).toFixed(decimalPlaces);
     }else{
       return value;
     }    
   }
}