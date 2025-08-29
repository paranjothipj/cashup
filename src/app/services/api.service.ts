import { HttpClient, HttpParams, HttpHeaders, HttpRequest, HttpEvent, HttpErrorResponse,HttpResponse  } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError, map } from 'rxjs';
import { environment } from '../../environments/environment';
import * as CryptoJS from 'crypto-js';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';


@Injectable({
  providedIn: 'root'
})
export class ApiService {
  UserMenu: any;
  UserPermissions: any;
  private budgetWorkingComponent: any;
  private cv_RevisionComponent: any;
  private midmonthqtyComponent: any;
  private BudgetRevisionComponent: any;


  baseUrl = environment.baseUrl;
  pyapiUrl = environment.pyApiurl;

  private secretKey = 'YOUR_SECRET_KEY';

  private id = localStorage.getItem("id");
  private email_id = localStorage.getItem("email_id");
  private role_id = localStorage.getItem("role_id");
  private token = localStorage.getItem("token");
  

  // Java API List
  api_login = this.baseUrl + 'user/validateUser';
  api_generate_otp = this.baseUrl + 'user/generateOTP';
  api_resend_otp = this.baseUrl + 'user/resendOTP';
  api_verify_otp = this.baseUrl + 'user/verifyOTP';
  api_changePsw = this.baseUrl + 'user/changePassword';
  api_mrp = this.baseUrl + 'mrpDefaultData'
  api_sol_tts_file = this.baseUrl + 'promoupload/getpromosoldataforppmandfinance'
  api_mid_month_sol_tts_file = this.baseUrl + 'promoupload/midmonth/getpromottsfinaldataforppmandfinance'
  api_sol_upload_file_get_data = this.baseUrl + 'promoupload/getpromosolfinaluploadbackdata'
  api_customer = this.baseUrl + 'customer/getCustomersData'
  api_products = this.baseUrl + 'product/getProductsData';
  api_dp = this.baseUrl + 'dp/dpdefaultdata';  
  api_dp_paginator = this.baseUrl + 'dp/fetchdpdataperpage';
  api_bhp = this.baseUrl + 'bhp/bhpdefaultdata';
  api_request_summary = this.baseUrl + 'requestsummary/getrequestsummarybystatus';
  api_requestSummary_A_W_R_RR = this.baseUrl + 'requestsummary/rsallrequestshandler';//bhp/bhpallrequestshandler replaced
  api_requestSummary_PA_PR_RR = this.baseUrl + 'requestsummary/rsallrequestshandler';
  api_event_summary = this.baseUrl + 'eventcalendar/geteventcalendarsummary';
  api_get_user_list = this.baseUrl + 'user/getAllUsers';
  api_get_account_list = this.baseUrl + '/account/getAccounts';
  api_Save_account = this.baseUrl + '/account/add_account';
  api_update_account = this.baseUrl + '/account/update_account';
  api_get_user_business_mapping_list = this.baseUrl + 'user/get_user_business_mapping_details';
  api_get_unmapped_roles_list = this.baseUrl + 'user/get_role_business_unmapped_details';
  api_get_account_toEdit = this.baseUrl + 'account/getAccountToEdit';
  api_get_download_userMapping_report = this.baseUrl + 'user/download-user-business-mapping-report';
  api_get_roles_list = this.baseUrl + 'user/get_roles';
  api_get_inactive_user = this.baseUrl + 'user/inactivate_user';
  api_post_add_user = this.baseUrl + 'user/addUser';
  api_post_update_user = this.baseUrl + 'user/updateUser';
  api_post_inactive_business_mapping = this.baseUrl + 'user/inactivate_user_business_mapping';
  api_post_inactive_account = this.baseUrl + '/account/inactivate_account';
  api_post_active_business_mapping = this.baseUrl + 'user/activate_user_business_mapping';
  api_post_active_account = this.baseUrl + '/account/re_activate_account';
  api_get_re_activate_user = this.baseUrl + 'user/re_activate_user';
  api_post_update_user_role = this.baseUrl + 'user/update_user_role';
  api_get_Accounts_list = this.baseUrl + 'user/get_all_customers';
  api_get_modules_list = this.baseUrl + 'user/get_status_reports_module_dropdown_info';
  api_get_small_C_list = this.baseUrl + 'user/get_actives_sub_categories';
  api_get_account_drop_down_list = this.baseUrl + '/account/get_add_account_dropdowns';
  api_get_quarters_list = this.baseUrl + 'user/get_status_reports_quarter_dropdown_info';
  api_get_months_list = this.baseUrl + 'user/get_status_reports_quarter_months';
  api_get_report_download = this.baseUrl + 'status/module-wise-report';
  api_get_check_user_mail_is_exists = this.baseUrl + 'user/check_email_exists';
  api_get_check_account_name_is_exists = this.baseUrl + '/account/check_account_exists';
  api_get_user_details = this.baseUrl + 'user/get_user_details';
  api_get_event_extension = this.baseUrl + 'eventcalendar/calendarRevisionextension'
  api_inserteventcalanderdetails = this.baseUrl+ 'eventcalendar/inserteventcalendardetails';
  api_modifyeventcalanderdetails = this.baseUrl+ 'eventcalendar/modifyeventdatesforfuturemonths';
  api_extensioneventcalanderdetails = this.baseUrl+ 'eventcalendar/eventextensionforcurrentmonth';
  api_event_get_edit = this.baseUrl + 'eventcalendar/getscheduledeventsformonth';
  api_get_details = this.baseUrl + 'eventcalendar/geteventcalendardetails';
  bhpallrequestshandler = this.baseUrl + 'requestsummary/rsallrequestshandler';
  api_event_get_account_smallc = this.baseUrl + 'eventcalendar/getallsmallcategorieslist';
  api_request_summary_v1 = this.baseUrl + 'requestsummary/getrequestsummary';
  api_request_details_v1 = this.baseUrl + 'requestsummary/getrequestdetails';
  api_budgetsignoff_working = this.baseUrl + '/budget/cspbutosignoff';
  api_dp_revision = this.baseUrl + '/budget/dpRevisionInfo';
  api_budget_revision = this.baseUrl + '/budget/budgetRevisionInfo';
  api_budgetsignoff = this.baseUrl + '/budget/cspbusigningoff';
  api_getPromoUpload_data = this.baseUrl + 'promoupload/getpromouploadinfoforrequestedaction';  
  api_getPromo_signed_off_status = this.baseUrl + '/promoupload/signoffcheckforpromoandpromoqty';  
  api_getNewPromoUpload_data = this.baseUrl + '/promoupload/midmonth/newpromo/getpromouploadinfoforrequestedaction';
  api_getmid_month_PromoUpload_data = this.baseUrl + 'promoupload/midmonth/getpromoqtyuploadeddata';
  api_getSolUpload_data = this.baseUrl + 'promoupload/getpromosoluploadbackdata';
  api_getMidMonthSolUpload_back_data = this.baseUrl + 'promoupload/midmonth/getsolfinaluploadbackdata';
  api_update_mrp = this.baseUrl + 'promoupload/updatemrpofbasepackwithemptymrpforreqpromo';
  api_new_promo_update_mrp = this.baseUrl + 'promoupload/midmonth/newpromo/updatebasepackmrpwithemptyforreqpromo';
  api_cvrevisionsignedoffdatatoview = this.baseUrl + '/cvrevision/cvrevisionsignedoffdatatoview';
  api_cvrevisioncvrevisiondatatosignoff = this.baseUrl + '/cvrevision/cvrevisiondatatosignoff';
  api_mid_month_promo_qty_datasignoff = this.baseUrl + 'promoupload/midmonth/promoqtysignoff ';
  api_mid_month_sol_signoff = this.baseUrl + 'promoupload/midmonth/soluploadeddatatosignoff ';
  api_cvrevisiondeleteCVRevisionUploadedData = this.baseUrl + '/cvrevision/deleteCVRevisionUploadedData';
  api_midmonthpromoqtyUploadedData = this.baseUrl + 'promoupload/midmonth/deletepromoqtyuploadeddata';
  api_regular_mid_month_finalsolfile = this.baseUrl + '/promoupload/getsolregularandmidmonthconsolidateddata';
  api_regular_finalsolfile = this.baseUrl + '/promoupload/getsolregulardata';
  api_finalsolfile = this.baseUrl + '/promoupload/midmonth/getsolfinaluploaddata ';
  api_midmonth_budget_revision = this.baseUrl + 'budget/midmonth/budgetRevisionDataToEdit';
  api_cv_revision_decreased_accounts_info = this.baseUrl + 'cvrevision/getCVRevisionDecreasedAccountsInfo';
  api_budget_transfer_info = this.baseUrl + 'budget/quarter-budget-transfer-details';
  api_matchbudget_for_selected_accounts = this.baseUrl + '/cvrevision/matchBudgetForSelectedAccounts'; 
  api_budget_midmonth_updateRevisedBudgetData = this.baseUrl + '/budget/midmonth/updateRevisedBudgetData'; 
  api_budget_transfer_data = this.baseUrl + '/budget/saveBudgetTransferRequest'; 
  api_budget_midmonth_Delete_uploadedRevisedBudgetData = this.baseUrl + '/budget/midmonth/deleteUploadedRevisedBudgetForMonth'; 
  api_budget_status_info= this.baseUrl +  'budget/budgetTransferInfo'
  api_planned_Vs_actula_info= this.baseUrl +  '/promoupload/solreleasesummary'
  api_sol_account_comms_indicator = this.baseUrl+'/accountcomms/bu-wise-promo-and-sol-sign-off-check-info'
  api_sol_account_comms_data = this.baseUrl + '/accountcomms/promo-info-based-on-promo-type'
  api_sol_account_comms_share = this.baseUrl + '/accountcomms/share-account-comms-info-mail'
  api_valid_mail_domains = this.baseUrl + '/accountcomms/get-valid-mail-domains';
  api_sol_regular_report_download = this.baseUrl + 'sol/regular-report-file';

  



