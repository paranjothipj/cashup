import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { take } from 'rxjs/operators';
import { ApiService } from 'src/app/services/api.service';
import { ToasterService } from 'src/app/services/toaster.service';

@Component({
  selector: 'app-otp-verification',
  templateUrl: './otp-verification.component.html',
  styleUrls: ['./otp-verification.component.css']
})
export class OtpVerificationComponent implements OnInit{

 // swiper config
 slideConfig: any = {
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3000, // Set autoplay speed to 10 seconds (10000 milliseconds)
  arrows: false,
  dots: true
};
otpForm: FormGroup;
countdown: number = 45;
timerSubscription: Subscription;
submitted = false;
errorMessage: string = '';
  interval;

emailid: any;
spEmailid: any;

isError: boolean = false;
errorMessageA: any;


constructor(private formBuilder: FormBuilder, private apiService: ApiService, private router: Router, private toastr: ToasterService) { }

ngOnInit(): void {
  this.emailid = localStorage.getItem("forgotMail");
  this.spEmailid = this.emailid.toString().split("@");
  this.emailid = this.maskData(this.spEmailid[0]) + '@' + this.spEmailid[1];

  this.startCountdown();
  this.otpForm = this.formBuilder.group({
    otp: this.formBuilder.array(new Array(6).fill('').map(() => this.formBuilder.control('', [Validators.required, Validators.pattern('^[0-9]$')])))
  });
  
}

get otpControl() {
  return (this.otpForm.get('otp') as FormArray).controls;
}

ngOnDestroy() {
  if (this.timerSubscription) {
    this.timerSubscription.unsubscribe();
  }
}

startCountdown() {
  this.countdown = 30; // Set your countdown time in seconds
  this.interval = setInterval(() => {
    this.countdown--;
    if (this.countdown <= 0) {
      clearInterval(this.interval);
    }
  }, 1000);
}
resendOtp() {
  this.otpForm.reset();
  let email = localStorage.getItem("forgotMail");  
    let payload = {
      "id" : "dummy",
      "email" : email
    }

    this.apiService.resend_otp(email,payload).subscribe(
      (response) => {

        if(response['messageCode'] == "200")
        {
          // localStorage.setItem("forgotMail", email);
          // this.router.navigate(['/auth/change-password']);
        }        
        if(response['messageCode'] == "201"){
          this.errorMessageA = 'Invalid OTP'; 
          // this.errorMessageB = '';
          // this.isError = true;
        }       
        
        // 
      },
      (error) => {
        // Handle login error
        // this.errorMessageA = this.errorMessageA;    
        // this.errorMessageB = this.errorMessageB;       
        // this.isError = true;       
      }
    );
  this.startCountdown();
}

onKeyUp(event: KeyboardEvent, index: number) {
  this.isError = false;
  const target = event.target as HTMLInputElement;
  const value = target.value;
  if (value && /^[0-9]$/.test(value)) {
    if (index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) {
        nextInput.focus();
      }
      // else{
      //   this.otpForm.markAllAsTouched();
      // }
    }
  }
}

onSubmit(): void {
  this.submitted = true;
  this.errorMessage = null;

  if (this.otpForm.invalid) {
    return;
  }
  const otpValue = this.otpForm.value.otp.join('');
  let email = localStorage.getItem("forgotMail");
  let payload = {
    "email" : email,
    "otp" : otpValue
  }
  
  this.apiService.verify_otp(email, otpValue, payload).subscribe(
    response => {
      // Handle successful verification
      if(response['messageCode'] == "200")
        {
          localStorage.setItem("forgotMail", email);
          this.router.navigate(['/auth/change-password']);
        }        
        if(response['messageCode'] == "201"){
          this.errorMessageA = "Invalid OTP";           
          this.isError = true;
          this.otpForm.reset();
        } 
    },
    error => {
      this.errorMessage = error.message || 'Failed to verify OTP. Please try again.';
    }
  );
}

maskData(name: string) {
  return maskDisplayNameV2(name);
}

maskPhoneNumber(phoneNumber: string) {
  return maskPad(phoneNumber) + lastFourDigits(phoneNumber);
}

}

export function maskDisplayName(displayName: string): string {
  if (displayName) {
    let name_length, name_value, i, name_print;
    name_length = displayName.length || 0;
    name_value = name_length ? name_length / 2 : 0;
    name_print = displayName.substring(0, name_value) || "";
    for (i = 0; i < name_value; i++) {
      name_print += "*";
    }
    return name_print || displayName;
  } else {
    return "";
  }
}

export function maskDisplayNameV2(name: string): string {
  if (!name) {
    return 'Name Required';
  }
  const trimmed = name.trim();
  if (trimmed.length > 4) {
    return maskName(trimmed, 4);
  } else if (trimmed.length > 2) {
    return maskName(trimmed, 2);
  } else {
    return trimmed;
  }
}

function maskName(str: string, greaterThan: number): string {
  return str.substring(0, greaterThan / 1) + '*'.repeat(str.length - greaterThan) + str.slice(-(greaterThan / 1));
}

function lastFourDigits(str: string): string {
  if (str) {
    if (str.length > 4) {
      return str.slice(-4);
    } else {
      return str;
    }
  }
}

function maskPad(str: string): string {
  if (str && str.length > 4) {
    return '*'.repeat(str.length - 4);
  }
}

export function maskPhoneNumberFirstHalf(phoneNumber: string): string {
  let phone_length, phone_value, first_half, first_length, first_value, first_masked, i, first_print = '';
  phone_length = phoneNumber.length || 0; // +6593829002 length 11 or +123456789 length 10 or +60137783313 length 12
  phone_value = phone_length ? (phone_length / 2) : 0; // 5.5 or 5 or 6
  first_half = phoneNumber.substring(0, phone_value).trim(); // +6593 or +1234 or +60137
  first_length = first_half.length || 0; // 5 or 5 or 3
  first_value = first_length ? (first_length / 2) : 0; // 2.5 or 2.5 or 3
  first_masked = Math.floor(first_length - first_value); // 2 or 2 or 3
  for (i = 0; i < first_value; i++) {
    first_print += first_half[i]; // +65 or +12 or +60
  }

  for (i = 0; i < first_masked; i++) {
    first_print += '*'; // ** or ** or ***
  }

  return first_print;
}

export function getPhoneNumberLastHalf(phoneNumber: string): string {
  let phone_length, phone_value;
  phone_length = phoneNumber.length || 0; // +6593829002 length 11 or  +123456789 length 10 or +60137783313 length 12
  phone_value = phone_length ? (phone_length / 2) : 0; // 5.5 or 5 or 6
  return phoneNumber.substring(phone_value).trim(); // 829002 or 56789 or 783313
}
