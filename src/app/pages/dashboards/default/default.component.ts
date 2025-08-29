import { Component, OnInit,HostListener } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
// import { ChartType, ChartOptions, Color, ChartDataset } from 'chart.js';
// import { NgxGaugeModule } from 'ngx-gauge';
// import { NgChartsModule } from 'ng2-charts';
import { NgxEchartsModule } from 'ngx-echarts';


@Component({
  selector: 'app-default',
  templateUrl: './default.component.html',
  styleUrls: ['./default.component.scss'],  
  // standalone: false,  
  
})
export class DefaultComponent implements OnInit  {
  constructor() { 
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
    { status: 'blue', message: 'Upload BHP Quarter File' },
    { status: 'yellow', message: 'Upload BHP Quarter File' },
    { status: 'green', message: 'Upload BHP Quarter File' },
    { status: 'green', message: 'Upload BHP Quarter File' },
  ];
   items = [
    { status: 'green', value: 'DP added' },
    { status: 'red', value: 'MRP added' },
    { status: 'orange', value: 'BHP list closed' },
    { status: 'green', value: 'Event calendar closed' },
    { status: 'green', value: 'Budget approved' },
    { status: 'green', value: 'Promo grid uploaded' },
    { status: 'green', value: 'Quantity uploaded' },
    { status: 'green', value: 'SOL upload back' },
    { status: 'green', value: 'SOL released' },
    { status: 'green', value: 'SOL comms triggered' },
    { status: 'green', value: 'Mid month changes done' },
    { status: 'green', value: 'Mid month SOL released' },
    { status: 'green', value: 'Mid month SOLs communicated' },
    { status: 'green', value: 'Claims uploaded' },
    { status: 'green', value: 'Claims processed' },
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


  scrollLeft() {
    const container = document.querySelector('.scroll-container');
    container.scrollBy({ left: -100, behavior: 'smooth' });
  }
  
  scrollRight() {
    const container = document.querySelector('.scroll-container');
    container.scrollBy({ left: 100, behavior: 'smooth' });
  }

}