  // Python APIs List
  api_mrp_upload = this.pyapiUrl + 'api/ss/mrp_upload';
  api_home_view = this.pyapiUrl + 'api/ss/home_page_view';
  api_mrp_quarter = this.pyapiUrl + 'api/ss/mrp_view';
  api_dp_quarter = this.pyapiUrl + 'api/ss/dp_view';
  api_cv_revision_quarter = this.pyapiUrl + 'api/ss/cv_view';
  api_dp_upload = this.pyapiUrl + 'api/ss/dp_upload';
  api_bhp_upload = this.pyapiUrl + 'api/ss/bhp_upload';
  api_sol_upload = this.pyapiUrl + 'api/ss/sol_upload';
  api_budget_revision_upload = this.pyapiUrl + 'api/ss/budget_rev_upload';
  api_mid_month_sol_upload = this.pyapiUrl + 'api/ss/sol_rev_upload';
  api_mid_month_promo_qty_upload = this.pyapiUrl + 'api/ss/promo_quantity_rev_upload';
  api_budget_upload = this.pyapiUrl + 'api/ss/budget_signoff_upload';
  api_cv_revision_upload = this.pyapiUrl + 'api/ss/cv_upload';
  api_bhp_quarter = this.pyapiUrl + 'api/ss/bhp_view';
  api_budget_quarter = this.pyapiUrl + 'api/ss/budget_signoff_view';
  api_sol_planned_quarter = this.pyapiUrl + 'api/ss/sol_plan_view';
  api_event_quarter = this.pyapiUrl + 'api/ss/event_view';
  api_event_quarter_extention = this.pyapiUrl + 'api/ss/event_historical_view';
  api_sol_view = this.pyapiUrl + 'api/ss/sol_view';
  api_sol_mid_month_view = this.pyapiUrl + 'api/ss/sol_rev_view';
  api_promo_upload_view = this.pyapiUrl + 'api/ss/promo_view';
  api_new_promo_upload_view = this.pyapiUrl + 'api/ss/new_promo_view';
  api_budget_transfer_view = this.pyapiUrl + 'api/ss/budget_transfer_view';
  api_promo_upload_mid_month_view = this.pyapiUrl + 'api/ss/promo_quantity_rev_view';
  api_promo_upload = this.pyapiUrl + 'api/ss/promo_upload';
  api_new_promo_upload = this.pyapiUrl + 'api/ss/new_promo_upload';
  api_promo_quantiy_upload_view = this.pyapiUrl + 'api/ss/promo_quantity_view';
  api_promo_quantity_upload = this.pyapiUrl + 'api/ss/promo_quantity_upload';
  api_report_download = this.pyapiUrl + 'api/ss/download_reports';  
  api_mid_month_budget_revision_qtr = this.pyapiUrl + 'api/ss/budget_rev_view';
  api_budget_status = this .pyapiUrl + 'api/ss/budget_trans_view'
  api_event_extention_modify_view = this.pyapiUrl + 'api/ss/event_extention_view';
  api_account_comms_view = this.pyapiUrl + 'api/ss/account_comms_view'
  api_account_comms_upload = this.pyapiUrl + 'api/ss/account_comms_upload'
  api_account_comms_download_template = this.pyapiUrl + 'api/ss/account_comms_template'
  api_check_budget_rev_signoff = this.pyapiUrl + 'api/ss/budget_rev_signoff'


  
  // private sendOtpUrl =this.api_generate_otp
  constructor(private http: HttpClient, private router: Router) {}  

  private encryptData(data: any): string {
    return CryptoJS.AES.encrypt(JSON.stringify(data), this.secretKey).toString();
  }

