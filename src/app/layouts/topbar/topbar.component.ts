import { Component, OnInit, Output, EventEmitter, Inject, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { AuthenticationService } from '../../core/services/auth.service';
import { AuthfakeauthenticationService } from '../../core/services/authfake.service';
import { environment } from '../../../environments/environment';
import { CookieService } from 'ngx-cookie-service';
import { LanguageService } from '../../core/services/language.service';
import { TranslateService } from '@ngx-translate/core';
import { Store } from '@ngrx/store';
import { Observable, map } from 'rxjs';
import { changesLayout } from 'src/app/store/layouts/layout.actions';
import { getLayoutMode } from 'src/app/store/layouts/layout.selector';
import { RootReducerState } from 'src/app/store';
import { ActivatedRoute, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { RouteTitleService } from 'src/app/services/route-title.service';
import { CommondataService } from 'src/app/services/commondata.service';
import { Location } from '@angular/common';
import { ShareMethodService } from 'src/app/services/share-method.service';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})

/**
 * Topbar component
 */
export class TopbarComponent implements OnInit {
  pageTitle: string = '';
  currentPage: any;
  mode: any
  element: any;
  cookieValue: any;
  flagvalue: any;
  countryName: any;
  valueset: any;
  theme: any;
  layout: string;
  dataLayout$: Observable<string>;
  isMenuOpen: boolean = false;
  getName: any;
  getIcon: any;
  

  
  // Define layoutMode as a property
  constructor(@Inject(DOCUMENT) private document: any, private router: Router, private authService: AuthenticationService,
    private authFackservice: AuthfakeauthenticationService,
    public languageService: LanguageService,
    public translate: TranslateService,
    public _cookiesService: CookieService, public store: Store<RootReducerState>,
    private activatedRoute: ActivatedRoute,
    private routeTitleService: RouteTitleService,
    private commonService: CommondataService,
    private sharedService: ShareMethodService,
    private pageLocation: Location) {
      this.currentPage = this.pageLocation.path();

  }

  listLang: any = [
    { text: 'English', flag: 'assets/images/flags/us.jpg', lang: 'en' },
    
  ];

  openMobileMenu: boolean;

  @Output() settingsButtonClicked = new EventEmitter();
  @Output() mobileMenuButtonClicked = new EventEmitter();

  ngOnInit() {
    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {
      this.setPageTitle(this.activatedRoute);
    });
    
    if(!this.commonService.getStorage('userid'))
    {
      this.router.navigate(['/auth/login']);
    }
    this.routeTitleService.pageTitle$.subscribe(title => {
      this.pageTitle = title;
      if(this.pageTitle == "")
        {
          this.pageTitle = 'Home';
        }
      localStorage.setItem("tts-path",this.pageTitle.toUpperCase());
    });
    // this.initialAppState = initialState;
    this.store.select('layout').subscribe((data) => {
      this.theme = data.DATA_LAYOUT;
    })
    this.openMobileMenu = false;
    this.element = document.documentElement;

    this.cookieValue = this._cookiesService.get('lang');
    const val = this.listLang.filter(x => x.lang === this.cookieValue);
    this.countryName = val.map(element => element.text);
    if (val.length === 0) {
      if (this.flagvalue === undefined) { this.valueset = 'assets/images/flags/us.jpg'; }
    } else {
      this.flagvalue = val.map(element => element.flag);
    }

