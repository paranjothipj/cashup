import { PromoqtyUploadMidMonthComponent } from './mid-month/promo-upload-mid-month/promoqty-upload-mid-month.component';
import { QuantityGridComponent } from './quantity-grid/quantity-grid/quantity-grid.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DefaultComponent } from './dashboards/default/default.component';
import { MrpComponent } from './mrp/mrp.component';
import { DpComponent } from './dp/dp.component';
import { CustomerComponent } from './customer/customer.component';
import { ProductComponent } from './product/product.component';
import { BhpComponent } from './bhp/bhp.component';
import { AdminComponent } from './admin/admin.component';
import { CpMapingComponent } from './cp-maping/cp-maping.component';
import { AuthGuard } from '../core/guards/auth.guard';
import { RequestSummaryComponent } from './request-summary/request-summary.component';
import { EventCalendarComponent } from './event-calendar/event-calendar.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { BudgetSignoffComponent } from './budget-signoff/budget-signoff.component';
import { BudgetsignoffWorkingComponent } from './budgetsignoff-working/budgetsignoff-working.component';
import { EventCalendarSummaryComponent } from './event-calendar-summary/event-calendar-summary.component';
import { PromoqtyUploadComponent } from './promoqty-upload/promoqty-upload.component';
import { BudgetSummaryComponent } from './budget-summary/budget-summary.component';
import { PromoqtyGridComponent } from './promoqty-grid/promoqty-grid.component';
import { QuantityUploadComponent } from './quantity-upload/quantity-upload-component';
import { SolUploadComponent } from './sol/sol-upload/sol-upload.component';
import { SolTtsFinalFileComponent } from './sol/sol-tts-final-file/sol-tts-final-file.component';
import { SolUploadFileComponent } from './sol/sol-upload-file/sol-upload-file.component';
import { SolAccountsCommsComponent } from './sol/sol-accounts-comms/sol-accounts-comms.component';
import { CvRevisionComponent } from './mid-month/cv-revision/cv-revision.component';
import { BudgetRevisionComponent } from './mid-month/budget-revision/budget-revision.component';
import { PromoQuantityGridMidMonthComponent } from './mid-month/promo-quantity-grid-mid-month/promo-quantity-grid-mid-month.component';
import { SolUploadMidMonthComponent } from './mid-month/sol-upload-mid-month/sol-upload-mid-month.component';
import { SolFinalFileMidMonthComponent } from './mid-month/sol-final-file-mid-month/sol-final-file-mid-month.component';
import { FinalSolFileComponent } from './mid-month/final-sol-file/final-sol-file.component';
import { TTSFinalFileMidMonthComponent } from './mid-month/tts-final-file-mid-month/tts-final-file-mid-month.component';
import { SolFileMidMonthRegularComponent } from './mid-month/sol-file-mid-month-regular/sol-file-mid-month-regular.component';
import { BudgetStatusComponent } from './budget-status/budget-status.component';
import { NewPromoqtyUploadComponent } from './new-promoqty-upload/new-promoqty-upload.component';
import { EventCalendarHistoricalSummaryComponent } from './event-calendar-historical-summary/event-calendar-historical-summary.component';
import { EventCalendarHistoricalComponent } from './event-calendar-historical/event-calendar-historical.component';
import { SolPlannedVsActuals } from './sol/sol-planned-vs-actuals/sol-planned-vs-actuals.component';
import { BudgetTransferComponent } from './budget-transfer/budget-transfer.component';
import { UsersListComponent } from './admin-module/users-list/users-list.component';
import { UserMappedListComponent } from './admin-module/user-mapped-list/user-mapped-list.component';
import { StatusLogComponent } from './admin-module/status-log/status-log.component';
import { AccordionComponent } from 'ngx-bootstrap/accordion';
import { AccountListComponent } from './admin-module/account-list/account-list.component';
import { SolFileRegularComponent } from './sol/sol-file-regular/sol-file-regular.component';

