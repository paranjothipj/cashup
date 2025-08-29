import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

// Auth Services
import { AuthenticationService } from '../services/auth.service';
import { AuthfakeauthenticationService } from '../services/authfake.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
    constructor(
        private router: Router,
        private authenticationService: AuthenticationService,
        private authFackservice: AuthfakeauthenticationService
    ) {}

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {

        // if (environment.defaultauth === 'firebase') {
        //     const currentUser = this.authenticationService.currentUser();
        //     if (currentUser) {
        //         // logged in so return true
        //         return true;
        //     }
        // } else {
        //     const currentUser = this.authFackservice.currentUserValue;
        //     if (currentUser) {
        //         // logged in so return true
        //         return true;
        //     }
        //     // check if user data is in storage is logged in via API.
        //     if (localStorage.getItem('currentUser')) {
        //         return true;
        //     }
        // }

        // return true;
        if(localStorage.getItem("userid"))
            {
                // this.router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });

                const currentUnixTimeMillis = Date.now();

                // Assume you have another Unix time (in milliseconds) that you want to compare with the current time
                const anotherUnixTimeMillis = localStorage.getItem('loggedIn'); // Replace ... with the other Unix time in milliseconds

                // Calculate the difference in milliseconds
                const differenceInMillis = currentUnixTimeMillis - parseInt(anotherUnixTimeMillis);

                // Convert milliseconds to seconds
                const differenceInSeconds = Math.floor(differenceInMillis / 1000);
                if (differenceInSeconds > 21600 )
                    {
                        localStorage.clear();
                        this.router.navigate(['/auth/login']);
                        return false;
                    }
                else{
                    const currentUnixTimeMillis = Date.now();
                    localStorage.setItem('loggedIn',currentUnixTimeMillis.toString())
                }                    
                
            }
         else{
                localStorage.clear();
                this.router.navigate(['/auth/login']);
                return false;
         }   
        // not logged in so redirect to login page with the return url
        
    }
}