  private decryptData(encryptedData: string): any {
    const bytes = CryptoJS.AES.decrypt(encryptedData, this.secretKey);
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  }

  setUserMenu(data:any)
  {
    localStorage.setItem('pumenu',this.encryptData(data));
  }

  getUserMenu()
  {
    // if(this.UserMenu)
    //   {
    //     return this.UserMenu;    
    //   }
    // else{
      // this.UserMenu = localStorage.getItem('pumenu');
      const encryptedData = localStorage.getItem('pumenu');
      this.UserMenu = encryptedData ? this.decryptData(encryptedData) : null;    
      return this.UserMenu;
    // }  
    
  }

  private callMethodSource = new Subject<void>();

  registerBudgetWorkingComponent(component: any) {
    this.budgetWorkingComponent = component;
  }

  register_CvRevisionComponent(component: any) {
    this.cv_RevisionComponent = component;
  }

  register_BudgetRevisionComponent(component: any){
    this.BudgetRevisionComponent = component;
  }

  register_midmonthqtyComponent(component: any){
    this.midmonthqtyComponent = component;
  }

  triggerAddingBudgetPopup() {
    
    if (this.budgetWorkingComponent) {
      this.budgetWorkingComponent.addingbudgetPopup();
    }else{
      this.router.navigate(['budgetworking']);
    }

  }

  triggerAddCV_revision(){
    if(this.cv_RevisionComponent){
      this.cv_RevisionComponent.uploadCVFile();
    }
  }

  triggerReupoload_midMonth_qty(){
    if (this.midmonthqtyComponent){
      this.midmonthqtyComponent.OpenReupload_POP_UP()
    }
  }

  triggerReupoload_Budget_Revison(){
    if (this.BudgetRevisionComponent){
      this.BudgetRevisionComponent.OpenReupload_Budget_Revision_POP_UP()
    }
  }

  // callMethodfor_Budget() {
  //   this.methodCalledSource.next();
  // }
  callMethodfor_Budget$ = this.callMethodSource.asObservable();

  callMethodto_OpenBudgetPopUP() {
    //this.callMethodSource.next();
  }

  setUserPermission(data:any)
  {
    localStorage.setItem('puperm',this.encryptData(data));
  }

  getUserPemission(moduleID, PerType)
  {
    // if(!this.UserPermissions)
    //   {
      // this.UserMenu = localStorage.getItem('pumenu');
      const encryptedData = localStorage.getItem('puperm');
      this.UserPermissions = encryptedData ? this.decryptData(encryptedData) : null;
      console.log('User Permissions::',this.UserPermissions);
      // console.log(this.UserPermissions);
      // return this.UserPermissions;
    // }  
    return filterPermission(this.UserPermissions,moduleID, PerType)[0];    
    
  }

  Default_api_budgetsignoff_working(data){
      let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
      httpHeaders = httpHeaders
      .set('quarter', data.quarter)
      .set('userId',localStorage.getItem('userid'))
      .set('email_id',localStorage.getItem('email'))
      .set('reqType', data.reqType)
      return this.http.get(this.api_budgetsignoff_working, { headers: httpHeaders })

  }

  Default_api_CV_revision(data){
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    return this.http.post(this.api_cvrevisionsignedoffdatatoview,{quarter : data.quarter}, { headers: httpHeaders })
}

  Default_api_Final_SOL_file(data){
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('month', data.month)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    return this.http.get( this.api_getMidMonthSolUpload_back_data, { headers: httpHeaders })
    }
  
    Default_api_Final_SOL_file_with_paginator(data){
      if(data.pageindex == 0)
        data.pageindex = 1;
      let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
      let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
      httpHeaders = httpHeaders
      .set('quarter', data.quarter)
      .set('month', data.month)
      .set('userId',localStorage.getItem('userid'))
      .set('email_id',localStorage.getItem('email'))   
      headers = headers.set('quarter',data.quarter);
      headers = headers.set('month',data.month); 
    return this.http.post(this.api_getMidMonthSolUpload_back_data, { pagetitle: data.pagetitle,pageindex:data.pageindex,pageSize :data.pageSize,filter: data.filter}, { headers: data })
   
    }

  Signoff_CV_revision(data){
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    return this.http.post(this.api_cvrevisioncvrevisiondatatosignoff,{quarter : data.quarter}, { headers: httpHeaders })
  }

  Delete_CV_revision_Not_SignedOff(data){
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    return this.http.post(this.api_cvrevisiondeleteCVRevisionUploadedData,{quarter : data.quarter}, { headers: httpHeaders })
  }

  Delete_mid_month_promo_qty_Not_SignedOff(data){
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('month', data.month)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    .set('emailId',localStorage.getItem('email'))
    .set('role_Id',localStorage.getItem('roleid'))
    .set('year',data.year)
    .set('promoType','singles')
    return this.http.post(this.api_midmonthpromoqtyUploadedData,{data}, { headers: httpHeaders })
  }

  Signoff_mid_month_promo_qty(data){
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('month', data.month)
    .set('promoType', 'singles')
    .set('year', data.year)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    return this.http.post(this.api_mid_month_promo_qty_datasignoff,{quarter : data.quarter}, { headers: httpHeaders })
  } 

  Signoff_mid_month_SOL(data){
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('month', data.month)
    .set('promoType', 'SU')
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    return this.http.post(this.api_mid_month_sol_signoff,{quarter : data.quarter}, { headers: httpHeaders })
  } 
  get_dp_revision_data(data){
    let bodyData = {'quarter' : data.quarter,'emailId':localStorage.getItem('email'),'email_id':localStorage.getItem('email') };
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    .set('emailId',localStorage.getItem('email'))
    //.set('reqType', data.reqType)
    return this.http.post(this.api_dp_revision,bodyData, { headers: httpHeaders })
  }

