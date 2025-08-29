import { Component, TemplateRef, ViewChild, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { BsModalService, BsModalRef } from 'ngx-bootstrap/modal';
import { ApiService } from 'src/app/services/api.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { Router, ActivatedRoute, NavigationEnd, RouterStateSnapshot } from '@angular/router';
import { RouteTitleService } from 'src/app/services/route-title.service';
import { filter } from 'rxjs/operators';
import { ShareMethodService } from 'src/app/services/share-method.service';
import { Location } from '@angular/common';
import { CommondataService } from 'src/app/services/commondata.service';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { BudgetsignoffWorkingComponent } from 'src/app/pages/budgetsignoff-working/budgetsignoff-working.component';
import { environment } from 'src/environments/environment';
// import { MatTooltipModule } from '@angular/material/tooltip';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'app-topbara',
  templateUrl: './topbara.component.html',
  styleUrls: ['./topbara.component.css'],
})
export class TopbaraComponent implements OnInit, OnDestroy {
  // Variables
  showUpload : boolean = false;
  enabledUpload : boolean = false;
  showCV_Message : boolean = false;
  defaultMessage_whenUpload : string = '' ;
  private subscription: Subscription;  // this is for to open the upload popup 
  private subscriptionSelected: Subscription;  // this is for to open the upload popup 
  private subscriptionSignedOff: Subscription;  // this is for to open the upload popup 
  fileType_for: any;
  presentMonth = new Date().getMonth();
  presentMonthName = new Date().toLocaleString('default', { month: 'long' });
  hasCreateAccess: any;
  hasUpdateAccess: any;
  hasViewAccess: any;
  monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  quartersToUpload = [];
  monthsToUpload = [];
  monthsToUploadCopy = [];
  loading = false;
  showerrorMessage = false;
  bhpDownloadSelectedFileType = 'regular';
  bhpUploadSelectedFileType = 'regular';
  bhpfileselected = false;
  simpleerrorMessage: any;
  totalCount: any;
  errorCount: any;
  selectedFile: File = null;
  bsModalRef: BsModalRef;
  quarters: string[] = [];
  months: string[] = [];
  selectedQuarter = '';
  selectedMonth = '';
  selectedFile1: any;
  base64String: any;
  resLink: any;
  resMessage: any;
  resCode: any;
  quarterselected: any;
  myObserver: any;
  request_id: any;
  CanCreate: any;
  errorFilelink: any;
  errorMessage: any;
  QuarterMonth: any;
  pageTitle = '';
  pageTitleData: string[] = ['Home', 'Dashboard', 'Customer', 'Product', ''];
  isDownloadTemp = false;
  isUploadFile = false;
  isFileSelected = false;
  currentRoute: any;
  listofUploadModules: string[] = ['MRP', 'DP', 'BHP','Budget Signoff', 'Budget Signoff Working','SOL Upload','CV Revision','SOL Upload back-Mid Month','Promo qty grid-Mid month','Budget Revision'];
  UmodalData: any;
  ttPath: any;
  CurPath: any;
  uploadableQuarter: any;
  uploadableMonths: any;
  uploadableEnable: any;
  selectedMonths: string[] = [];
  enabledQuater: string;
  // BHP Related Variables
  approver_mail_id: any;
  approver_name: any;
  cut_off_date: any;
  showSelect: boolean = true;
  showShare: boolean = false;
  hideQuarter: boolean = true;
  solUploadPopupHead ='Upload SOL file';
  uploadForm ='';
  modalRef: BsModalRef;
  isClickBlocked: boolean= false;
  today = new Date();
  showQuarterMonths: boolean = true;
  showQuarter: boolean = true;  
  currentContext: string;
  upload_option : any;
  messageForCV_Revision : any;
  budget_revision_month: number;
  enableM1: any;
  enableM2: any;
  enableM3: any;
  
  emailIDs: string = '';
  emailError: string | null = null;
  restrictedDomains: string[] = ['gmail.com', 'yahoo.com', 'google.com']; // default fallback


  @ViewChild('templateforMRP') openTemplateforMRP: TemplateRef<any>;
  @ViewChild('templateforBudgetRevision') templateforBudgetRevision: TemplateRef<any>;
  @ViewChild('templateforDp') openTemplateforDp: TemplateRef<any>;
  @ViewChild('handelError') handelErrorTemplate: TemplateRef<any>;
  @ViewChild('simpleErrorModal') simpleErrorTemplate: TemplateRef<any>;
  @ViewChild('timelinesNotactiveModal') timelinesNotactiveTemplate: TemplateRef<any>;
  @ViewChild('uploadedsuccessful') uploadedsuccessfulTemplate: TemplateRef<any>;
  @ViewChild('bhpDownloadHandler') bhpDownloadHandlerTemplate: TemplateRef<any>;
  @ViewChild('bhpUploadHandler') bhpUploadHandlerTemplate: TemplateRef<any>;
  @ViewChild('uploadBhpFile') uploadBhpFileTemplate: TemplateRef<any>;
  @ViewChild('uploadedsuccessful_OnlyForBHP') uploadBhpFileSucessfullTemplate: TemplateRef<any>;
  @ViewChild('templateforUploadSOL') openTemplateforSOL: TemplateRef<any>;
  @ViewChild('templateforUploadSolAccountComms') uploadTemplateForSolAccountComms: TemplateRef<any>;
  @ViewChild('shareConfirmationModal') shareModal: TemplateRef<any>;

  
  currentdownload: string;
  passedQuater: string;
  passedMonth: string;
  isDisabledicons: boolean = false;
  isDataAvail: boolean = false;
  enableMonthM: string;
  accountCommsFileTypeLabel: string = 'Singles'; // default
  accounts: string;
  
  isShareAllowedByData: boolean = false;

  constructor(
    private modalService: BsModalService,
    private sharedService: ShareMethodService,
    public api_service: ApiService,
    public Filedownload: FileDownloadService,
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private routeTitleService: RouteTitleService,
    private ULocation: Location,
    private commonData: CommondataService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.setupPageTitleSubscription();
    this.setupRouterEventSubscription();
    this.ttPath = this.router.url.replace('/','').toUpperCase();    
    // this.ttPath = localStorage.getItem("tts-path").toUpperCase();   
    if (this.router.url.replace('/','').toLowerCase()!='users')
      this.getQuarterAPI(this.router.url.replace('/','').toLowerCase());
    this.passedQuater = null;
    this.passedMonth = null;
    this.subscriptionSelected = this.sharedService.passSelectedMethod$.subscribe(data => {     
      if (data&&data.quarter&&data.quarter!=null) {
        this.passedQuater = typeof data.quarter =='object'? data.quarter.quarter:data.quarter;
        this.passedMonth = typeof data.quarter =='object'? data.quarter.month: data.month; 
        this.cdr.detectChanges();
      }
    });
    this.subscriptionSignedOff = this.sharedService.isSignedOffMethod$.subscribe(data => {   
      if (data&&data.module_from) {
        this.isDisabledicons = data.isSignedOff; 
        if(data&&(data.module_from =='midmonthqty'||data.module_from.toLowerCase() =='budgetrevision')&&data.dataAvail){
          this.isDataAvail = true;
        } else{
          this.isDataAvail = false;
        } 
        this.cdr.detectChanges();
      }else{
        this.isDisabledicons = false;
      }
    });

    this.sharedService.shareEnabled$.subscribe(enabled => {
      this.isShareAllowedByData = enabled;
    });

    this.subscription = this.sharedService.methodCalled$.subscribe(() => {
      console.log('open model called');
      this.openUploadModal();
    });
    setTimeout(()=> this.hideShow(),200)    
   

  }

