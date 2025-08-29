import { Injectable } from '@angular/core';
// import { ToasterService } from './toaster.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';



import {
  MatSnackBar,
  MatSnackBarAction,
  MatSnackBarActions,
  MatSnackBarConfig,
  MatSnackBarLabel,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import {MatButtonModule} from '@angular/material/button';
import {MatInputModule} from '@angular/material/input';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import { CustomtoastComponent } from './customtoast/customtoast.component';


@Injectable({
  providedIn: 'root'
})
export class FileDownloadService {

  durationInSeconds = 50000000000000000000000000000000;
  configSuccess: MatSnackBarConfig = {
    panelClass: 'style-success',
    duration: 1000 * 3,
    horizontalPosition: 'right',
    verticalPosition: 'top',    
  };

  constructor( private http: HttpClient , private _snackBar: MatSnackBar) { }


  openSnackBar() {
    // this._snackBar.openFromComponent(CustomtoastComponent, {
    //   duration: this.durationInSeconds * 1000, verticalPosition: 'bottom', horizontalPosition: 'right' ,panelClass: ["error-snackbar"]
    //  });

    this._snackBar.openFromComponent(CustomtoastComponent, {
      data: {"message" : "Template File Downloaded Successfully" , "token" : 1},
      ...this.configSuccess
    });
  }

  openSnackBar_2(message, token) {
    this._snackBar.openFromComponent(CustomtoastComponent, {
      data: {"message" : message , "token" : token},
      ...this.configSuccess
    });
  }

  errorSnakebar(){

    this._snackBar.openFromComponent(CustomtoastComponent, {
      data: {"message" : "Uploaded file containes error"  , "token" : 2},
      ...this.configSuccess
    });

  }

  downLoadSolTempFile(FileURL: string, FileName: any,qtr,months){
    const url = FileURL; // Replace with your file URLpap
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', qtr);
    headers = headers.set('month', months);
    headers = headers.set('email', localStorage.getItem('email'));
    this.http.post(url, {'quarter':qtr,'month': months,'email':localStorage.getItem('email')},{ headers:headers }).subscribe((res:any) => {
      var link = document.createElement("a");
      link.setAttribute('download', FileName);      
      link.href = atob(res.link); 
      document.body.appendChild(link);
      link.click();
      link.remove();  
      this.openSnackBar_2("Template File Downloaded Successfully", 1);
    });
  }

  downLoadCVTempFile(FileURL: string, FileName: any,qtr){
    const url = FileURL; // Replace with your file URLpap
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', qtr);
    headers = headers.set('email', localStorage.getItem('email'));
    this.http.post(url, {'quarter':qtr,'email':localStorage.getItem('email')},{ headers:headers }).subscribe((res:any) => {
      var link = document.createElement("a");
      link.setAttribute('download', FileName);
      link.href = atob(res.link);     
      document.body.appendChild(link);
      link.click();
      link.remove();  
      this.openSnackBar_2("Template File Downloaded Successfully", 1);
    });
  }

  downloadFileFromURL(FileURL: string, FileName: any)
  {
    const url = FileURL; // Replace with your file URL
    this.http.get(url, { responseType: 'blob' }).subscribe((data) => {
      this.RdownloadFile(data, FileName);
    });
  }


  // downloadFileTemplateFromURL(FileURL: string, FileName: any, bod)
  // {
  //   const url = FileURL; // Replace with your file URL
  //   this.http.post(url, { responseType: 'blob' }).subscribe((data) => {
  //     this.RdownloadFile(data, FileName);
  //   });
  // }

  downloadFileTemplateFromURL(FileURL: string, FileName: any, data) {
    let httpHeaders = new HttpHeaders();    
    this.http.post(FileURL, data, { headers: httpHeaders }).subscribe((response:any) => {
      console.log("Hellooososj",response)
      if(response.link){
        var link = document.createElement("a");
        link.setAttribute('download', FileName);
        link.href = atob(response.link);     
        document.body.appendChild(link);
        link.click();
        link.remove();  
        this.openSnackBar_2("Template File Downloaded Successfully", 1);
      }
    })
  }

  downloadGeneratedFile() {
    const fileContent = 'Hello, world!';
    const data = new Blob([fileContent], { type: 'text/plain' });
    this.RdownloadFile(data, 'generated-file.txt');
  }

  RdownloadFile(data: Blob, filename: string) {
    console.log(data);
    const url = window.URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
   this.openSnackBar();
 //  this.errorSnakebar();
  }

  showToaser(){
    // this.toaster.showStandard();
  }
}
