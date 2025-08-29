import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpInterceptorFn, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
// import { Observable, tap } from 'rxjs';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable()
export class httpinterInterceptor implements HttpInterceptor {
    constructor(private router: Router) { }
    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
       // console.log("Intercepting Requests")
        let id = localStorage.getItem("userid");
        let email_id = localStorage.getItem("email");
        let role_id = localStorage.getItem("roleid");
        let token = localStorage.getItem("token");
       // console.log(request);      
       let ignoreList = ['assets/i18n/en.json',
        '/user/validateUser',
        '/ss/mrp_upload/',
        '/user/generateOTP',
        '/user/resendOTP',
        '/user/verifyOTP',
        '/user/changePassword',
 
        ]
        if (!ignoreList.some(ignoreUrl => request.url.includes(ignoreUrl)))
          {
            request = request.clone({
              headers: request.headers.set('Content-Type', 'application/json')
                .set('id', id)
                .set('email_id', email_id)
                .set('token', token)
                .set('role_id', role_id)
                .set('userId', id)
                .set('emailid', email_id),
            })
          }
      //   return next.handle(request).pipe(tap((event: HttpEvent<any>) => 
      //     {console.log('Incoming HTTP response', event);}
      //   )
      // );        
        // console.log(request);
      return next.handle(request).pipe(
        tap((event: HttpEvent<any>) => {
          // Handle successful responses if needed
         // console.log('Incoming HTTP response', event);
        }),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 0) { // CORS error or network error
            // Log out the user or perform any other necessary action
            this.router.navigate(['/auth/login']);
          }
          return throwError(error);
        })
      );


    }
}