  hideShow(){
    this.currentContext = this.router.url;
    const path = localStorage.getItem('tts-path');
    if(path == 'BUDGET SIGNOFF WORKING' || path == 'EVENT CALENDAR WORKING' || (path == 'EVENT CALENDAR WORKING')||(path=='EVENT CALENDAR HISTORICAL WORKING')){
      this.hideQuarter = false;
    } else{
      this.hideQuarter = true;
    }
    if((this.currentContext == "/eventcalendar")|| (this.currentContext == "/eventcalendarhistory")) {
      this.showQuarterMonths = false;
      this.showSelect = false;
      this.showQuarter = false;
    }else if (this.currentContext=='/users'){
      this.hideQuarter =false;
      this.showSelect = false;
      this.showQuarter = false;
    }else if (this.currentContext=='/update-users'){
      this.hideQuarter =false;
      this.showSelect = false;
      this.showQuarter = false;
    }
    else if(this.currentContext=='/status-log'){
      this.hideQuarter =false;
      this.showSelect = false;
      this.showQuarter = false;
    }else if(this.currentContext=='/account')
    {
      this.hideQuarter =false;
      this.showSelect = false;
      this.showQuarter = false;
    }
    else if(this.currentContext == "/budgetworking") {this.showSelect = false;this.showQuarter = false;}
    else if(this.currentContext == "/budgetsignoff"){ this.showSelect = false;this.showQuarter = true;}
    else if(this.currentContext == "/budget-status"){ this.showSelect = false;this.showQuarter = true;}
    else if(this.currentContext == "/budgetrevision"){ this.showSelect = true;this.showQuarter = true;this.showQuarterMonths = false}
    else if(this.currentContext == "/SolPlannedVsActuals"){ this.showSelect = false;this.showQuarter = true;}
    else if(this.currentContext == "/budget-transfer"){ this.showSelect = false;this.showQuarter = true;}
    // else if(this.currentContext == "/promoqtyupload"){ this.showSelect = false;this.showQuarter = false; this.showQuarterMonths = false;}
    else{
      this.showQuarter = true;
      this.showSelect = true;
      this.showQuarterMonths = true;
    }
    if(this.currentRoute == 'CV Revision'||this.currentRoute=='cvrevision'||this.currentContext=='/cvrevision'){
      this.showSelect = false;
    }
    if(this.currentContext == "/solaccountcomms"){
      this.showShare = true;
      this.accounts = sessionStorage.getItem('sol_account_comms_selected_account');

    }
    
  }

  ngOnDestroy(): void {
    this.myObserver.unsubscribe();
    this.subscription.unsubscribe();
    this.subscriptionSelected .unsubscribe();
    this.subscriptionSignedOff .unsubscribe();
  }

  setupPageTitleSubscription() {
    this.routeTitleService.pageTitle$.subscribe(route => {
      this.currentRoute = route;
      if((this.currentRoute == 'CV Revision' ||this.currentContext=='/cvrevision')&&  this.uploadableQuarter && (this.selectedQuarter == this.uploadableQuarter[0])){
         this.showCV_Message = true;
      } else {
         this.showCV_Message = false;
      }
      this.checkPermissions();
    });
  }

