import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { DashboardsRoutingModule } from './dashboards-routing.module';
import { UIModule } from '../../shared/ui/ui.module';
import { WidgetModule } from '../../shared/widget/widget.module';

import { NgApexchartsModule } from 'ng-apexcharts';

import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { BsDropdownModule, BsDropdownConfig } from 'ngx-bootstrap/dropdown';
import { CarouselModule } from 'ngx-bootstrap/carousel';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { ModalModule } from 'ngx-bootstrap/modal';

import { SimplebarAngularModule } from 'simplebar-angular';

import { DefaultComponent } from './default/default.component';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgxEchartsModule } from 'ngx-echarts';
import { CustomGaugeChartComponent } from './custom-gauge/custom-gauge-chart/custom-gauge-chart.component';
import { BarChartCarouselComponent } from './cutom-bar-graph/bar-chart-carousel/bar-chart-carousel.component';
import { SlickCarouselModule } from 'ngx-slick-carousel';
// import { ChartType, ChartOptions, Color, ChartDataset } from 'chart.js';
// import { NgxGaugeModule } from 'ngx-gauge';
// import { NgChartsModule } from 'ng2-charts';

@NgModule({
  declarations: [DefaultComponent, CustomGaugeChartComponent, BarChartCarouselComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    // NgxGaugeModule,
    // NgChartsModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DashboardsRoutingModule,
    UIModule,
    BsDropdownModule.forRoot(),
    TooltipModule.forRoot(),
    TabsModule.forRoot(),
    CarouselModule.forRoot(),
    WidgetModule,
    NgApexchartsModule,
    SlickCarouselModule,
    SimplebarAngularModule,
    ModalModule.forRoot(),
    NgxEchartsModule.forRoot({ echarts: () => import('echarts') })
  ],
  providers: [BsDropdownConfig],
})
export class DashboardsModule { }
