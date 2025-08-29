import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators,UntypedFormGroup } from '@angular/forms';
import { AuthenticationService } from 'src/app/core/services/auth.service';
import { ApiService } from 'src/app/services/api.service';
import { Router } from '@angular/router';
import { ToasterService } from 'src/app/services/toaster.service';
import { bR } from '@fullcalendar/core/internal-common';
import { FileDownloadService } from 'src/app/services/file-download.service';

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent {
  resetPasswordForm: UntypedFormGroup;
  message: string = '';

  newPassword: any;
  confirmPassword: any;

  passwordVisible = false;
  passwordVisiblea = false;
  disbledSubmit: boolean = false;
   // swiper config
 slideConfig: any = {
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3000, // Set autoplay speed to 10 seconds (10000 milliseconds)
  arrows: false,
  dots: true
};

  constructor(private fb: FormBuilder, private apiService: ApiService, private router: Router, private toastr: ToasterService, private file_download : FileDownloadService ) {
    this.resetPasswordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validator: this.passwordMatchValidator });
  }
  
  passwordMatchValidator(frm: FormGroup) {
    return frm.controls['newPassword'].value === frm.controls['confirmPassword'].value
      ? null : { mismatch: true };
  }

  get f() { return this.resetPasswordForm.controls; }


  onResetPassword() {
    this.disbledSubmit = true;
    if (((this.f['confirmPassword'].value !== "") || (this.f['newPassword'].value !== "")) && (this.f['newPassword'].value !== this.f['confirmPassword'].value)) {
      this.message = 'Passwords do not match.';
      return;
    }

    console.log(this.f['newPassword'].value);

    let email = localStorage.getItem("forgotMail");
    let newP = this.f['newPassword'].value;
    let chaP = this.f['confirmPassword'].value;
    let payload = {
      // "email" : email,
      // "changePassword" : this.f['newPassword'].value,
      // "repeatPassword" : this.f['confirmPassword'].value
    }

    this.apiService.changePassword(email, newP, chaP, payload ).subscribe(
      response => {
        // Handle successful verification

        if(response['messageCode'] == "200")
          {
            localStorage.removeItem("forgotMail");
            this.file_download.openSnackBar_2("Your Password has been Changed Successfully", 1);
            setTimeout(() => {
              this.disbledSubmit = false;
              this.router.navigate(['/auth/login']);              
            }, 2000);
          }        
          // if(response['messageCode'] == "201"){
          //   this.errorMessageA = response['message'];           
          //   this.isError = true;
          // } 
      },
      error => {
        this.disbledSubmit = false;
        // this.errorMessage = error.message || 'Failed to verify OTP. Please try again.';
      }
    );    
  }

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  togglePasswordVisibilityA() {
    this.passwordVisiblea = !this.passwordVisiblea;
  }
  
}
