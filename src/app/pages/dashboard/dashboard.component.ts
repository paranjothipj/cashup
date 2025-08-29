import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChartType, ChartOptions  } from 'chart.js';
import { ChartDataset } from 'chart.js';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgxGaugeModule } from 'ngx-gauge';
import { NgChartsModule } from 'ng2-charts';
import { CommonModule } from '@angular/common';
import { NgxEchartsModule } from 'ngx-echarts';
import { ShareMethodService } from 'src/app/services/share-method.service';



@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: true,
  imports:[
    BrowserModule,
    CommonModule,
    BrowserAnimationsModule,
    NgxGaugeModule,
    NgChartsModule,
    NgxEchartsModule 
  ]
})
export class DashboardComponent implements OnInit,OnDestroy {
  subscription: any;
    
  constructor( private sharedService: ShareMethodService,) { 
  }

  ngOnDestroy(): void {
   
    this.sharedService.passSelectedMethod(null);
    this.sharedService.triggerMethod(null);
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  ngOnInit(): void {
  }
  statuses = [
    { color: 'green', text: 'BHP List Uploaded' },
    { color: 'red', text: 'BHP List Uploaded' },
    { color: 'orange', text: 'BHP List Uploaded' },
    { color: 'green', text: 'BHP List Uploaded' },
    { color: 'green', text: 'BHP List Uploaded' },
    { color: 'green', text: 'BHP List Uploaded' }
  ];

  notifications = [
    { color: 'blue', text: 'Upload BHP Quarter File' },
    { color: 'yellow', text: 'Upload BHP Quarter File' },
    { color: 'green', text: 'Upload BHP Quarter File' }
  ];

  barChartOptions = {
    xAxis: {
      type: 'category',
      data: ['JAN', 'FEB', 'MAR']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [65, 59, 80],
        type: 'bar',
        color: 'rgba(63,81,181,0.6)'
      }
    ]
  };

  pieChartOptions = {
    series: [
      {
        type: 'pie',
        data: [
          { value: 52, name: 'BHP' },
          { value: 48, name: 'Non-BHP' }
        ]
      }
    ]
  };

  optionLine = {
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        data: [150, 230, 224, 218, 135, 147, 260],
        type: 'line'
      }
    ]
  };
  
  

  optionBHP = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        center: ['50%', '75%'],
        radius: '90%',
        min: 0,
        max: 1,
        splitNumber: 8,
        axisLine: {
          lineStyle: {
            width: 6,
            color: [
              [0.25, '#FF6E76'],
              [0.5, '#FDDD60'],
              [0.75, '#FDDD60'],
              [1, '#7CFFB2']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 20,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          length: 12,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        splitLine: {
          length: 20,
          lineStyle: {
            color: 'auto',
            width: 5
          }
        },
        axisLabel: {
          color: '#464646',
          fontSize: 20,
          distance: -60,
          rotate: 'tangential',
          formatter: function (value: number) {
            if (value === 0.875) {
              return 'Grade A';            
            } else if (value === 0.625) {
              return 'Grade B';
            } 
            // else if (value === 0.375) {
            //   return 'Grade C';
            // } 
            else if (value === 0.125) {
              return 'Grade D';
            }
            return '';
          }
        },
        title: {
          offsetCenter: [0, '-10%'],
          fontSize: 20
        },
        detail: {
          fontSize: 30,
          offsetCenter: [0, '-35%'],
          valueAnimation: true,
          formatter: function (value: number) {
            return Math.round(value * 100) + '';
          },
          color: 'inherit'
        },
        data: [
          {
            value: 0.255,
            name: 'BHP'
          }
        ]
      }
    ]
  };

  optionNBHP = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        center: ['50%', '75%'],
        radius: '90%',
        min: 0,
        max: 1,
        splitNumber: 8,
        axisLine: {
          lineStyle: {
            width: 6,
            color: [
              [0.25, '#FF6E76'],
              [0.5, '#FDDD60'],
              [0.75, '#FDDD60'],
              [1, '#7CFFB2']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 20,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          length: 12,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        splitLine: {
          length: 20,
          lineStyle: {
            color: 'auto',
            width: 5
          }
        },
        axisLabel: {
          color: '#464646',
          fontSize: 20,
          distance: -60,
          rotate: 'tangential',
          formatter: function (value: number) {
            if (value === 0.875) {
              return 'Grade A';
            }
            // } else if (value === 0.625) {
            //   return 'Grade B';
            // } else if (value === 0.375) {
            //   return 'Grade C';
            // } else if (value === 0.125) {
            //   return 'Grade D';
            // }
            return '';
          }
        },
        title: {
          offsetCenter: [0, '-10%'],
          fontSize: 20
        },
        detail: {
          fontSize: 30,
          offsetCenter: [0, '-35%'],
          valueAnimation: true,
          formatter: function (value: number) {
            return Math.round(value * 100) + '';
          },
          color: 'inherit'
        },
        data: [
          {
            value: 0.7,
            name: 'Non-BHP'
          }
        ]
      }
    ]
  };

  optionALL = {
    series: [
      {
        type: 'gauge',
        startAngle: 180,
        endAngle: 0,
        center: ['50%', '75%'],
        radius: '90%',
        min: 0,
        max: 1,
        splitNumber: 8,
        axisLine: {
          lineStyle: {
            width: 6,
            color: [
              [0.25, '#FF6E76'],
              [0.5, '#FDDD60'],
              [0.75, '#FDDD60'],
              [1, '#7CFFB2']
            ]
          }
        },
        pointer: {
          icon: 'path://M12.8,0.7l12,40.1H0.7L12.8,0.7z',
          length: '12%',
          width: 20,
          offsetCenter: [0, '-60%'],
          itemStyle: {
            color: 'auto'
          }
        },
        axisTick: {
          length: 12,
          lineStyle: {
            color: 'auto',
            width: 2
          }
        },
        splitLine: {
          length: 20,
          lineStyle: {
            color: 'auto',
            width: 5
          }
        },
        axisLabel: {
          color: '#464646',
          fontSize: 20,
          distance: -60,
          rotate: 'tangential',
          formatter: function (value: number) {
            if (value === 0.875) {
              return 'Grade A';
            }
            // } else if (value === 0.625) {
            //   return 'Grade B';
            // } else if (value === 0.375) {
            //   return 'Grade C';
            // } else if (value === 0.125) {
            //   return 'Grade D';
            // }
            return '';
          }
        },
        title: {
          offsetCenter: [0, '-10%'],
          fontSize: 20
        },
        detail: {
          fontSize: 30,
          offsetCenter: [0, '-35%'],
          valueAnimation: true,
          formatter: function (value: number) {
            return Math.round(value * 100) + '';
          },
          color: 'inherit'
        },
        data: [
          {
            value: 0.7,
            name: 'Overall'
          }
        ]
      }
    ]
  };


}
