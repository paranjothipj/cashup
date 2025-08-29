import { Injectable } from '@angular/core';
import { Toast, ToastrService, ToastPackage } from 'ngx-toastr';
import { CustomtoastComponent } from './customtoast/customtoast.component';
import { MatSnackBar } from '@angular/material/snack-bar';


@Injectable({
  providedIn: 'root'
})
export class ToasterService {
  toastRef;
  private message: any;
  private title: any = "TTS";
  newestOnTop: true;
  progressbar: any;
  private toastType: any = 'success';
  private easeToast:any = 'ease-in'
  private closeButton: true;
  position: any = 'toast-top-right';
  private timeouttoast: number = 50000;
  private extended: number = 10000;

  constructor(public toastService: ToastrService , public snackBar: MatSnackBar) { }

  // showStandard=()=>
  // {
  //   console.log('ToaserService');
  //   this.toastService.success("Test",null,{
  //     disableTimeOut: true,
  //     tapToDismiss: false,
  //     toastClass: "toast border-red",
  //     closeButton: true,
  //     positionClass:'toast-top-right'
  //   });
  // }

  showStandard()
  {
    this.toastService.show("message", "title", {
      toastComponent: CustomtoastComponent, disableTimeOut: true
    });
  }

  showStandard1=()=> {
    var text = this.title ? this.title : 'Welcome';
    var msg = this.message ? this.message : '';
    var newestontop = this.newestOnTop == true ? true : false
    var progress = this.progressbar == true ? true : false
    var closebtn = this.closeButton == true ? true : false
    // var position = this.position == this.position ? this.position : 'toast-top-right'

      if (this.toastType == 'success') {
        this.toastService.success(text, msg, { timeOut: this.timeouttoast, newestOnTop: newestontop, progressBar: progress, closeButton: closebtn,positionClass:this.position,easing:this.easeToast,extendedTimeOut:this.extended, toastComponent: CustomtoastComponent });
      }
  
      if (this.toastType == 'info') {
        this.toastService.info(text, msg, { timeOut: this.timeouttoast, newestOnTop: newestontop, progressBar: progress, closeButton: closebtn,positionClass:this.position,easing:this.easeToast ,extendedTimeOut:this.extended});
      }
  
      if (this.toastType == 'warning') {
        this.toastService.warning(text, msg, { timeOut: this.timeouttoast, newestOnTop: newestontop, progressBar: progress, closeButton: closebtn,positionClass:this.position,easing:this.easeToast,extendedTimeOut:this.extended });
      }
  
      if (this.toastType == 'error') {
        this.toastService.error(text, msg, { timeOut: this.timeouttoast, newestOnTop: newestontop, progressBar: progress, closeButton: closebtn,positionClass:this.position,easing:this.easeToast,extendedTimeOut:this.extended });
      }   
  
  }
}