const routes: Routes = [
  // { path: '', redirectTo: 'dashboard' },
  {
    path: "",
    component: DefaultComponent, data: { title: 'Home' }, canActivate: [AuthGuard]
  },
  // { path: 'dashboard', component: DashboardComponent, pathMatch:"full" , data: { title: 'Home' }, canActivate: [AuthGuard] },
  { path: 'dashboard', component: DefaultComponent, canActivate:[AuthGuard] },
  { path: 'dashboards', loadChildren: () => import('./dashboards/dashboards.module').then(m => m.DashboardsModule), canActivate:[AuthGuard] },  
  { path: 'mrp', component: MrpComponent, data: { title: 'MRP' }, canActivate: [AuthGuard] },
  { path: 'dp', component: DpComponent, data: { title: 'DP' }, canActivate: [AuthGuard] },
  { path: 'customer', component: CustomerComponent, data: { title: 'Customer' }, canActivate: [AuthGuard] },
  { path: 'product', component: ProductComponent, data: { title: 'Product' }, canActivate: [AuthGuard] },
  { path: 'bhp', component: BhpComponent, data: { title: 'BHP' }, canActivate: [AuthGuard] },
  { path: 'admin', component: AdminComponent, data: { title: 'Admin' }, canActivate: [AuthGuard] },
  { path: 'cpmaping', component: CpMapingComponent, data: { title: 'CP Maping' }, canActivate: [AuthGuard] },
  { path: 'requestsummary', component: RequestSummaryComponent, data: { title: 'Request Summary' }, canActivate: [AuthGuard] },
  { path: 'cpmaping', component: CpMapingComponent, data: { title: 'CPMaping' }, canActivate: [AuthGuard] },
  // { path: 'requestsummary', component: RequestSummaryComponent, data: { title: 'RequestSummary' }, canActivate: [AuthGuard] },
  { path: 'eventcalendar', component: EventCalendarComponent, data: { title: 'Event Calendar Working' }, canActivate: [AuthGuard] },
  { path: 'eventcalendarhistory', component: EventCalendarHistoricalComponent, data: { title: 'Event Calendar Historical Working' }, canActivate: [AuthGuard] },
  { path: 'eventsummary', component: EventCalendarSummaryComponent, data: { title: 'Event Calendar' }, canActivate: [AuthGuard] },
  { path: 'budgetsignoff', component: BudgetSignoffComponent, data: { title: 'Budget Signoff' }, canActivate: [AuthGuard] },
  { path: 'budgetworking', component: BudgetsignoffWorkingComponent, data: { title: 'Budget Signoff Working' }, canActivate: [AuthGuard] },
  { path: 'promoqtyupload', component: PromoqtyUploadComponent, data: { title: 'Promo Upload' }, canActivate: [AuthGuard] },
  { path: 'budgetsummary', component: BudgetSummaryComponent, data: { title: 'Budget Summary' }, canActivate: [AuthGuard] },
  { path: 'promoqtygrid', component: PromoqtyGridComponent, data: { title: 'Promo Quantity Grid' }, canActivate: [AuthGuard] },
  { path: 'qtyupload', component: QuantityUploadComponent, data: { title: 'Quantity Upload' }, canActivate: [AuthGuard] },
  { path: 'qtygrid', component: QuantityGridComponent, data: { title: 'Quantity Grid' }, canActivate: [AuthGuard] },
  { path: 'solupload', component: SolUploadComponent, data: { title: 'SOL Upload' }, canActivate: [AuthGuard] },
  { path: 'ttsfinalfile', component: SolTtsFinalFileComponent, data: { title: 'TTS final file' }, canActivate: [AuthGuard] },
  { path: 'solfinalfile', component: SolUploadFileComponent, data: { title: 'Sol final file' }, canActivate: [AuthGuard] },
  { path: 'solaccountcomms', component: SolAccountsCommsComponent, data: { title: 'Account Comms' }, canActivate: [AuthGuard] },
  { path: 'cvrevision', component: CvRevisionComponent, data: { title: 'CV Revision' }, canActivate: [AuthGuard] },
  { path: 'budgetrevision', component: BudgetRevisionComponent, data: { title: 'Budget Revision' }, canActivate: [AuthGuard] },
  { path: 'midmonthquantity', component: PromoQuantityGridMidMonthComponent, data: { title: 'Promo qty grid-Mid month' }, canActivate: [AuthGuard] },
  { path: 'soluploadbackmidmonth', component: SolUploadMidMonthComponent, data: { title: 'SOL Upload back-Mid Month' }, canActivate: [AuthGuard] },
  { path: 'solfinalfilemidmonth', component: SolFinalFileMidMonthComponent, data: { title: 'SOL file Mid Month' }, canActivate: [AuthGuard] },
  { path: 'finalsolfile', component: FinalSolFileComponent, data: { title: 'SOL file- Mid Month' }, canActivate: [AuthGuard] },
  { path: 'ttsfinalfilemidmonth', component: TTSFinalFileMidMonthComponent, data: { title: 'PPM and fin view- Mid Month' }, canActivate: [AuthGuard] },
  { path: 'ttsfinalfilemidmonth', component: TTSFinalFileMidMonthComponent, data: { title: 'PPM and fin view- Mid Month' }, canActivate: [AuthGuard] },
  { path: 'solfinalregularmidmonth', component: SolFileMidMonthRegularComponent, data: { title: 'SOL (Regular + Midmonth)' }, canActivate: [AuthGuard] },
  { path: 'solfinalregular', component: SolFileRegularComponent, data: { title: 'SOL Regular' }, canActivate: [AuthGuard] },
  { path: 'mid-month-promo-upload', component: PromoqtyUploadMidMonthComponent, data: { title: 'Promo Upload Mid Month' }, canActivate: [AuthGuard] },
  { path: 'budget-status', component: BudgetStatusComponent, data: { title: 'Budget Status' }, canActivate: [AuthGuard] },
  { path: 'newpromoqtyupload', component: NewPromoqtyUploadComponent, data: { title: 'New Promo Upload- Mid Month' }, canActivate: [AuthGuard] },
  { path: 'budget-transfer', component: BudgetTransferComponent, data: { title: 'Budget Transfer' }, canActivate: [AuthGuard] },

  { path: 'eventhistorysummary', component: EventCalendarHistoricalSummaryComponent, data: { title: 'Event Calendar-Historical' }, canActivate: [AuthGuard] },
  { path: 'SolPlannedVsActuals', component: SolPlannedVsActuals, data: { title: 'SOL release summary' }, canActivate: [AuthGuard] },
  { path: 'users', component: UsersListComponent, data: { title: 'User status' }, canActivate: [AuthGuard] },
  { path: 'update-users', component: UserMappedListComponent, data: { title: 'Update User' }, canActivate: [AuthGuard] },
  { path: 'status-log', component: StatusLogComponent, data: { title: 'Status Log' }, canActivate: [AuthGuard] },
  { path: 'account', component: AccountListComponent, data: { title: 'Account' }, canActivate: [AuthGuard] },




];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PagesRoutingModule { }
