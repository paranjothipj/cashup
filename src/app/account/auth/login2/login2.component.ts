import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { AuthenticationService } from '../../../core/services/auth.service';
// import { AuthfakeauthenticationService } from '../../../core/services/authfake.service';
// import { login } from 'src/app/store/Authentication/authentication.actions';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { ApiService } from 'src/app/services/api.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';



@Component({
  selector: 'app-login2',
  templateUrl: './login2.component.html',
  styleUrls: ['./login2.component.scss']
})
/**
 * Login-2 component
 */
export class Login2Component implements OnInit {

  constructor( private api_service : ApiService,private formBuilder: UntypedFormBuilder, private route: ActivatedRoute, private router: Router, public store: Store, private sanitizer: DomSanitizer) { }
  loginForm: UntypedFormGroup;
  submitted: any = false;
  error: any = '';
  returnUrl: string;
  passwordVisible = false;
  // set the currenr year
  year: number = new Date().getFullYear();
  errorMessageA: any;
  errorMessageB: any;
  errorMessageC: any;
  isError: boolean = false;
  loginAttempt: any = 0;

  ngOnInit(): void {
    localStorage.clear();
    document.body.classList.add("auth-body-bg");
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }  

  // swiper config
  slideConfig: any = {
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000, // Set autoplay speed to 10 seconds (10000 milliseconds)
    arrows: false,
    dots: true
  };


  // convenience getter for easy access to form fields
  get f() { return this.loginForm.controls; }

  /**
   * Form submit
   */
  onSubmit() {
    this.submitted = true;
    // this.submitted = true;

    const email = this.f['email'].value; // Get the username from the form
    const password = this.f['password'].value; // Get the password from the form

    let data = {'UserName' : email, 'Password' : password};

    // this.router.navigate(['/']);

    this.api_service.method_login(data).subscribe(
      (response) => {
        if (response['messageCode'] === "200")
          {
            let unixTimeMillis = Date.now();
            localStorage.setItem('token',response['data']['authToken']);
            localStorage.setItem('userid',response['data']['userId']);
            localStorage.setItem('email',response['data']['userInfo']['email']);
            localStorage.setItem('username',response['data']['userInfo']['username']);        
            localStorage.setItem('lastname',response['data']['userInfo']['lastname']);
            localStorage.setItem('firstname',response['data']['userInfo']['firstname']);
            localStorage.setItem('last_login',response['data']['userInfo']['last_login']);
            localStorage.setItem('modules_at',JSON.stringify(response['data']['userInfo']['modules_at']));
            localStorage.setItem('permission',JSON.stringify(response['data']['userInfo']['permission']));
            localStorage.setItem('roleid',response['data']['userInfo']['role_at']['role_id']);
            localStorage.setItem('rolename',response['data']['userInfo']['role_at']['role_name']);
            localStorage.setItem('loggedIn',unixTimeMillis.toString());
            localStorage.setItem('bumapping',JSON.stringify(response['data']['userInfo']['bu_mapping']));

            this.api_service.setUserMenu(response['data']['userInfo']['modules_at']);
            this.api_service.setUserPermission(response['data']['userInfo']['permission']);

            this.router.navigate(['/dashboard']);
          }
          if(response['messageCode'] === "202")
            {
              this.errorMessageC = this.sanitizer.bypassSecurityTrustHtml("Your account has been locked, please reach out to Ecom COE team");
              this.errorMessageA = '';
              this.errorMessageB = '';
              this.loginAttempt = 0;
            }
          if(response['messageCode'] === "201"){
              this.errorMessageA = "Invalid Email ID";
              this.errorMessageB = "Invalid Password";
              this.errorMessageC = "";
              this.isError = true;
              this.loginAttempt = response['data']['Leftattempts']
              
          }
        
      },
      (error) => {
        // Handle login error
        console.error('Login failed:', error);
        // this.errorMessageA = "Invalid Email ID";
        // this.errorMessageB = "Invalid Password";
        // this.errorMessageC = "Invalid Email-ID / Password";
        // this.isError = true;
      }
    );

    // Login Api
    // this.store.dispatch(login({ email: email, password: password }));
  }
  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }
}