    this.getName = localStorage.getItem("firstname") + ' ' + localStorage.getItem("lastname");
  }

  @HostListener('document:click', ['$event'])
  handleMouseClick(event: MouseEvent): void {
    this.routeTitleService.updateTitleFromRoute(this.activatedRoute);
  }

  @HostListener('window:load')
  onLoad() {
    this.routeTitleService.updateTitleFromRoute(this.activatedRoute);
  }

  requestsummary_Page(){
     this.router.navigate(['requestsummary'])
  }
  

  setPageTitle(route: ActivatedRoute) {
    while (route.firstChild) {
      route = route.firstChild;
    }

    route.data.subscribe(data => {
      this.pageTitle = data['title'] || 'Home'; // Use the 'title' data property or set a default title
    });
  }

  setLanguage(text: string, lang: string, flag: string) {
    this.countryName = text;
    this.flagvalue = flag;
    this.cookieValue = lang;
    this.languageService.setLanguage(lang);
  }

  /**
   * Toggles the right sidebar
   */
  toggleRightSidebar() {
    this.settingsButtonClicked.emit();
  }

  /**
   * Toggle the menu bar when having mobile screen
   */
  toggleMobileMenu(event: any) {
    event.preventDefault();
    this.mobileMenuButtonClicked.emit();
    this.isMenuOpen = !this.isMenuOpen;    
  }

  /**
   * Logout the user
   */
  logout() {
    if (environment.defaultauth === 'firebase') {
      this.authService.logout();      
    } else {
      this.authFackservice.logout();
    }
    localStorage.clear();
    this.router.navigate(['/auth/login']);
  }

  /**
   * Fullscreen method
   */
  fullscreen() {
    document.body.classList.toggle('fullscreen-enable');
    if (
      !document.fullscreenElement && !this.element.mozFullScreenElement &&
      !this.element.webkitFullscreenElement) {
      if (this.element.requestFullscreen) {
        this.element.requestFullscreen();
      } else if (this.element.mozRequestFullScreen) {
        /* Firefox */
        this.element.mozRequestFullScreen();
      } else if (this.element.webkitRequestFullscreen) {
        /* Chrome, Safari and Opera */
        this.element.webkitRequestFullscreen();
      } else if (this.element.msRequestFullscreen) {
        /* IE/Edge */
        this.element.msRequestFullscreen();
      }
    } else {
      if (this.document.exitFullscreen) {
        this.document.exitFullscreen();
      } else if (this.document.mozCancelFullScreen) {
        /* Firefox */
        this.document.mozCancelFullScreen();
      } else if (this.document.webkitExitFullscreen) {
        /* Chrome, Safari and Opera */
        this.document.webkitExitFullscreen();
      } else if (this.document.msExitFullscreen) {
        /* IE/Edge */
        this.document.msExitFullscreen();
      }
    }
  }

  changeLayout(layoutMode: string) {
    this.theme = layoutMode;
    this.store.dispatch(changesLayout({ layoutMode }));
    this.store.select(getLayoutMode).subscribe((layout) => {
      document.documentElement.setAttribute('data-layout', layout)
    })
  }

  onChangeIcon()
  {
    switch(this.pageTitle){
      case 'DP': this.getIcon = 'icon-dp'; break;
      case 'MRP': this.getIcon = 'icon-mrp'; break;
      case 'BHP': this.getIcon = 'icon-bhp'; break;
      case 'Budget Signoff': this.getIcon = 'icon-budget_signoff'; break;
      case 'Budget Signoff Working': this.getIcon = 'icon-budget_signoff'; break;
      case 'Event Calendar': this.getIcon = 'icon-event_calendar'; break; 
      case 'Event Calendar Working': this.getIcon = 'icon-event_calendar'; break; 
      case 'Event Calendar-Historical': this.getIcon = 'icon-event_calendar'; break; 
      case 'Event Calendar Historical Working': this.getIcon = 'icon-event_calendar'; break; 
      case 'promo Quantity Grid': this.getIcon = 'icon-budget_signoff'; break;
      case 'Promo Upload': this.getIcon = 'icon-budget_signoff'; break;
      case 'Quantity Upload': this.getIcon = 'icon-budget_signoff'; break;
      case 'Sol final file': this.getIcon = 'icon-promo_qty'; break;
      case 'Promo Upload': this.getIcon = 'icon-budget_signoff'; break;
      case 'Promo Quantity Grid': this.getIcon = 'icon-budget_signoff'; break;
      case 'Account Comms': this.getIcon = 'icon-Sol_comms'; break;
      case 'TTS final file': this.getIcon = 'icon-sol_checks'; break;
      case 'SOL Upload': this.getIcon = 'icon-sol_checks'; break;
      case 'Promo qty grid-Mid month': this.getIcon = 'icon-mid_month_4'; break;
      case 'Budget Revision': this.getIcon = 'icon-mid_month_4'; break;
      case 'Budget Transfer': this.getIcon = 'icon-budget_signoff'; break;
      case 'SOL file- Mid Month': this.getIcon = 'icon-mid_month_4'; break;
      case 'PPM and fin view- Mid Month': this.getIcon = 'icon-mid_month_4'; break;
      case 'SOL Upload back-Mid Month': this.getIcon = 'icon-mid_month_4'; break;
      case 'CV Revision': this.getIcon = 'icon-mid_month_4'; break;
      case 'SOL (Regular + Midmonth)':this.getIcon = 'icon-sol_checks'; break;
      case 'SOL Regular':this.getIcon = 'icon-sol_checks'; break;
      case 'Budget Status': this.getIcon = 'icon-budget_signoff'; break;
      case 'New Promo Upload- Mid Month': this.getIcon = 'icon-mid_month_4'; break;
      case 'SOL release summary': this.getIcon = 'icon-budget_signoff'; break;
      case 'User status': this.getIcon = 'icon-admin'; break;
      case 'Update User': this.getIcon = 'icon-admin'; break;
      case 'Status Log': this.getIcon = 'icon-admin'; break;
      case 'Account': this.getIcon = 'icon-admin'; break;
      default: this.getIcon = 'bx-home'; break; 
    }
    return this.getIcon;
      
  }
  ChangeCase(data:string)
  {
    const splitString = data
      .split(' ')
      .map((s) => `${s[0].toUpperCase()}${s.slice(1)}`);

    return splitString.join(' ');
  }
}