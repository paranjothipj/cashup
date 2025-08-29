import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ApiService } from 'src/app/services/api.service';
import { Observable } from 'rxjs';
import { HttpClient , HttpHeaders, HttpRequest} from '@angular/common/http';
import { FileDownloadService } from 'src/app/services/file-download.service';

@Component({
  selector: 'app-recoverpwd2',
  templateUrl: './recoverpwd2.component.html',
  styleUrls: ['./recoverpwd2.component.scss']
})
export class Recoverpwd2Component implements OnInit {

  resetForm: FormGroup;
  submitted = false;
  error: string = '';

  errorMessageA: any;
  errorMessageB: any;
  errorMessageC: any;
  isError: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private file_download : FileDownloadService, 
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get f() {
    return this.resetForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    // Stop here if form is invalid
    // if (this.resetForm.invalid) {
    //   return;
    // }
    //alert("Hi submit..!")
    let email = this.resetForm.value.email;  
    let payload = {
      "id" : "dummy",
      "email" : email
    }

    this.apiService.generate_otp(email, payload).subscribe(
      (response) => {

        if(response['messageCode'] == "200")
        {
          localStorage.setItem("forgotMail", email);
          this.file_download.openSnackBar_2("OTP has been sent to "+email, 3);
          this.router.navigate(['/auth/otp-verification']);
        }
        if(response['messageCode'] == "202")
          {
            this.errorMessageB = " You have exceeded the maximum limit to login. Please reach out to Admin";
            this.errorMessageA = '';
          }
        if(response['messageCode'] == "201"){
          this.errorMessageA = 'Invalid Email ID'; 
          this.errorMessageB = '';
          this.isError = true;
        }       
        
        // 
      },
      (error) => {
        // Handle login error
        this.errorMessageA = this.errorMessageA;    
        this.errorMessageB = this.errorMessageB;       
        this.isError = true;       
      }
    );
    
     //this.http.post('https://tts-api-stg.hulcd.com/user/generateOTP', '',{ headers: httpHeaders })
    // this.apiService.generate_otp(email, payload).subscribe(response => {
    //     alert("Hi hello response..!")   
    //     if (response.toString().includes ("OTP Sent to provided emailId successfully!"))
    //       {
    //         this.router.navigate(['/auth/otp-verification']);
    //       }
    //     else{
    //       this.error = 'Failed to send OTP. Please try again.';
    //     }          
        
    //   },
    //   error => {      
    //     this.error = 'Failed to send OTP. Please try again.';
    //   }
    // );
  }
 // swiper config
 slideConfig: any = {
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3000,
  arrows: false,
  dots: true
};
}


