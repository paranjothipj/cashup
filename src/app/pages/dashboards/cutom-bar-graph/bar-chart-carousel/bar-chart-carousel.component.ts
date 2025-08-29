import { Component, OnInit } from '@angular/core';
import {
  ApexChart,
  ApexAxisChartSeries,
  ApexXAxis,
  ApexYAxis,
  ApexStroke,
  ApexFill,
  ApexDataLabels,
  ApexMarkers,
  ApexPlotOptions,
  ApexTooltip,
  ApexGrid,
  ApexTitleSubtitle
} from "ng-apexcharts";

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  stroke: ApexStroke;
  fill: ApexFill;
  dataLabels: ApexDataLabels;
  markers: ApexMarkers;
  colors: string[];
  plotOptions: ApexPlotOptions;
  tooltip: ApexTooltip;
  grid: ApexGrid;
  title: ApexTitleSubtitle;
};

@Component({
  selector: 'app-bar-chart-carousel',
  templateUrl: './bar-chart-carousel.component.html',
  styleUrls: ['./bar-chart-carousel.component.css']
})
export class BarChartCarouselComponent implements OnInit {
  public chartOptions: Partial<ChartOptions>;
  slides = [1, 2, 3]; // Add as many slides as needed
  currentSlide = 0;

  slideConfig = {
    slidesToShow: 1,
    slidesToScroll: 1,
    dots: true,
    infinite: false,
    arrows: false,
    autoplay: false,
    adaptiveHeight: true,
    customPaging: function(slider, i) {
      return '<span class="dot"></span>';
    }
  };

  constructor() {
    this.chartOptions = {
      series: [
        {
          name: "Planned TTS",
          type: "column",
          data: [30, 50, 70]
        },
        {
          name: "Actual TTS",
          type: "line",
          data: [20, 40, 80]
        }
      ],
      chart: {
        height: 350,
        type: "line",
        stacked: false,
        toolbar: {
          show: false // Disable the toolbar
        }
      },
      xaxis: {
        categories: ["JAN", "FEB", "MAR"]
      },
      yaxis: {
        labels: {
          show: false
        },
      },
      stroke: {
        width: [0, 2] // Reduce the thickness of the line
      },
      fill: {
        opacity: [0.85, 1]
      },
      dataLabels: {
        enabled: false
      },
      markers: {
        size: [0, 4] // Adjust marker size if necessary
      },
      colors: ["#6b82d6", "#000000"], // Color for bar and line
      plotOptions: {
        bar: {
          columnWidth: '30%', // Reduce the thickness of the bar
          distributed: true,
          colors: {
            ranges: [
              {
                from: 0,
                to: 100,
                color: '#6b82d6' // Change this to the desired bar color
              }
            ]
          }
        }
      },
      tooltip: {
        enabled: true,
        custom: ({ series, seriesIndex, dataPointIndex, w }) => {
          const value = series[seriesIndex][dataPointIndex];
          return `
            <div style="display: flex; align-items: center; margin-left: 10px;padding:5px">
                <div style="width: 2px; height: 25px; background-color: #00a99d; margin-right: 5px; border-radius: 10px; margin-top: 5px;"></div>
                <div style="line-height: normal;">
                    <span style="color: #00a99d; font-size: 12px; margin-bottom: 2px; font-weight: 900;font-family: 'Roboto', sans-serif;">Planned</span>
                    <div style="display: flex; align-items: center; gap: 3px; font-size: 12px;">
                        <span style="color: #000; background-color: #f0f1ff; padding: 2px 5px; border-radius: 5px; font-weight: 900; color:#1e37c7;font-family: 'Roboto', sans-serif;">${value} cr</span>
                        <div style="width: 1px; height: 10px; background-color: #00a99d; margin: 0 3px;"></div>
                        <span style="color: #000; background-color: #f0f1ff; padding: 2px 5px; border-radius: 5px; font-weight: 900; color:#1e37c7;font-family: 'Roboto', sans-serif;">${(value / 50 * 100).toFixed(1)}%</span>
                    </div>
                </div>
            </div>`;
        }
      },
      grid: {
        show: true
      },
      title: {
        text: 'Overall', // Default title
        align: 'center',
        style: {
          fontSize: '16px',
          fontWeight: 'bold',
          color: '#263238'
        }
      }
    };
  }

  ngOnInit(): void {
  }

  
}
