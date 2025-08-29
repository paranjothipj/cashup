import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { TabsModule } from 'ngx-bootstrap/tabs';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { CollapseModule } from 'ngx-bootstrap/collapse';
import { AlertModule } from 'ngx-bootstrap/alert';
import { NgApexchartsModule } from 'ng-apexcharts';
import { FullCalendarModule } from '@fullcalendar/angular';
import { SimplebarAngularModule } from 'simplebar-angular';
import { LightboxModule } from 'ngx-lightbox';

import { WidgetModule } from '../shared/widget/widget.module';
import { UIModule } from '../shared/ui/ui.module';

// Emoji Picker
import { PickerModule } from '@ctrl/ngx-emoji-mart';

import { PagesRoutingModule } from './pages-routing.module';

// import { DashboardsModule } from './dashboards/dashboards.module';
import { HTTP_INTERCEPTORS, HttpClientModule, provideHttpClient, withInterceptors, withInterceptorsFromDi } from '@angular/common/http';
// import { MrpComponent } from './mrp/mrp.component';
// import { DpComponent } from './dp/dp.component';
import { PaginationModule } from 'ngx-bootstrap/pagination';
// import { CustomerComponent } from './customer/customer.component';
// import { ProductComponent } from './product/product.component';
import { CpMapingComponent } from './cp-maping/cp-maping.component';
import { AdminComponent } from './admin/admin.component';
import { ToastrModule } from 'ngx-toastr';
import { CustomtoastComponent } from '../services/customtoast/customtoast.component';
import { MatSelectModule } from '@angular/material/select';
import { EventCalendarComponent } from './event-calendar/event-calendar.component';
import { DateUtilityPipe } from '../services/date-utility.pipe';
// import { DashboardComponent } from './dashboard/dashboard.component';
import { ChartType, ChartOptions  } from 'chart.js';
import { ChartDataset } from 'chart.js';
// import { NgxGaugeModule } from 'ngx-gauge';
// import { NgChartsModule } from 'ng2-charts';
import { NgxEchartsModule } from 'ngx-echarts';
import { BrowserModule } from '@angular/platform-browser';
// import { BudgetSummaryComponent } from './budget-summary/budget-summary.component';
// import { PromoqtyUploadComponent } from './promoqty-upload/promoqty-upload.component';
// import { DashboardComponent } from './dashboard/dashboard.component';
// import { EventCalendarSummaryComponent } from './event-calendar-summary/event-calendar-summary.component';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';

import { MatDialogActions, MatDialogContent, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { EventCalenderPopupComponent } from './event-calendar/event-calender-popup/event-calender-popup/event-calender-popup.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EventCalenderHistoricalPopupComponent } from './event-calendar-historical/event-calender-historical-popup/event-calender-historical-popup/event-calender-historical-popup.component';
import { UserMappedListComponent } from './admin-module/user-mapped-list/user-mapped-list.component';

@NgModule({
  declarations: [
    // MrpComponent,
    // DpComponent,
    // CustomerComponent,
    // ProductComponent,
    CpMapingComponent,
    AdminComponent,
    EventCalenderPopupComponent,
    EventCalenderHistoricalPopupComponent,
    CustomtoastComponent,
    // BudgetSummaryComponent,
    // PromoqtyUploadComponent,
    // DashboardComponent
    // EventCalendarSummaryComponent,
    // DashboardComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    BsDropdownModule.forRoot(),
    ModalModule.forRoot(),
    PagesRoutingModule,
    NgApexchartsModule,
    ReactiveFormsModule,
    // DashboardsModule,
    MatSelectModule,
    HttpClientModule,
    UIModule,
    WidgetModule,
    FullCalendarModule,
    TabsModule.forRoot(),
    TooltipModule.forRoot(),
    CollapseModule.forRoot(),
    AlertModule.forRoot(),
    SimplebarAngularModule,
    LightboxModule,
    PickerModule,
    PaginationModule.forRoot(),
    MatTooltipModule,
    MatSlideToggleModule,
    ToastrModule.forRoot({
      toastComponent: CustomtoastComponent, // added custom toast!
    }),
    // NgChartsModule,
    // NgxGaugeModule,    
    // NgxEchartsModule.forRoot({ echarts: () => import('echarts') })
    NgxEchartsModule,
    MatDialogContent,
    MatDialogActions,
    MatDialogModule,
    MatButtonModule,
    MatIconModule

    
  ],  
  providers: [],
  // entryComponents: [TopbarComponent]
})
export class PagesModule { }