  setupRouterEventSubscription() {
    this.myObserver = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.setPageTitle(this.activatedRoute);
        this.selectedMonth = this.months[0];//for resetting selected month as first month 
      });
      this.hideShow();
  }

  checkPermissions() {  
    if (this.listofUploadModules.includes(this.currentRoute)) {
      let mapData = this.mapCurrentRouteToData(this.currentRoute);
      this.CanCreate = this.api_service.getUserPemission(mapData, 'cancreate');
      this.isDownloadTemp = this.CanCreate == 1;
      this.isUploadFile = this.CanCreate == 1;
      localStorage.setItem('canCreate', this.CanCreate);
    } else {
      let mapData = this.mapCurrentRouteToData(this.currentRoute);
      this.CanCreate = this.api_service.getUserPemission(mapData, 'cancreate');
      this.isDownloadTemp = false;
      this.isUploadFile = false;
      localStorage.setItem('canCreate', this.CanCreate);
    }

    if(this.currentContext == "/solaccountcomms"){
      let mapData = this.mapCurrentRouteToData(this.currentRoute);
      this.hasCreateAccess = this.api_service.getUserPemission(mapData, 'cancreate');
      this.hasUpdateAccess = this.api_service.getUserPemission(mapData, 'canupdate');
      this.hasViewAccess   = this.api_service.getUserPemission(mapData, 'canview');
    }
  }

 
  get isShareEnabled(): boolean {
    return this.hasUpdateAccess === 1 && this.isShareAllowedByData;
  }
  
  

  mapCurrentRouteToData(route: string): string { 
        // if(route == '')
    // {
      switch (this.router.url.replace('/','').toUpperCase()){
        case 'EVENTSUMMARY':
          return '104'
        case 'EVENTCALENDAR':
          return '104'
        case 'DP':
          return '103'    
        case 'BHP':
          return '101'  
        case 'MRP':
          return '102'
        case 'BUDGETSIGNOFF':
          return '105';
        case 'BUDGETWORKING':
          return '105';
        case 'SOLPLANNEDVSACTUALS':
          return '105';
        case 'SOLUPLOAD':
          return '115';
        case 'TTSFINALFILE':
          return '116';
        case 'SOLFINALFILE':
          return '117';
        case 'CVREVISION':
          return '119';
        case 'SOLUPLOADBACKMIDMONTH':
          return '122';
        case 'MIDMONTHQUANTITY':
          return '111';
        case 'BUDGETREVISION':
          return '107';
        case 'BUDGET-TRANSFER':
          return '129';
        case 'SOLACCOUNTCOMMS':
          return '130'
      }
    // }
    // else
    // {
     
    //   switch (route) {
    //     case 'DP':
    //       return '103';
    //     case 'BHP':
    //       return '101';
    //     case 'MRP':
    //       return '102';
    //     // case 'Budget Signoff':
    //     //   return '105';
    //     case 'Budget Signoff Working':
    //       return '105';
    //     case 'Event Calendar':
    //       return '104';  
    //     default:
    //       return '';
    //   }      
    // }
   
   
  }

  async setPageTitle(route: ActivatedRoute) {
    while (route.firstChild) {
      route = route.firstChild;
    }
    this.currentContext = this.router.url;
    console.log('xxxxxxxxxxxxxx',this.showQuarter);
    await route.data.subscribe(data => {
      this.pageTitle = data['title'] || 'Home';
      this.ttPath =  this.router.url.replace('/','').toUpperCase();//localStorage.getItem("tts-path").toUpperCase();
      this.hideShow();
      if (this.router.url.replace('/','').toLowerCase()!='users')
        this.getQuarterAPI(this.ttPath.toLowerCase());
      
    });
    
  }

  async getQuarterAPI(data: any) {
    try {
    this.api_service.callDynamicMethodView(data).subscribe(
      (response) => {
        if((this.ttPath == 'EVENTCALENDAR') || (this.ttPath == 'EVENTSUMMARY')){
          this.isDownloadTemp = false;
          this.isUploadFile = false;
        }
        this.upload_option =  response.upload_option;
        if(response.user_message&&response.user_message.length > 0){
           this.defaultMessage_whenUpload = response.user_message;
        }
        this.setupUploadOptions(response);
        this.QuarterMonth = response;
        this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'pending' && key !== 'cv' && key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message' && key !== 'm1' && key !== 'm2' && key !== 'm3' && key !== 'Budget');
        this.setDefaultQuarterAndMonth();
        this.setupUploadableMonths(response);
        if(this.currentRoute == 'CV Revision'||this.currentRoute=='EVENT EXTENSION'||(this.currentRoute =='Event Calendar Historical Working')){
          this.showSelect = false;
          if(response.upload_option == 'disable'){
            this.isDisabledicons = true;
          }
          this.showCV_Message = true;
          this.messageForCV_Revision = response.cv;
       } else {
          this.showCV_Message = false;
       }
      },
      (error) => {
        this.upload_option = ''
        console.error('Error fetching data:', error);
      }
    );
    this.checkCreatePermissions();
  }
  catch (error) {
    console.error('Error fetching data:', error);
  } 
  }

  downloadSuccessToast(){
    this.modalRef.hide();
    this.Filedownload.openSnackBar_2("Error file downloaded successfully", 1);
  }

  setupUploadOptions(response: any) {
    this.quartersToUpload = [];
    this.monthsToUpload = [];
    if (response.upload_option === "enable") {
      const enabledData = response.enable;
      const enableKey = Object.keys(enabledData);
      this.enabledQuater = enableKey[0];
      for (const key in enabledData) {
        if (enabledData.hasOwnProperty(key)) {
          this.quartersToUpload.push(key);
          this.monthsToUpload.push(...enabledData[key]);
        }
      }
    }
    if (response.FileType) {
      this.fileType_for = response.FileType;
    }
  }

  setupUploadableMonths(response: any) {
    if (response.upload_option == 'enable') {
      this.uploadableEnable = response.enable;
      this.uploadableQuarter = Object.keys(response.enable);
      this.uploadableMonths = Object.values(response.enable)[0];
      if (this.uploadableMonths.length == 3) {
        //this.uploadableMonths.unshift('ALL');
      }     
      this.budget_revision_month = this.months.indexOf(this.selectedMonth);
      this.budget_revision_month = ( this.budget_revision_month+1);
      if (response.m1&&response.m2&&response.m3){
        this.enableM1 = response.m1 === 'True';
        this.enableM2 = response.m2 === 'True';
        this.enableM3 = response.m3 === 'True';
        let trueCount= 0;
        if (this.enableM1)
          trueCount++;
        if (this.enableM2)
          trueCount++;
        if (this.enableM3)
          trueCount++;
        this.enableMonthM =trueCount==3?'M1':trueCount==2?'M2':'M3';
      }
    }else{
      this.enabledQuater=null;//need to confirm 
    }
  }

  checkCreatePermissions() {
    switch (this.pageTitle) {
      case 'DP':
        this.CanCreate = this.api_service.getUserPemission('103', 'cancreate');
        break;
      case 'MRP':
        this.CanCreate = this.api_service.getUserPemission('102', 'cancreate');
        break;
      case 'BHP':
        this.CanCreate = this.api_service.getUserPemission('101', 'cancreate');
        break;
      case 'Budget Signoff Working':
        this.CanCreate = this.api_service.getUserPemission('105', 'cancreate');
        break;
      case 'CV Revision':
        this.CanCreate = this.api_service.getUserPemission('119', 'cancreate');
        break;
      case 'SOL Upload back-Mid Month':
        this.CanCreate = this.api_service.getUserPemission('122', 'cancreate');
        break;      
      case 'Promo qty grid-Mid Month':
        this.CanCreate = this.api_service.getUserPemission('111', 'cancreate');
        break;  
      case 'budgetrevision':
        this.CanCreate = this.api_service.getUserPemission('107', 'cancreate');
        break;    
    }
    this.isDownloadTemp = this.CanCreate == 1;
    this.isUploadFile = this.CanCreate == 1;
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile && this.selectedFile.name.endsWith('.csv')) {
      this.errorMessage = '';
      this.base64(event);
      this.isFileSelected = true;
      this.bhpfileselected = true;
      if(this.selectedMonths.length == 0){
        this.showerrorMessage = true;
      }else{
        this.showerrorMessage = false;
      }
    } else {
      this.isFileSelected = false;
      this.bhpfileselected = false;
      this.showerrorMessage = true;
      this.errorMessage = 'Please select a .csv file';
      if (this.CurPath == 'DP' && this.selectedMonths.length == 0) {
        this.selectedMonths = this.monthsToUpload[0];
      }
    }
  }

  clearError() {
    this.errorMessage = '';
  }

  downloadTemplate(template?: TemplateRef<any>) {
   // this.currentdownload = localStorage.getItem('tts-path');
    this.currentdownload = this.router.url.replace('/','').toUpperCase();
    switch (this.currentdownload) { 
      case 'CVREVISION': 
        if (this.selectedQuarter != this.enabledQuater){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }      
        this.Filedownload.downLoadCVTempFile(environment.pyApiurl+'api/ss/cv_template', 'CV_Download.csv', this.selectedQuarter);
        break;
      case 'MRP': 
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }        
        this.Filedownload.downloadFileFromURL(environment.pyApiurl+'api/ss/mrp_template', 'MRP_Download.csv');
        // this.Filedownload.downloadFileFromURL('https://tts-pro-stg.hulcd.com/api/ss/mrp_template', 'MRP_Download.csv');
        break;
      case 'DP':  
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }       
        this.Filedownload.downloadFileFromURL(environment.pyApiurl+'api/ss/dp_template', 'DP_Download.csv');
        break;
      case 'BHP':
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }   
        this.modalRef = this.modalService.show(this.bhpDownloadHandlerTemplate, { class: 'modal-dialog-centered' });
        break;
      case 'BUDGET SIGNOFF WORKING':
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }  
        this.Filedownload.downloadFileTemplateFromURL(environment.pyApiurl+'api/ss/budget_signoff_template', 'BudgetSignOff_Download.csv',null);
        break;
      case 'BUDGETWORKING':
          if (!this.showUpload){
            this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
            break;
          }  
          this.Filedownload.downloadFileTemplateFromURL(environment.pyApiurl+'api/ss/budget_signoff_template', 'BudgetSignOff_Download.csv',null);
          break;
      case 'BUDGET SIGNOFF':
          if (!this.showUpload){
            this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
            break;
          }  
          this.Filedownload.downloadFileTemplateFromURL(environment.pyApiurl+'api/ss/budget_signoff_template', 'BudgetSignOff_Download.csv',null);
          break;
      case 'BUDGETSIGNOFF':
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }  
        this.Filedownload.downloadFileTemplateFromURL(environment.pyApiurl+'api/ss/budget_signoff_template', 'BudgetSignOff_Download.csv',null);
        break;
      case 'SOLUPLOAD':
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }       
        this.Filedownload.downLoadSolTempFile(environment.pyApiurl+'api/ss/sol_template', 'SOL_Upload_Download.csv',this.selectedQuarter,this.selectedMonth);
        break;
      case 'SOL UPLOAD':
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }
        this.Filedownload.downLoadSolTempFile(environment.pyApiurl+'api/ss/sol_template', 'SOL_Upload_Download.csv',this.selectedQuarter,this.selectedMonth);
        break;
      
      case 'SOLUPLOADBACKMIDMONTH':
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }
        this.Filedownload.downLoadSolTempFile(environment.pyApiurl+'api/ss/sol_rev_template', 'SOL_Upload_Download.csv',this.selectedQuarter,this.selectedMonth);
        break;
      case 'MIDMONTHQUANTITY':
        if (!this.showUpload){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }
        this.Filedownload.downLoadSolTempFile(environment.pyApiurl+'api/ss/promo_quantity_rev_template', 'SOL_Upload_Download.csv',this.selectedQuarter,this.selectedMonth);
        break;
      case 'BUDGETREVISION':
        if (this.enableMonthM==null||this.enableMonthM==undefined){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          break;
        }        
        let monthIndex = this.months.indexOf(this.selectedMonth);
        monthIndex = (monthIndex+1);
        const result = this.enableMonthM.split(/(?<=\D)(?=\d)/);
        if (monthIndex==parseInt(result[1])&&this.selectedQuarter == this.enabledQuater){
          this.Filedownload.downLoadSolTempFile(environment.pyApiurl+'api/ss/budget_rev_template', 'Budget_Revision_Download.csv',this.selectedQuarter,'M'+monthIndex);
          break;
        } else{
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
        }
                
    }
  }

  bhpDownloadTemplate(bhpDownloadTemplate: string) {
    const baseURL = environment.pyApiurl+'api/ss/bhp_template';
    const url = `${baseURL}?file_type=${bhpDownloadTemplate}`;
    const fileName = bhpDownloadTemplate === 'regular' ? 'BHP_Regular_Download.csv' : 'BHP_Exception_Download.csv';
    this.Filedownload.downloadFileFromURL(url, fileName);
    this.modalRef.hide();
  }

  openUploadModal(template?: TemplateRef<any>,event?) {
      // Emit the event to call the method in BudgetWorkingComponent
      //this.api_service.callMethodto_OpenBudgetPopUP();
      if (this.isClickBlocked) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      this.isClickBlocked = true;
      setTimeout(() => {
        this.isClickBlocked = false;
      }, 1000);

      let currentURL = this.router.url.replace('/','').toUpperCase(); 
      this.CurPath = this.router.url.replace('/','').toUpperCase(); 
      // We are calling this when timelines are not active only pythone view api data we are allowing the user to upload 
      if(this.upload_option != 'disable' &&this.defaultMessage_whenUpload==''&& (localStorage.getItem('tts-path') == "BUDGET SIGNOFF WORKING")){
        this.api_service.triggerAddingBudgetPopup();
        return;
      }else if(this.upload_option != 'disable' &&this.defaultMessage_whenUpload.length>0&& (localStorage.getItem('tts-path') == "BUDGET SIGNOFF WORKING"||this.CurPath=='BUDGETSIGNOFF')){
        this.modalRef = this.modalService.show(this.simpleErrorTemplate, { class: 'modal-dialog-centered' });
        return;
      }
      if(this.uploadableMonths !== undefined || null){
        let isSelectedMonth = this.uploadableMonths.includes(this.selectedMonth);
        let isSelectedQuarter = this.uploadableQuarter.includes(this.selectedQuarter);
        if(isSelectedMonth == false || isSelectedQuarter == false){
          if( this.showUpload == false && this.defaultMessage_whenUpload.length == 0 && this.currentRoute == 'DP'){
           this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
            return;
          }  
        }

        if(isSelectedMonth == false || isSelectedQuarter == false){
        if( this.showUpload == false && this.defaultMessage_whenUpload.length == 0 && this.currentRoute == 'BHP'){
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
          return;
        }   
      }
      if(this.currentRoute != 'CV Revision'&&this.currentRoute != 'BUDGET SIGNOFF' && this.showUpload == false && this.defaultMessage_whenUpload.length == 0 && !isSelectedMonth){
        this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
        return;
      }
      if( (localStorage.getItem('tts-path') == "BUDGET SIGNOFF WORKING") || this.CurPath == 'BUDGETSIGNOFF'){
        this.router.navigate(['/budgetworking']);
        //this.api_service.triggerAddingBudgetPopup();
       // return;
      }
         } 
    this.bhpfileselected = false;
    this.isFileSelected = false;
    this.clearError();
    //this.CurPath = localStorage.getItem('tts-path');
    if((localStorage.getItem('tts-path') == "BUDGET SIGNOFF WORKING") && this.upload_option == 'disable' && this.defaultMessage_whenUpload == 'Budget request pending for the approval'){
      this.defaultMessage_whenUpload = "Budget request pending for the approval";
      this.modalRef = this.modalService.show(this.simpleErrorTemplate, { class: 'modal-dialog-centered' });
      return;
    }

    if (!this.uploadableQuarter ||this.uploadableQuarter.length <= 0) {
      this.simpleerrorMessage = "Timelines are not active to upload";
      this.modalRef = this.modalService.show(this.simpleErrorTemplate, { class: 'modal-dialog-centered' });
      return;
    }

    switch (this.CurPath) {                 
      case 'BHP':
        this.defaultMessage_whenUpload = '';
        this.api_service.callDynamicMethodView('bhp').subscribe(
          (response) => {
            if(response.user_message.length > 0){
               this.defaultMessage_whenUpload = response.user_message;
            }
            
            this.setupUploadOptions(response);
            this.QuarterMonth = response;
            this.quarters = Object.keys(this.QuarterMonth).filter(key => key !== 'upload_option' && key !== 'enable' && key !== 'FileType' && key !== 'user_message');
           // this.setDefaultQuarterAndMonth();//need to check and confirm
            this.setupUploadableMonths(response);
            if(this.defaultMessage_whenUpload.length > 0){
              this.modalRef = this.modalService.show(this.simpleErrorTemplate, { class: 'modal-dialog-centered' });
              return;
            } else {
                      // this.selectedMonths.length = 0;
                this.selectedMonths = this.uploadableMonths;
                this.isFileSelected = false;
                this.bhpUploadSelectedFileType = this.monthsToUpload[0] == 'ALL' ? 'Regular' : 'Exception';
                this.modalRef = this.modalService.show(this.uploadBhpFileTemplate, { class: 'modal-dialog-centered' });
            }
          },
          (error) => {
            console.error('Error fetching data:', error);
          }
        );
        this.checkCreatePermissions();
        break;
      case 'DP':
        //this.selectedMonths = [];
        this.selectedMonths = this.uploadableMonths;
        this.modalRef = this.modalService.show(this.openTemplateforDp, { class: 'modal-dialog-centered' });
        break;
      case 'MRP':
        this.modalRef = this.modalService.show(this.openTemplateforMRP, { class: 'modal-dialog-centered' });
        break;
      case 'SOLUPLOAD':
        this.solUploadPopupHead ='Upload SOL file';
        this.uploadForm = 'SOLUPLOAD';
        this.modalRef = this.modalService.show(this.openTemplateforSOL, { class: 'modal-dialog-centered' });
          break; 
      case 'SOLUPLOADBACKMIDMONTH':  
        this.solUploadPopupHead ='Upload SOL file';
        this.uploadForm = 'SOLUPLOADBACKMIDMONTH';
        this.modalRef = this.modalService.show(this.openTemplateforSOL, { class: 'modal-dialog-centered' });
        break; 
      case 'MIDMONTHQUANTITY':
        if(!this.isDataAvail){
          this.solUploadPopupHead ='Upload Promo Quantity File';
          this.uploadForm = 'MIDMONTHQUANTITY';
          this.modalRef = this.modalService.show(this.openTemplateforSOL, { class: 'modal-dialog-centered' });
          break;
        } else {
            this.api_service.triggerReupoload_midMonth_qty();
          break;
        }
      case 'BUDGETREVISION':
        let monthIndex = this.months.indexOf(this.selectedMonth);
        monthIndex = (monthIndex+1);
        const result = this.enableMonthM.split(/(?<=\D)(?=\d)/);
        if (monthIndex==parseInt(result[1])){
          if(!this.isDataAvail){
            this.modalRef = this.modalService.show(this.templateforBudgetRevision, { class: 'modal-dialog-centered' });
            break;
          }else {
            this.api_service.triggerReupoload_Budget_Revison();
            break;
          }
        } else{
          this.modalRef = this.modalService.show(this.timelinesNotactiveTemplate, { class: 'modal-dialog-centered' });
        }
      // case 'CVREVISION':
      //   this.api_service.triggerAddCV_revision();
      //   break;

      case 'SOLACCOUNTCOMMS':
        const selectedTab = sessionStorage.getItem('solAccountCommsSelectedTab');

        switch (selectedTab) {
          case 'Singles':
            this.accountCommsFileTypeLabel = 'Singles';
            break;
          case 'Combos':
            this.accountCommsFileTypeLabel = 'Combos';
            break;
          case 'CartRules':
            this.accountCommsFileTypeLabel = 'CartRules';
            break;
          case 'Others':
            this.accountCommsFileTypeLabel = 'Others';
            break;
          default:
            this.accountCommsFileTypeLabel = 'Singles';
            break;
        }

        this.modalRef = this.modalService.show(this.uploadTemplateForSolAccountComms, {
          class: 'modal-dialog-centered'
        });
        break;
    }
    if(this.upload_option != 'disable' && (localStorage.getItem('tts-path') == "CV REVISION")){
      this.api_service.triggerAddCV_revision();
      return;
    }
  }

  // validateEmails(): boolean {
  //   if (!this.emailIDs) {
  //     this.emailError = 'Please enter at least one email address.';
  //     return false;
  //   }
  
  //   const emails = this.emailIDs
  //     .split(',')
  //     .map(e => e.trim())
  //     .filter(e => e);
  
  //   const invalidFormatEmails = emails.filter(
  //     email => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  //   );
  
  //   const restrictedDomains = ['gmail.com', 'yahoo.com'];
  //   const restrictedEmails = emails.filter(email =>
  //     restrictedDomains.some(domain => email.toLowerCase().endsWith(`@${domain}`))
  //   );
  
  //   if (invalidFormatEmails.length > 0) {
  //     this.emailError = `Invalid email format: ${invalidFormatEmails.join(', ')}`;
  //     return false;
  //   }
  
  //   if (restrictedEmails.length > 0) {
  //     this.emailError = `Restricted domains: ${restrictedEmails.join(', ')}`;
  //     return false;
  //   }
  
  //   this.emailError = null;
  //   return true;
  // }

  onEmailChange() {
    if (!this.emailIDs || this.emailIDs.trim() === '') {
      this.emailError = null;
    }
  }
   

