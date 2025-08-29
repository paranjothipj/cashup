import { NgClass, NgIf, NgFor } from '@angular/common';
import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { AfterViewInit, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { BsModalService } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-status-log',
  templateUrl: './status-log.component.html',
  standalone: true,
  styleUrls: ['./status-log.component.css'],
  imports: [FormsModule,MatFormFieldModule, ReactiveFormsModule, MatSelectModule, MatButtonModule,MatFormFieldModule, MatTooltipModule,
      MatExpansionModule, MatProgressSpinnerModule,
    FormsModule,NgClass,NgIf,NgFor, MatTooltipModule,
        MatInputModule,
        MatIconModule,MatRadioModule],
        
})


export class StatusLogComponent implements OnInit, AfterViewInit , OnDestroy  {
  quarters: string[] = [];
   QuarterMonth: any;
   uploadableQuarter: string[];
  modules: any = [];
  Months: string[] = [];
  months: string[] =[];
 filteredAccounts: string[] = [...this.modules];
  filteredSmallc: string[] = [...this.quarters];
  DownloadForm: FormGroup;
  baseUrl = environment.baseUrl;   
  isLoading: boolean = false;
  selectedModule ='Module';
  selectedQtr ='Quarter';
  isModuleSelected: boolean = false;
  isQtrSelected: boolean = false;
  isDisabledmonth: boolean = false;
  constructor(private api_service : ApiService,private http: HttpClient,
  private cdRef: ChangeDetectorRef, private file_download : FileDownloadService,private router: Router, private fb: FormBuilder,private modalService: BsModalService,){}
     
  ngOnInit() {
    type KeyValue = { key: string; value: string };
     this.api_service.getmoduelsForReport().subscribe((resultAcc:any)=>{
      // = resultAcc.data.modules;
      type KeyValue = { key: string; value: string };
      const modulesData = resultAcc.data.modules as Record<string, string>;
      const module: KeyValue[] = Object.entries(modulesData)
        .map(([key, value]) => ({ key, value }))
        .sort((a, b) => a.value.localeCompare(b.value));
  
        this.modules = module;
      });
   

    this.DownloadForm = this.fb.group({
          ModuleName: [''],
          quater: [''],
        
          month: [''],
    });

  }

  ngAfterViewInit(): void { 

  }

  ngOnDestroy(): void {
  
  }

  getbtndisbled(){  
    if (this.DownloadForm.get('ModuleName').value=='BHP'||this.DownloadForm.get('ModuleName').value=='Budget signoff'||this.DownloadForm.get('ModuleName').value=='DP'){
      if (this.DownloadForm.get('ModuleName').value==''||this.DownloadForm.get('ModuleName').value==null||this.DownloadForm.get('quater').value==''||this.DownloadForm.get('quater').value==null){
        return true;
      }
    return false;
    } else{
       if (this.DownloadForm.get('ModuleName').value==''||this.DownloadForm.get('ModuleName').value==null||this.DownloadForm.get('quater').value==''||this.DownloadForm.get('quater').value==null||this.DownloadForm.get('month').value==''||this.DownloadForm.get('month').value==null){
        return true;
      }
    return false;

    } 
    return true;
  }
    
  

  downloadReport(){
    //status/module-wise-report
    
   const headers = new HttpHeaders({
    'quarter': this.DownloadForm.get('quater')?.value ?? '',
    'month': this.DownloadForm.get('month')?.value ?? '',
    'module': this.DownloadForm.get('ModuleName')?.value ?? ''
  });
   this.isLoading = true;
  this.http.get(this.baseUrl + '/status/module-wise-report', {
      headers: headers,
      responseType: 'blob',
      observe: 'response'
    })
    .subscribe(async (response: HttpResponse<Blob>) => {
      this.isLoading = false;
      this.isModuleSelected = false;
      this.isQtrSelected = false;
      const contentType = response.headers.get('Content-Type');
      if (contentType && contentType.includes('application/json')) {
        const text = await response.body.text();
       
        try {
          this.DownloadForm.reset();
          this.DownloadForm.patchValue({'ModuleName':null});
          this.Months = [];
          this.quarters = [];
          if (text){
             const json = JSON.parse(text);
            if (json.error) {
              this.file_download.openSnackBar_2(json.message,2);
              return;
            }
          }
         
        } catch (e) {
          console.error('Failed to parse error response');
          return;
        }
      }
      const blob = new Blob([response.body], { type: 'text/csv' });
      // const jsonIsnull = JSON.parse(text);
      //  console.log('sssssss',blob);
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = this.DownloadForm.get('ModuleName').value + '_report.csv';
      this.DownloadForm.reset();
      this.DownloadForm.patchValue({'ModuleName':null});
      this.Months =[];
      this.quarters = [];
      if (contentDisposition) {
        const matches = /filename="?([^"]+)"?/.exec(contentDisposition);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(link.href);
    }, error => {
      this.Months =[];
      this.quarters = [];
       this.DownloadForm.reset();
       this.DownloadForm.patchValue({'ModuleName':null});
      console.error('Error during download request:', error);
      this.isLoading = false;
     // alert('Unexpected error during download.');
    });
  }

  getMonths(){    
    this.isLoading = true;
    //this.isModuleSelected = true;
    this.isQtrSelected = true;

    this.api_service.getMonthsForReport(this.DownloadForm.get('quater').value).subscribe((resultMonths:any)=>{
      this.Months = resultMonths.data.quarter_months;
      this.isLoading = false;
    });
  }

  getqtrs(){
    this.Months =[];
    this.isLoading = true;
    this.isModuleSelected = true;
    this.isQtrSelected = false;
    let modules = this.DownloadForm.get('ModuleName').value;
    if (modules =='DP'|| modules=='Budget signoff'||modules=='BHP'){
      this.DownloadForm.get('month').disable();
      this.isDisabledmonth = true;
    }else{
      this.DownloadForm.get('month').enable();
      this.isDisabledmonth = false;
    }
    this.DownloadForm.patchValue({'quater':null})
    this.setquarter_Month();
    //  this.api_service.getQuartersForReport(modules).subscribe((resultqtrs:any)=>{
    //   console.log('resultqtrs',);
    //   this.isLoading = false;
    //   this.quarters = resultqtrs.data.quarters;
    // });
   
  }


   setquarter_Month() {
    this.api_service.callDynamicMethodView('dashboard').subscribe(
      (response) => {
        this.isLoading =false;      
        this.QuarterMonth = response;
        this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message');
      
      },
      (error) => {
         this.isLoading =false;
        console.error('Error fetching data:', error);
      }
    );
   // this.checkCreatePermissions();
  }
 

  

}