  get_budget_revision_data(data){
    let bodyData = {'quarter' : data.quarter,'emailId':localStorage.getItem('email'),'email_id':localStorage.getItem('email') };
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))
    .set('emailId',localStorage.getItem('email'))
    //.set('reqType', data.reqType)
    return this.http.post(this.api_budget_revision,bodyData, { headers: httpHeaders })
  }

  SignoffApi(data){
      let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
      httpHeaders = httpHeaders
      .set('reqId', data.reqId)
      .set('quarter', data.quarter)
      .set('reqType', data.reqType);
      return this.http.post(this.api_budgetsignoff,{}, { headers: httpHeaders })

  }

  requestsummary_All_Requesthandler(data){
    if(data.reqAction == 'P'){
      if(data.moduleName == 'BUDGET REVISION' || data.moduleName == 'CV Revision'){
        let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
        httpHeaders = httpHeaders.set('reqId', data.reqId)
        .set('reqAction', data.reqAction)
        .set('userId',data.userId)
        .set('roleId',data.role_id)
        .set('email_id',data.email_Id)
        .set('reason',data.reason)
        .set('reqtype', data.uploadedReqType)
        .set('moduleName', data.moduleName)
        .set('selectedBasePacks', data.selectedBasePacks)
        return this.http.post(this.bhpallrequestshandler,{'selectedBasePacks' : data.selectedBasePacks}, { headers: httpHeaders })
      }
      let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
      httpHeaders = httpHeaders.set('reqId', data.reqId)
      .set('reqAction', data.reqAction)
      .set('userId',data.userId)
      .set('roleId',data.role_id)
      .set('email_id',data.email_Id)
      .set('reason',data.reason)
      .set('reqtype', data.uploadedReqType)
      .set('moduleName', data.moduleName)
      return this.http.post(this.bhpallrequestshandler,{'selectedBasePacks' : data.selectedBasePacks}, { headers: httpHeaders })

    }
    if(data.reqAction == 'A' || 'R' || 'W' || 'RR'){
      // this is for partially re-raise when selectedbasepacks length > 0
      if(data.reqAction == 'RR' && data.selectedBasePacks){
        let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
        httpHeaders = httpHeaders.set('reqId', data.reqId)
        .set('reqAction', data.reqAction)
        .set('userId',data.userId)
        .set('roleId',data.role_id)
        .set('email_id',data.email_Id)
        .set('reqtype', data.uploadedReqType)
        .set('moduleName', data.moduleName)
        return this.http.post(this.bhpallrequestshandler,{'selectedBasePacks': data.selectedBasePacks}, { headers: httpHeaders })
      } else{
         let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
          httpHeaders = httpHeaders.set('reqId', data.reqId)
          .set('reqAction', data.reqAction)
          .set('userId',data.userId)
          .set('roleId',data.role_id)
          .set('email_id',data.email_Id)
          .set('reason',data.reason)
          .set('reqtype', data.uploadedReqType)
          .set('moduleName', data.moduleName)
          return this.http.post(this.bhpallrequestshandler,{}, { headers: httpHeaders })
      }
    } 

  }
  

  //requestSummary_Approve_Withdraw_Reraise_Reject(data: any){
    // if(data.reqAction == 'P' || 'RR'){
    //   let httpHeadersa = new HttpHeaders({ 'Content-Type': 'application/json' });    
    //   httpHeadersa = httpHeadersa.set('reqId', data.reqId)
    //   .set('reqAction', data.reqAction)
    //   .set('userId',data.userId)
    //   .set('roleId',data.role_id)
    //   .set('email_id',data.email_Id)
    //   .set('reason',data.reason)
    //   .set('reqtype', data.uploadedReqType.toString())
    //   return this.http.post(this.api_requestSummary_A_W_R_RR,{}, { headers: httpHeadersa })
    // } else {
    //   console.log("RequestSummary API", data);
    //   let httpHeadersa = new HttpHeaders({ 'Content-Type': 'application/json' });    
    //   httpHeadersa = httpHeadersa.set('reqId', data.reqId)
    //   .set('selectedBasePacks',)
    //   .set('reqAction', data.reqAction)
    //   .set('userId',data.userId)
    //   .set('roleId',data.role_id)
    //   .set('email_id',data.email_Id)
    //   .set('reason',data.reason)
    //   .set('reqtype', data.uploadedReqType.toString())
    //   return this.http.post(this.api_requestSummary_A_W_R_RR,{}, { headers: httpHeadersa })
    // }

  //}


  // requestsummary Partial Approve & Partial Reject and Partial Re-Raise 
  requestSummary_PartialApproveOrReject_Partial_Reraise(data: any){
    let httpHeaders = new HttpHeaders();    
    httpHeaders = httpHeaders.set('reqId', data.reqId)
    // httpHeaders = httpHeaders.set('selectedbasepacks',data.selectedbasepacks)
    // .set('reqId', data.reqId)
    .set('reqAction', data.reqAction)
    .set('userId',data.userId)
    .set('roleId',data.role_id)
    .set('email_id',data.email_Id)
    .set('reason',data.reason)
    .set('reqtype', data.uploadedReqType.toString())
    // .set('uploadedReqType', data.uploadedReqType);
    let bodyData = {'selectedBasePacks' : data.selectedbasepacks}
    return this.http.post(this.api_requestSummary_PA_PR_RR,bodyData,{ headers: httpHeaders })
  }

 // /user/getAllUsers
  checkUserMailIsExist(email){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  // headers = headers.set('email', data.quarter)
    //   .set('month', data.month) 
    //   .set('screenName',  data.request_from) 
    return this.http.get(this.api_get_user_list, { headers: headers })
  }
  method_get_all_user(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    // headers = headers.set('quarter', data.quarter)
    //   .set('month', data.month) 
    //   .set('screenName',  data.request_from) 
    return this.http.get(this.api_get_user_list, { headers: headers })
  }

  
  method_get_all_account(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
   // headers = headers.set('email',data.emailToDetails?data.emailToDetails:'')
    //   .set('month', data.month) 
    //   .set('screenName',  data.request_from) 
    return this.http.post(this.api_get_account_list, { pageindex:data.pageIndex,pageSize :data.pageSize,filterParams: data.filterParams},{ headers: headers },)
  }
  Save_account(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });   
    return this.http.post(this.api_Save_account, data,{ headers: headers },)
  }

  update_account(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });   
    return this.http.post(this.api_update_account, data,{ headers: headers },)
  }

  get_user_business_mapping_details(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('email',data.emailToDetails?data.emailToDetails:'')
    //   .set('month', data.month) 
    //   .set('screenName',  data.request_from) 
    return this.http.post(this.api_get_user_business_mapping_list, { pageindex:data.pageIndex,pageSize :data.pageSize,filterParams: data.filterParams},{ headers: headers },)
  }

   get_Account_toEdit(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('accountName',data)
    //   .set('month', data.month) 
    //   .set('screenName',  data.request_from) 
    return this.http.get(this.api_get_account_toEdit, { headers: headers })
  }
  get_unmapped_roles(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  //  headers = headers.set('email','')
    //   .set('month', data.month) 
    //   .set('screenName',  data.request_from) 
    return this.http.get(this.api_get_unmapped_roles_list, { headers: headers })
  }
  getRoles(){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get(this.api_get_roles_list, { headers: headers })  
  }
  getAccounts(){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get(this.api_get_Accounts_list, { headers: headers });    
  }

  getmoduelsForReport(){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get(this.api_get_modules_list, { headers: headers });    
  }

  getQuartersForReport(modules){
    console.log('ddddddddddddd',modules);
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
   headers = headers.set('module',modules);
    return this.http.get(this.api_get_quarters_list, { headers: headers }); 
  }
  getMonthsForReport(qtr){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter',qtr);
   // headers = headers.set('quarter',qtr);
    return this.http.get(this.api_get_months_list, { headers: headers }); 
  }

  downloadStatusReport(dataFrom){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter',dataFrom.quarter);
    headers = headers.set('months',dataFrom.months);
    headers = headers.set('quarter',dataFrom.module);
   // headers = headers.set('quarter',qtr);
    return this.http.get(this.api_get_report_download, { headers: headers }); 
  }
  getAccountDropDownData(){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get(this.api_get_account_drop_down_list, { headers: headers }); 
  }
  
  getSmallCs(){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.get(this.api_get_small_C_list, { headers: headers }); 
  }
  setUsInactive_user(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('email', data.Email) 
    return this.http.post(this.api_get_inactive_user,'', { headers: headers })
  }
  setUsReactive_user(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('email', data.Email) 
    return this.http.post(this.api_get_re_activate_user,'', { headers: headers })
  }

   updateUserRole(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('email', data.Email) 
    headers = headers.set('newRole', data.newRole) 
    headers = headers.set('oldRole', data.oldRole) 
    return this.http.post(this.api_post_update_user_role,'', { headers: headers })
  }

  createUser(data,bodyParams){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('emailID', localStorage.getItem('email')) 
    // headers = headers.set('account', data.account) 
    // headers = headers.set('smallC', data.smallC) 
    return this.http.post(this.api_post_add_user,bodyParams, { headers: headers })
  }
  updateUser(data,bodyParams){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('emailID', localStorage.getItem('email')) 
  //  headers = headers.set('mappedAccounts', data.mappedAccounts) 
    headers = headers.set('email', data.Email) 
    headers = headers.set('roleName', data.roleName) 
    headers = headers.set('reqType', 'UU') 
   // headers = headers.set('mappedSmallC', data.mappedSmallC) 
    return this.http.post(this.api_post_update_user,bodyParams, { headers: headers })
  }

  updateUserMappingDisable(data,bodyParams){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('emailID', localStorage.getItem('email')) 
   // headers = headers.set('reqType', bodyParams.isActiveStatus==1?'IM':"AM")//IM  
  //  headers = headers.set('email', bodyParams.email) 
   // headers = headers.set('roleName', bodyParams.roleName) 
  //  headers = headers.set('mappedAccounts', data.mappedAccounts) 
  let bodyParamsToPass;
    if (bodyParams.isActiveStatus!=1){
      bodyParamsToPass ={     
      'reactivated_mapping':bodyParams
     }
    return this.http.post(this.api_post_active_business_mapping,bodyParamsToPass, { headers: headers })
    }else{  
       bodyParamsToPass ={     
      'inactivated_mapping':bodyParams
     }
      return this.http.post(this.api_post_inactive_business_mapping,bodyParamsToPass, { headers: headers })
    }
  }

  updateAccountEnaledDisable(data,bodyParams){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('emailID', localStorage.getItem('email')) 
   // headers = headers.set('reqType', bodyParams.isActiveStatus==1?'IM':"AM")//IM  
  //  headers = headers.set('email', bodyParams.email) 
    headers = headers.set('account', bodyParams.accountName) 
  //  headers = headers.set('mappedAccounts', data.mappedAccounts) 
  let bodyParamsToPass;
    if (bodyParams.isActive!=1){
      bodyParamsToPass ={     
      'account':bodyParams.accountName
     }
    return this.http.post(this.api_post_active_account,bodyParamsToPass, { headers: headers })
    }else{  
      bodyParamsToPass ={     
      'account':bodyParams.accountName
     }
      return this.http.post(this.api_post_inactive_account,bodyParamsToPass, { headers: headers })
    }
  }

  ///account/inactivate_account


  getDownloadUserMappingReport(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    // headers = headers.set('quarter', data.quarter)
    //   .set('month', data.month) 
    //   .set('screenName',  data.request_from) 
    return this.http.get(this.api_get_download_userMapping_report, { headers: headers })
  }
  checkMailIsExist(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('email', data.email)
    return this.http.get(this.api_get_check_user_mail_is_exists, { headers: headers }); 
  }

  checkAccountNameIsExist(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('account', data)
    return this.http.get(this.api_get_check_account_name_is_exists, { headers: headers }); 
  }

  getUserDetails(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('email', data.email)
    return this.http.get(this.api_get_user_details, { headers: headers }); 
  }

  method_event_summary(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month) 
      .set('screenName',  data.request_from) 
    return this.http.get(this.api_event_summary, { headers: headers })
  }

  method_event_calendar(data: any, month:any,typeofAPI: any){
    let headers = new HttpHeaders();
    headers = headers.set('month', month);
    headers = headers.set('screenName',data.request_from);
    if(typeofAPI == 'Insert')
      {
        return this.http.put(this.api_inserteventcalanderdetails,data ,{ headers: headers })
      }
    else if(typeofAPI == "Modify"){
      return this.http.put(this.api_modifyeventcalanderdetails,data ,{ headers: headers })
    }
    else if(typeofAPI == "Extension"){
      return this.http.put(this.api_extensioneventcalanderdetails,data ,{ headers: headers })
    } 
  }

  
  get_event_calendar_extension(data: any){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month) 
      .set('screenName',  data.request_from) 
    return this.http.get(this.api_get_event_extension, { headers: headers })
  }

  method_login(data) {
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });        
    return this.http.post(this.api_login, data, { headers: httpHeaders })
  }
  
  generate_otp(email, data) {
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });
    httpHeaders = httpHeaders.set('email', email)    
    return this.http.post(this.api_generate_otp, data, { headers: httpHeaders })
  }

  resend_otp(email,data) {
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });
    httpHeaders = httpHeaders.set('email', email)    
    return this.http.post(this.api_resend_otp, data, { headers: httpHeaders })
  }

  verify_otp(email, otp, data) {
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });
    httpHeaders = httpHeaders.set('email', email)
      .set('otp', otp)      
    return this.http.post(this.api_verify_otp, data, { headers: httpHeaders })
  }
 
  changePsw (data) {
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });          
    return this.http.post(this.api_changePsw, data, { headers: httpHeaders })
  }
 
  verifyOtp(email: string, otp: string, payload): Observable<any> {
    return this.http.post<any>(`${this.api_verify_otp}/verifyOTP`, { email, otp })
      .pipe(catchError(this.handleError));
  }

  changePassword(email, newP, chaP, body): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('email', email)
        .set('changePassword', newP)
        .set('repeatPassword', chaP)  
    return this.http.post<any>(this.api_changePsw, body, { headers: headers });
  }

  mrp_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_mrp_upload, data, { headers: httpHeaders })
  }

  bhp_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_bhp_upload, data, { headers: httpHeaders })
  }

  sol_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_sol_upload, data, { headers: httpHeaders })
  }

  budget_revision_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_budget_revision_upload, data, { headers: httpHeaders })
  }

  mid_month_sol_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_mid_month_sol_upload, data, { headers: httpHeaders })
  }

  mid_month_promo_qty_upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_mid_month_promo_qty_upload, data, { headers: httpHeaders })
  }

  budget_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_budget_upload, data, { headers: httpHeaders })
  }

  cv_Revision_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_cv_revision_upload, data, { headers: httpHeaders })
  }

  method_mrp(data) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month)
      // .set('userId', '1')      
      return this.http.post(this.api_mrp, data, { headers: headers })
  }

  dp_File_Upload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_dp_upload, data, { headers: httpHeaders })
  }
  promo_File_Upload(data){
    let httpHeaders = new HttpHeaders();  
    return this.http.post(this.api_promo_upload, data, { headers: httpHeaders })
  }
  new_promo_File_Upload(data){
    let httpHeaders = new HttpHeaders();  
    return this.http.post(this.api_new_promo_upload, data, { headers: httpHeaders })
  }

  
  getPromoUploadedData(data){
    return this.http.post(this.api_getPromoUpload_data, {}, { headers: data })
  }

  getNewPromoUploadedData(data){
    return this.http.post(this.api_getNewPromoUpload_data, {}, { headers: data })
  }

  getPromoSignedOffStatus(data) {  
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    //console.log('tttttttttttttttttttttt',data);
    headers = headers.set('quarter',data.quarter);
    headers = headers.set('month',data.month);  
    headers = headers.set('reqModule',data.reqFrom);  
    headers = headers.set('isMidMonth',data.isMidMonth);  
    return this.http.post(this.api_getPromo_signed_off_status, data, { headers: data })  
  }

  getPromoUploadedData_paginator(data) {
    if(data.pageindex == 0)
        data.pageindex = 1;
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    headers = headers.set('quarter',data.quarter);
    headers = headers.set('month',data.month);  
    return this.http.post(this.api_getPromoUpload_data, { pagetitle: data.pagetitle,pageindex:data.pageindex,pageSize :data.pageSize,filter: data.filter}, { headers: data })  
  }

  getNewPromoUploadedData_paginator(data) {
    if(data.pageindex == 0)
        data.pageindex = 1;
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    headers = headers.set('quarter',data.quarter);
    headers = headers.set('month',data.month); 
    return this.http.post(this.api_getNewPromoUpload_data, { pagetitle: data.pagetitle,pageindex:data.pageindex,pageSize :data.pageSize,filter: data.filter}, { headers: data })  
  }

  getMidMonthPromoUploadedData(data){
    return this.http.get(this.api_getmid_month_PromoUpload_data, { headers: data })
  }

  getMidMonthPromoUploadedDataWithPaginator(data){
    if(data.pageindex == 0)
      data.pageindex = 1;
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    headers = headers.set('quarter',data.quarter);
    headers = headers.set('month',data.month); 
    return this.http.post(this.api_getmid_month_PromoUpload_data, { pagetitle: data.pagetitle,pageindex:data.pageindex,pageSize :data.pageSize,filter: data.filter}, { headers: data })
  }
  updatePromoPRP(data,headers){
    return this.http.post(this.api_update_mrp,data,{ headers: headers })
  }
  updateNewPromoPRP(data,headers){
    return this.http.post(this.api_new_promo_update_mrp,data,{ headers: headers })
  }
  promo_quantiy_upload_view(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_promo_quantiy_upload_view, data, { headers: httpHeaders })
  }
  promoQuantityFileUpload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_promo_quantity_upload, data, { headers: httpHeaders })
  }
  getSolTSSFinalFileData(data,pagination) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month)
      return this.http.post(this.api_sol_tts_file,{pageindex:pagination.pageindex,pageSize :pagination.pageSize}, { headers: headers })
  }
  getMidMonthSolTSSFinalFileData(data) {
    delete data['monthsToUpload'];
    delete data['monthsinqtr'];
    if(data.pageindex == 0)
      data.pageindex = 1;
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month)
      // .set('userId', '1')      
      return this.http.post(this.api_mid_month_sol_tts_file, data, { headers: headers })
  }
  getSolUploadFinalFileData(data,pagination) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month)
      // .set('userId', '1')      
      return this.http.post(this.api_sol_upload_file_get_data, {pageindex:pagination.pageindex,pageSize :pagination.pageSize}, { headers: headers })
  }
  getSolUploadedData(data,pagination){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month);
    return this.http.post(this.api_getSolUpload_data,{pageindex:pagination.pageindex,pageSize :pagination.pageSize}, { headers: data })
  }

  getMidMonthSolUploadedData(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter)
      .set('month', data.month);
    return this.http.get(this.api_finalsolfile, { headers: data })
  }

  getMidMonthSolUploadedDataWithPaginator(data){
    if(data.pageindex == 0)
      data.pageindex = 1;
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    httpHeaders = httpHeaders
    .set('quarter', data.quarter)
    .set('month', data.month)
    .set('userId',localStorage.getItem('userid'))
    .set('email_id',localStorage.getItem('email'))   
    headers = headers.set('quarter',data.quarter);
    headers = headers.set('month',data.month); 
  return this.http.post(this.api_finalsolfile, { pagetitle: data.pagetitle,pageindex:data.pageindex,pageSize :data.pageSize,filter: data.filter}, { headers: data })
  }

  getRegularMidMonthSolFileData(data, pagination) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers
      .set('quarter', data.quarter)
      .set('emailId', localStorage.getItem('email'))
      .set('month', data.month);
  
    return this.http.post(this.api_regular_mid_month_finalsolfile, {pageindex:pagination.pageindex,pageSize :pagination.pageSize}, { headers: headers });
  }


  getRegularSolFileData(data, pagination) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers
      .set('quarter', data.quarter)
      .set('emailId', localStorage.getItem('email'))
      .set('month', data.month);  
    return this.http.post(this.api_regular_finalsolfile, {pageindex:pagination.pageindex,pageSize :pagination.pageSize}, { headers: headers });
  }

  solAccountCommsView(data) {
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_account_comms_view, data, { headers: httpHeaders })
  }

  solAccountCommsUpload(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_account_comms_upload, data, { headers: httpHeaders })
  }

  getSolAccountCommsIndicators(data) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers
      .set('quarter', data.quarter)
      .set('emailId', localStorage.getItem('email'))
      .set('month', data.month);
  
    return this.http.post(this.api_sol_account_comms_indicator, data,{ headers: headers });
  }

  

  getSolAccountCommsData(data, pagination) {
    console.log("check", data, pagination)
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers
      .set('quarter', data.quarter)
      .set('emailId', localStorage.getItem('email'))
      .set('month', data.month)
      .set('account', data.account)
      .set('promoType', data.promoType); // dynamically passed from tab
  
    return this.http.post(
      this.api_sol_account_comms_data,
      {
        pageindex: pagination.pageindex,
        pageSize: pagination.pageSize
      },
      { headers: headers }
    );
  }

  validateEmailDomains(data){
    let httpHeaders = new HttpHeaders();    
    httpHeaders = httpHeaders.set('emailId', data.email)      
    return this.http.get(this.api_valid_mail_domains, { headers: httpHeaders })
  }
  
  shareSolAccountCommsData(data) {
    console.log("share checking", data);
    
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  
    headers = headers
      .set('quarter', String(data.quarter))
      .set('emailId', String(data.email))
      .set('month', String(data.month))
      .set('account', String(data.account))
      .set('isSOLSignedOff', String(data.isSOLSignedOff))  // convert boolean to string
      .set('toEmailIds', String(data.toEmailIds));          // this could be a list or string
  
    return this.http.post(
      this.api_sol_account_comms_share, 
      data,
      { headers: headers }
    );
  }
  

  // method_mrp_view() {
  //   let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  //     return this.http.get(this.api_mrp_quarter, { headers: headers })
  // }


  callDynamicMethodView(methodName: string): Observable<any> {  
    console.log('eeeeeeeeeeeeeeeeee11111111',methodName);
    let methodNam = '';
    switch (methodName) {
      // case '' :
      //   methodNam = this.api_home_view
      //   break;
      // case 'dashboard':
      //   methodNam = this.api_home_view;
      //   break;
      case 'mrp' :
        methodNam = this.api_mrp_quarter
        break;
      case 'dp' :
        methodNam = this.api_dp_quarter
        break;
      case 'bhp' :
        methodNam = this.api_bhp_quarter
        break;  
      case 'request summary' :
        methodNam = this.api_bhp_quarter
        break;
      case 'requestsummary' :
        methodNam = this.api_bhp_quarter
        break;
      case 'budget' :
        methodNam = this.api_budget_quarter
        break;
      case 'budgetsignoffworking' :
        methodNam = this.api_budget_quarter
        break;
      case 'budgetsignoff' :
        methodNam = this.api_budget_quarter
        break;
      case 'solplannedvsactuals':
      // methodNam = this.api_budget_status
        methodNam = this.api_sol_planned_quarter
        break;
      case 'budgetworking' :
        methodNam = this.api_budget_quarter
        break;
   
      case 'budgetrevision' :
        methodNam = this.api_mid_month_budget_revision_qtr
        break;
      case 'event calendar' :
        methodNam = this.api_event_quarter
        break;  
      case 'promo quantity upload' :
        methodNam = this.api_promo_upload_view
        break;
      case 'promoqtyupload' :
        methodNam = this.api_promo_upload_view
        break;          
      case 'quantity upload' :
        methodNam = this.api_promo_quantiy_upload_view
        break;   
      case 'qtyupload' :
        methodNam = this.api_promo_quantiy_upload_view
        break;        
      case 'eventsummary' :
        methodNam = this.api_event_quarter
        break;
      case 'eventcalendar' :
        methodNam = this.api_event_quarter
        break;
      case 'eventhistorysummary':
        methodNam = this.api_event_quarter_extention
        break;
      case 'eventcalendarhistory':
        methodNam = this.api_event_quarter_extention
        break;
      case 'solupload' :
        methodNam = this.api_sol_view
        break; 
      case 'ttsfinalfile' :
        methodNam = this.api_sol_view
        break; 
      case 'solfinalfile' :
        methodNam = this.api_sol_view
        break;
      case 'account comms' :
          methodNam = this.api_sol_view
          break;      
      case 'promoqtygrid':
        methodNam = this.api_promo_upload_view
        break;
      case 'cvrevision' :
        methodNam = this.api_cv_revision_quarter;
        break; 
      case 'solfinalfilemidmonth':
        methodNam = this.api_sol_mid_month_view;
        break;
      case 'solfinalregular':
        methodNam = this.api_sol_view;
        break;
      case 'soluploadbackmidmonth':
        methodNam = this.api_sol_mid_month_view;
        break;
      case 'finalsolfile':
        methodNam = this.api_sol_mid_month_view;
        break;
      case 'ttsfinalfilemidmonth':
        methodNam = this.api_sol_mid_month_view;
        break;
      case 'solfinalregularmidmonth':
        methodNam = this.api_sol_mid_month_view;
        break;
      case 'promoquantitygirdmidmonth':
        methodNam = this.api_promo_upload_mid_month_view;
        break;
      case 'midmonthquantity':
          methodNam = this.api_promo_upload_mid_month_view;
        break;
        case 'budgetstatus':
          methodNam = this.api_budget_status;
        break;
      case 'newpromoqtyupload':
        methodNam = this.api_new_promo_upload_view;
        break;
      case 'budget-transfer':
        methodNam = this.api_budget_transfer_view;
        break;
      case 'solaccountcomms' :
        methodNam = this.api_account_comms_view
        break;  
      case 'accountCommsSingles':
        methodNam = this.api_account_comms_upload;
        break;
      default:
        methodNam = this.api_dp_quarter;
        break;  
    }
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
      return this.http.get(methodNam, { headers: headers })
  }

  

  method_customer(data) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });          
      return this.http.post(this.api_customer, data, { headers: headers })
  }

  method_product(data) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });          
      return this.http.post(this.api_products, data, { headers: headers })
  }

  method_dp(data) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    headers.set('quarter', data.quarter)
    headers.set('pageindex', data.pageindex)
    headers.set('pageSize', data.pageSize)
    headers.set('filter', '')
    .set('month', data.month)         
      return this.http.post(this.api_dp, data, { headers: headers })
    // let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    // headers = headers.set('quarter', data.quarter)
    // .set('month', data.month)         
    //   return this.http.post(this.api_dp, data, { headers: headers })
  }

  method_dp_paginator(data) {
    if(data.pageindex == 0)
        data.pageindex = 1;
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    headers = headers.set('quarter',data.quarter)
    .set('month',data.month)         
    return this.http.post(this.api_dp_paginator, { pagetitle: 'DP',pageindex:data.pageindex,pageSize :data.pageSize,filter: data.filter}, { headers: headers })  
  }

 
 method_bhp(data,pagination) {
  let httpHeaders = new HttpHeaders()
    .set('quarter', data.quarter)
    .set('month', data.month)
    .set('requestType', data.requestType)
    .set('loggeduser', '');

  return this.http.post(this.api_bhp, {pageindex:pagination.pageindex,pageSize :pagination.pageSize}, { headers: httpHeaders });
}
  
  

  method_request(data) {
    let httpHeaders = new HttpHeaders();    
    httpHeaders = httpHeaders.set('quarter', data.quarter)
    .set('month', data.month)
    .set('requestType',data.requestType)
    .set('requestsStatus',data.requestType)
    .set('loggeduser','')         
    return this.http.get(this.api_request_summary, { headers: httpHeaders })
  }

  method_edit_event(data)
  {
    let httpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set('reqId',data.reqid)
    .set('account',data.account)
    .set('smallCategory', data.smallCategory)
    .set('month', data.month)
    .set('screenName', data.request_from)
    return this.http.get(this.api_event_get_edit, { headers: httpHeaders })
  }

  event_calendar_exten_modify_enable(data)
  {
    let httpHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });    
    return this.http.post(this.api_event_extention_modify_view,data, { headers: httpHeaders })
  }

  method_event_details(data)
  {
    let httpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set('reqId',data.reqid)
    .set('account',data.account)
    .set('smallCategory', data.smallCategory)
    .set('month', data.month)
    .set('screenName', data.request_from)
    return this.http.get(this.api_get_details, { headers: httpHeaders })
  }

  method_event_get_account_smallc(data,quarter)
  {
    let httpHeaders = new HttpHeaders();
    httpHeaders = httpHeaders.set('month',data);
    httpHeaders = httpHeaders.set('quarter',quarter);
    return this.http.get(this.api_event_get_account_smallc, { headers: httpHeaders })
  }

  method_get_request_summary(data)
  {
    let httpHeaders = new HttpHeaders();    
    httpHeaders = httpHeaders.set('quarter', data.quarter)
    .set('month', data.month)
    .set('requestType',data.requestType)
    .set('requestsStatus',data.requestType)
    .set('loggeduser','')         
    return this.http.get(this.api_request_summary_v1, { headers: httpHeaders })
  }

  method_get_request_details(data): Observable<any>
  {
    let httpHeaders = new HttpHeaders();    
    httpHeaders = httpHeaders.set('reqId', data.request_id)   
    .set('reqSummaryType',data.reqType) 
    return this.http.get(this.api_request_details_v1, { headers: httpHeaders })
  }

  // Dummy & for Reference

  getData(): Observable<HttpResponse<any>> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer your-token-here' // Replace with your actual token
    });

    return this.http.get<any>(`${this.baseUrl}/get-endpoint`, { headers, observe: 'response' })
      .pipe(
        map((response: HttpResponse<any>) => {
          return response;
        }),
        catchError(this.handleError)
      );
  }

  postData(data: any): Observable<HttpResponse<any>> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': 'Bearer your-token-here' // Replace with your actual token
    });

    return this.http.post<any>(`${this.baseUrl}/post-endpoint`, data, { headers, observe: 'response' })
      .pipe(
        map((response: HttpResponse<any>) => {
          return response;
        }),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error.status);
    return throwError('Something bad happened; please try again later.');
  }


  getUserPemissionForPromoModule(moduleID)
  {
      const encryptedData = localStorage.getItem('puperm');
      this.UserPermissions = encryptedData ? this.decryptData(encryptedData) : null;    
      const filteredData = this.UserPermissions.filter(item => item.module_id === moduleID);
      return filteredData;    
  }

  report_File_downLoad(data){
    let httpHeaders = new HttpHeaders();    
    return this.http.post(this.api_report_download, data, { headers: httpHeaders })
  }

   sol_regular_report_downLoad(data){
    let httpHeaders = new HttpHeaders();  
    httpHeaders =httpHeaders.set('emailId',data.emailId)  
    httpHeaders =httpHeaders.set('quarter',data.quarter)  
    httpHeaders =httpHeaders.set('month',data.month)  
    return this.http.get(this.api_sol_regular_report_download,  { headers: httpHeaders })
  }
  midMonthBudgetRevisionQTRdata(data) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    headers = headers.set('quarter', data.quarter);
    headers = headers.set('email_id', localStorage.getItem('email'));
    headers = headers.set('month', data.month);
    return this.http.post(this.api_midmonth_budget_revision, '', { headers: headers });
  }

  checkBudgetRevIsallowed(data) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' }); 
    headers = headers.set('quarter', data.quarter);
    headers = headers.set('email_id', localStorage.getItem('email'));
    headers = headers.set('month', data.month);
    return this.http.post(this.api_check_budget_rev_signoff, data, { headers: headers });
  }
  getAPICVRevisionDecreasedAccountsInfo(data:any) {
    let headers = new HttpHeaders()
      .set('Content-Type', 'application/json')
      .set('quarter', data.quarter)
      .set('emailId', localStorage.getItem('email'));
    return this.http.get(this.api_cv_revision_decreased_accounts_info, { headers: headers });
  }
  getAPIbudgetTransfer(data:any) {
    let headers = new HttpHeaders()
      .set('Content-Type', 'application/json')
      .set('quarter', data.quarter)
      .set('emailId', localStorage.getItem('email'));
    return this.http.get(this.api_budget_transfer_info, { headers: headers });
  }
  matchBudgetForSelectedAccounts(data, accountInfo) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter);
    headers = headers.set('emailId', localStorage.getItem('email'));
    const body = {
      selectedACsInfoToMatchBudget: accountInfo
    };
    return this.http.post(this.api_matchbudget_for_selected_accounts, body, { headers: headers });
  }

  updateRevisedBudgetData(data, budgetInfo) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter);
    headers = headers.set('emailId', localStorage.getItem('email'));
    const body = {
      updatedBudgetInfo: budgetInfo
    };
    return this.http.post(this.api_budget_midmonth_updateRevisedBudgetData, body, { headers: headers });
  }

  updateBudgetTransferData(data, budgetInfo) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter);
    headers = headers.set('emailId', localStorage.getItem('email'));
    const body = {
      updatedBudgetInfo: budgetInfo,
      selected_quarter: data.quarter

    };
    return this.http.post(this.api_budget_transfer_data, budgetInfo, { headers: headers });
  }

  deleteUploadedFile(data){
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('Quarter', data.quarter);
    headers = headers.set('emailId', localStorage.getItem('email'));
    headers = headers.set('Month', data.month);   
    return this.http.post(this.api_budget_midmonth_Delete_uploadedRevisedBudgetData,'' ,{ headers: headers });
  }

  getBudgetStatusInfo(data:any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter);
    headers = headers.set('emailId', localStorage.getItem('email'));
    return this.http.post(this.api_budget_status_info, '', { headers: headers });
  }
  getSolPlannedVSActual(data:any) {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    headers = headers.set('quarter', data.quarter);
    headers = headers.set('emailId', localStorage.getItem('email'));
    return this.http.post(this.api_planned_Vs_actula_info, '', { headers: headers });
  }
}

function filterPermission (permissionData: any, moduleId: string, key: string): any 
 {
  return permissionData
    .filter(permission => permission.module_id.toString() === moduleId)
    .map(permission => permission[key as keyof typeof permission]);
};