fetchRestrictedDomains() {
  const data = {
    email: localStorage.getItem('email'),
  };

  this.api_service.validateEmailDomains(data).subscribe((response: any) => {
    if (response?.data?.length > 0) {
      const domainEntry = response.data.find((d: any) => d.key_name === 'mail_domains');
      if (domainEntry?.key_value) {
        this.restrictedDomains = domainEntry.key_value
          .split(',')
          .map((d: string) => d.trim().toLowerCase());
      }
    }
  });
}

validateEmails(): boolean {
  if (!this.emailIDs) {
    this.emailError = 'Please enter at least one email address.';
    return false;
  }

  const emails = this.emailIDs
    .split(',')
    .map(e => e.trim())
    .filter(e => e);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const invalidFormatEmails = emails.filter(email => !emailRegex.test(email));

  const restrictedEmails = emails.filter(email =>
    this.restrictedDomains.some(domain => email.toLowerCase().endsWith(`@${domain}`))
  );

  if (invalidFormatEmails.length > 0) {
    this.emailError = `Invalid email format: ${invalidFormatEmails.join(', ')}`;
    return false;
  }

  if (restrictedEmails.length > 0) {
    this.emailError = `Restricted domains: ${restrictedEmails.join(', ')}`;
    return false;
  }

  this.emailError = null;
  return true;
}

  onShareClick() {
    this.emailIDs = '';
    this.emailError = null;
    this.fetchRestrictedDomains();  // fetch before showing modal
    this.modalRef = this.modalService.show(this.shareModal, { class: 'modal-dialog-centered' });
  }
  
  
  validateAndShare() {
    if (this.validateEmails()) {
      this.shareFile();
    }
  }
  
  shareFile() {
    const shareSolAccountCommsData = {
      email: localStorage.getItem('email'),
      account: sessionStorage.getItem('sol_account_comms_selected_account'),
      month: this.selectedMonth,
      quarter: this.uploadableQuarter[0],
      isSOLSignedOff: sessionStorage.getItem('isSOLSignedOff') === 'true',
      toEmailIds: this.emailIDs
    };
  
    this.api_service.shareSolAccountCommsData(shareSolAccountCommsData).subscribe((response: any) => {
      console.log("shareFile response: ", response);
      // optionally hide modal or show toast here
      this.Filedownload.openSnackBar_2(response.message, 1);

      this.modalRef.hide();
    });
  }

  // onShareClick(){
  //   this.emailIDs = '';
  //   this.emailError = null;
  //   let data = {
  //     email: localStorage.getItem('email'),
  //   }
  //   this.api_service.validateEmailDomains(data).subscribe((response:any) => {
  //     console.log('response',response)
  //   })
  //   this.modalRef = this.modalService.show(this.shareModal, { class: 'modal-dialog-centered' });
  // }


  bhpUpload_csv_File(){
    this.modalRef.hide();
    this.uploadFile();
    // this.modalRef = this.modalService.show(this.uploadedsuccessfulTemplate, {
    //   class: 'modal-dialog-centered'
    // });
  }

  uploadFile(template?: TemplateRef<any>) {
    const year = this.today.getFullYear();
    let trueCount = 0;
    if (this.enableM1)
      trueCount++;
    if (this.enableM2)
      trueCount++;
    if (this.enableM3)
      trueCount++;
    const payload = {
      username: localStorage.getItem('username'),
      email: localStorage.getItem('email'),
      roleid: localStorage.getItem('roleid'),
      rolename: localStorage.getItem('rolename'),
      token: localStorage.getItem('token'),
      file: this.base64String,
      quarter: this.uploadableQuarter[0],
      month: this.selectedMonths.filter(month => month !== 'All').join(",") || this.monthsToUpload[0] || 'All',
      year: year.toString(),
      FileType: this.fileType_for,
      m_type: trueCount==3?'M1':trueCount==2?'M2':'M3'
    };

    switch (this.CurPath) {
      case 'MRP':
        this.mrp_validation(payload, template);
        break;
      case 'DP':
        this.dp_validation(payload, template);
        break;
      case 'BHP':
        this.bhp_validation(payload, template);
        break;
      case 'SOLUPLOAD':
        this.sol_validation(payload, template);
        break; 
      case 'SOLUPLOADBACKMIDMONTH':
        this.mid_month_sol_validation(payload, template);
        break;  
      case 'MIDMONTHQUANTITY':
        this.mid_month_promo_qty_validation(payload, template);
        break;
      case 'BUDGETREVISION':
        this.budget_revision_validation(payload, template);
        break;
        case 'SOLACCOUNTCOMMS':
          const selectedTab = sessionStorage.getItem('solAccountCommsSelectedTab');
    
          let file_type = 'singles';
          let request_type = 'singles';
    
          switch (selectedTab) {
            case 'Combos':
              file_type = 'virtual_combos';
              request_type = 'virtual_combos';
              break;
            case 'CartRules':
              file_type = 'cart_rules';
              request_type = 'cart_rules';
              break;
            case 'Others':
              file_type = 'coe_others';
              request_type = 'coe_others';
              break;
          }
    
          const solAccountCommspayload = {
            username: localStorage.getItem('username'),
            email: localStorage.getItem('email'),
            year: year.toString(),
            account: sessionStorage.getItem('sol_account_comms_selected_account'),
            month: this.selectedMonths.filter(month => month !== 'All').join(",") || this.monthsToUpload[0] || 'All',
            quarter: this.uploadableQuarter[0],
            file: this.base64String,
            file_type: file_type,
            request_type: request_type
          };
    
          this.uploadSolAccountComms(solAccountCommspayload, template);
          break;
    }
  }

  budget_revision_validation(payload, template){
    this.modalRef.hide();
    this.loading = true;
    payload.month = this.selectedMonth;
    this.api_service.budget_revision_File_Upload(payload).subscribe((response: any) => {
      // if(response.message.length > 1){
      //   this.Filedownload.openSnackBar_2('SOL file Uploaded successfully',1);
      //   this.loading = false;
      //   return;
      // }
      this.loading = false;
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        this.resMessage = response.message;
        this.Filedownload.openSnackBar_2('Budget Revision file uploaded successfully',1);
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'BUDGETREVISION',isuploadSuccess:true,'enableUpload':true };
        this.sharedService.triggerMethod(data);
        this.loading = false;
        return;
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(()=>  this.openErrorModal(this.totalCount),500); 
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(()=> this.openSimpleErrorModal(this.simpleerrorMessage),500);
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }
    },error=>{
      this.loading = false;
    });
  }

  mrp_validation(payload, template){
    this.modalRef.hide();
    this.loading = true;
    this.api_service.mrp_File_Upload(payload).subscribe((response: any) => {
      if (response.message_code == "200") {
        this.selectedMonths = [];
        this.resMessage = response.message;
        this.totalCount = response.total_count;
        setTimeout(()=> this.openSuccessModal(template),500);
        this.isFileSelected = false;
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'MRP' };
        this.sharedService.triggerMethod(data);
        this.loading = false;
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
          this.totalCount = response.total_count;
          this.errorCount = response.error_count;
          setTimeout(()=> this.openErrorModal(template),500);
          this.isFileSelected = false;
          this.selectedMonths = [];
          this.loading = false;
          return;
        }
        this.ErrorHandlingAPI201(response, template);
        
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(()=> this.openSimpleErrorModal(template),500);
        this.isFileSelected = false;
        this.selectedMonths = [];
        this.loading = false;
      }
    });
  }

  sol_validation(payload, template){
    this.modalRef.hide();
    this.loading = true;
    this.api_service.sol_File_Upload(payload).subscribe((response: any) => {
      // if(response.message.length > 1){
      //   this.Filedownload.openSnackBar_2('SOL file Uploaded successfully',1);
      //   this.loading = false;
      //   return;
      // }
      this.loading = false;
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        this.resMessage = response.message;
        this.Filedownload.openSnackBar_2('SOL file uploaded successfully',1);
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'SOLUPLOAD' };
        this.sharedService.triggerMethod(data);
        this.loading = false;
        return;
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(()=>  this.openErrorModal(this.totalCount),500); 
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(()=> this.openSimpleErrorModal(this.simpleerrorMessage),500);
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }
    },error=>{
      this.loading = false;
    });
  }

  mid_month_sol_validation(payload, template){
    this.modalRef.hide();
    this.loading = true;
    this.api_service.mid_month_sol_File_Upload(payload).subscribe((response: any) => {     
      this.loading = false;
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        this.resMessage = response.message;
        this.Filedownload.openSnackBar_2('Mid Month SOL file uploaded successfully',1);
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'SOLUPLOADBACKMIDMONTH' };
        this.sharedService.triggerMethod(data);
        this.loading = false;
        return;
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(()=>  this.openErrorModal(this.totalCount),500); 
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(()=> this.openSimpleErrorModal(this.simpleerrorMessage),500);
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }
    },error=>{
      this.loading = false;
    });
  }

  mid_month_promo_qty_validation(payload, template){
    this.modalRef.hide();
    this.loading = true;
    this.api_service.mid_month_promo_qty_upload(payload).subscribe((response: any) => {     
      this.loading = false;
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        this.resMessage = response.message;
        this.Filedownload.openSnackBar_2('Promo quantity uploaded successfully',1);
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'MIDMONTHQUANTITY' };
        this.sharedService.triggerMethod(data);
        this.loading = false;
        return;
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(()=>  this.openErrorModal(this.totalCount),500); 
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(()=> this.openSimpleErrorModal(this.simpleerrorMessage),500);
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }
    },error=>{
      this.loading = false;
    });
  }

 

  uploadSolAccountComms(payload, template){
    this.modalRef.hide();
    this.loading = true;
    this.api_service.solAccountCommsUpload(payload).subscribe((response: any) => {     
      this.loading = false;
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        console.log("i'm here already");
        this.resMessage = response.message;
        this.loading = false;
        this.Filedownload.openSnackBar_2('Promo quantity uploaded successfully',1);
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'SOLACCOUNTCOMMS' };
        this.sharedService.triggerMethod(data);
        this.loading = false;
        return;
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(()=>  this.openErrorModal(this.totalCount),500); 
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(()=> this.openSimpleErrorModal(this.simpleerrorMessage),500);
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }
    },error=>{
      this.loading = false;
    });
  }


  ErrorHandlingAPI201(response, template)
  {
    if (response.message_code == "201") {
      this.simpleerrorMessage = response.message;
      this.openSimpleErrorModal(template);
      this.isFileSelected = false;
      return;
    }
  }

  dp_validation(payload, template){
    this.modalRef.hide();
    this.loading = true;
    this.api_service.dp_File_Upload(payload).subscribe((response: any) => {
      if (response.message_code == "200") {
        this.resMessage = response.message;
        this.totalCount = response.total_count;
        this.isFileSelected = false;
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle :'DP'};
        this.sharedService.triggerMethod(data);
        this.loading = false;
        setTimeout(()=> this.openSuccessModal(template),500);
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(()=> this.openErrorModal(template),500);
        this.isFileSelected = false;
        this.loading = false;
        return;
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message
        this.openSimpleErrorModal(template);
        this.isFileSelected = false;
        this.loading = false;
      }
    });
  }

  BHPQuaterPending: any = '';
  recallViewAPI_BHP(){
    this.api_service.callDynamicMethodView('bhp').subscribe(
      (response) => {
        if(response.user_message.length > 0){
           this.BHPQuaterPending = response;
           this.sharedService.messageforBHPQuarter(this.BHPQuaterPending);
        }
      });
  }



  bhp_validation(payload, template){
    this.modalRef.hide();
    this.loading = true;
    this.api_service.bhp_File_Upload(payload).subscribe((response: any) => {
      if (response.message_code == "200" || response.message == "File uploaded successfully") {
        this.resMessage = response.message;
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        this.request_id = response.Request_id;
        this.approver_mail_id = response.Approvar;
        this.approver_name = response.Approvar.split('@')[0];
        this.cut_off_date = response.Cut_off_date;
        setTimeout(()=> this.openSuccessModal(template),500); 
        this.bhpfileselected = false;
        const data = {quarter : this.selectedQuarter, month : this.selectedMonth, pagetitle : 'BHP' };
        this.sharedService.triggerMethod(data);
        this.loading = false;
        this.recallViewAPI_BHP();
        return;
      }

      if (response.message_code == "201") {
        if (response.link) {
          this.errorFilelink = atob(response.link);
        }
        this.totalCount = response.total_count;
        this.errorCount = response.error_count;
        setTimeout(()=>  this.openErrorModal(this.totalCount),500); 
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }

      if (response.message_code == "202") {
        this.simpleerrorMessage = response.message;
        setTimeout(()=> this.openSimpleErrorModal(this.simpleerrorMessage),500);
        this.bhpfileselected = false;
        this.loading = false;
        return;
      }
    });
  }

  handleResponse(response: any, template: TemplateRef<any>) {
    if (response.message_code == "200") {
      this.resMessage = response.message;
      this.totalCount = response.total_count;
      this.openSuccessModal(template);
      this.resetFileSelection();
    } else if (response.message_code == "201") {
      this.handleErrorResponse(response, template);
    } else if (response.message_code == "202") {
      this.simpleerrorMessage = response.message;
      this.openSimpleErrorModal(template);
      this.resetFileSelection();
    }
  }

  handleErrorResponse(response: any, template: TemplateRef<any>) {
    if (response.link) {
      this.errorFilelink = atob(response.link);
    }
    this.totalCount = response.total_count;
    this.errorCount = response.error_count;
    this.openErrorModal(template);
    this.resetFileSelection();
  }

  resetFileSelection() {
    this.isFileSelected = false;
    this.bhpfileselected = false;
    this.selectedMonths = [];
    this.loading = false;
  }

  close() {
    window.location.reload();
  }

  close1(form?) {
    this.modalRef.hide();
    this.resetFileSelection();
    if (form){
      const data = {quarter : this.selectedQuarter,enableUpload:this.enabledUpload, month : this.selectedMonth, pagetitle : 'MIDMONTHQUANTITY' };
      this.sharedService.triggerMethod(data);
    }   
  }

  setDefaultQuarterAndMonth() {
    if (this.quarters.length > 0) {
      //this.selectedQuarter = this.quarters[0];
      
      var date = new Date();
      let yearToShow = date.getFullYear()%100;
      let monthNumber = date.getMonth() + 1;
      let quarterToSelect;
      if (monthNumber >= 1 && monthNumber <= 3) {
        quarterToSelect = yearToShow+'-MQ';
      } else if (monthNumber >= 4 && monthNumber <= 6) {
        quarterToSelect = yearToShow+'-JQ'; 
      } else if (monthNumber >= 7 && monthNumber <= 9) {
        quarterToSelect = yearToShow+'-SQ';
      } else {
        quarterToSelect = yearToShow+'-DQ'; 
      }
      this.selectedQuarter = quarterToSelect;
      if (this.pageTitle=='' ||this.pageTitle ==null){
        this.pageTitle = this.router.url.replace('/','').toUpperCase();
      }  
      if (this.passedQuater == null && this.passedMonth == null){
        if (this.pageTitle === 'DP' ||this.pageTitle === 'BHP' || this.pageTitle === 'Request Summary') {
          this.selectedMonth = 'All';
        } else {
          if (this.months.includes(this.monthNames[this.presentMonth])) {
            this.selectedMonth = this.monthNames[this.presentMonth];
          }
        }
        this.updateMonthOptions();
      }else{
        this.selectedMonth = this.passedMonth;
        this.selectedQuarter = this.passedQuater;
        this.passedMonth = null;
        this.passedQuater = null;
      }
      
    }
    this.getMonth();
  }

  updateMonthOptions() {
    if (this.selectedQuarter) {
      this.months = this.QuarterMonth[this.selectedQuarter];//,'Promo Quantity Grid','PROMOQTYGRID'
      if (['DP', 'BHP', 'Request Summary','REQUESTSUMMARY'].includes(this.pageTitle)) {
        if (!this.months.includes('All')) {          
          this.months.unshift('All');
        }
      }
    } else {
      this.months = [];
    }

    if (this.months.length === 0) {
      this.selectedMonth = 'Select Month';
    } else if (!this.selectedMonth || this.selectedMonth === 'Select Month') {
      if (this.months.includes(this.presentMonthName)){
        this.selectedMonth = this.presentMonthName;
      } else {
        this.selectedMonth = this.months[0];
      }
    }

    if (this.quarterselected !== this.selectedQuarter) {
      if (this.months.includes(this.presentMonthName)){
        this.selectedMonth = this.presentMonthName;
      } else {
        this.selectedMonth = this.months[0];
      }
      // if (this.ttPath=='DASHBOARD'){
      //   this.selectedMonth = this.months[this.presentMonth];
      // }
    }
    this.quarterselected = this.selectedQuarter;
    this.triggerSharedService();
  }

  getMonth() {
    this.triggerSharedService();
  }

  triggerSharedService() {
    let enableAccessToupload = false;
   
    if ((this.enabledQuater == this.selectedQuarter)&&this.monthsToUpload.indexOf('ALL')>-1){
      enableAccessToupload = true;
    }else if((this.enabledQuater == this.selectedQuarter)&&this.monthsToUpload.indexOf(this.selectedMonth)>-1) {
      enableAccessToupload = true;      
    }
    else{
      enableAccessToupload = false;
    }
    let coyUplaodMonth = cloneDeep(this.monthsToUpload);
    if (coyUplaodMonth&&coyUplaodMonth.length>0)
      this.monthsToUploadCopy = coyUplaodMonth;
    /**For Month is same but enabled qtr is different is start */
    if ((this.uploadableQuarter != this.selectedQuarter)){
      this.monthsToUpload = [];
      enableAccessToupload = false;
      this.showUpload = false;
      this.uploadableQuarter = [];
    }
    if ((this.enabledQuater == this.selectedQuarter)){
      enableAccessToupload = true;
      this.showUpload = true;
      this.uploadableQuarter = [this.enabledQuater];
      this.monthsToUpload = this.monthsToUploadCopy;
      if (this.ttPath == 'EVENTSUMMARY' || this.ttPath =='QTYUPLOAD'){
        if (this.monthsToUpload.indexOf(this.selectedMonth)>=0||this.monthsToUpload[0]=='ALL'){
          enableAccessToupload = true;
        }else{
          enableAccessToupload = false;
        }
      }
    }
     /**For Month is same but enabled qtr is different is End */
     this.enabledUpload = enableAccessToupload;
    const data = { quarter: this.selectedQuarter, month: this.selectedMonth, pagetitle: this.pageTitle,enableUpload:enableAccessToupload,monthsinqtr:this.months,monthsToUpload:this.monthsToUpload };   
    if(this.ttPath == 'BUDGET SIGNOFF WORKING' || this.ttPath == 'BUDGET SIGNOFF' || this.ttPath == 'EVENTSUMMARY'){
      if(data.quarter == this.quartersToUpload[0]){
        this.showUpload = true;
        this.commonData.emitChange(true);
      } else {
        this.showUpload = false;
        this.commonData.emitChange(false);
      }
    } else {

      if(this.monthsToUpload[0] == 'ALL'){
        if(data.quarter == this.quartersToUpload[0]){
          this.showUpload = true;
          this.commonData.emitChange(true);
          } else {
            this.showUpload = false;
            this.commonData.emitChange(false);
          }
      } else {

        if(data.quarter == this.quartersToUpload[0] &&  data.month == this.monthsToUpload[0]){
        this.showUpload = true;
        this.commonData.emitChange(true);
        data.enableUpload = true;
        } else {
          this.showUpload = false;
          this.commonData.emitChange(false);
          data.enableUpload = false;
        }     
      }
    }
    this.sharedService.triggerMethod(data);
  }

  isMonthSelected(month: string): boolean {
    // if(this.selectedMonths.indexOf(month) == -1){
    //   this.selectedMonths.includes(month);
    // }
    return this.selectedMonths.includes(month);
  }

  onMonthChange(event: Event, month: string): void {
    const input = event.target as HTMLInputElement;
    if (input.checked) {
      this.selectedMonths.push(month);
    } else {
      this.selectedMonths = this.selectedMonths.filter(m => m !== month);
    }
    this.errorMessage = this.selectedMonths.length === 0 ? 'Please select at least one month.' : '';
    this.showerrorMessage = this.selectedMonths.length === 0;
  }

  onQuarterChange(quarter: string): void {
    this.selectedQuarter = quarter;
  }

  onMonthRadioChange(month: string): void {
    this.selectedMonths = [month];
  }

  base64(event: any) {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onloadend = () => {
      this.base64String = btoa(reader.result as string);
    };
  }

  isSubmitEnabled_forDp(): boolean {
    return this.selectedMonths.length > 0 && this.isFileSelected;
  }

  isSubmitEnabled_forbhp(): boolean {
    return this.selectedMonths.length > 0 && this.isFileSelected;
  }

  ChangeNavigation() {
    this.modalRef.hide();
    this.commonData.setStorage('uploadedtrackrequest', '1');
    this.router.navigate(['/requestsummary']);
  }

  openSuccessModal(template: TemplateRef<any>) {
    this.modalRef.hide();
    if(this.CurPath == "BHP"){
      this.modalRef = this.modalService.show(this.uploadBhpFileSucessfullTemplate, {
        class: 'modal-dialog-centered'
      });
      return;
    }
    this.modalRef = this.modalService.show(this.uploadedsuccessfulTemplate, {
      class: 'modal-dialog-centered'
    });
  }

  openSimpleErrorModal(template: TemplateRef<any>) {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.simpleErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }

  openErrorModal(template: TemplateRef<any>) {
    this.modalRef.hide();
    setTimeout(() => { this.modalRef = this.modalService.show(this.handelErrorTemplate, { class: 'modal-dialog-centered' }); }, 500);
  }

  createMailToLink(mailid: any, request_id: any) {
    const subject = encodeURIComponent('For the Request Id: ' + request_id);
    return `mailto:${mailid}?subject=${subject}`;
  }

 
}
