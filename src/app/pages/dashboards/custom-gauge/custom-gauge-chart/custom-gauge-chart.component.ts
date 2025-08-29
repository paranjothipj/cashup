import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-custom-gauge-chart',
  templateUrl: './custom-gauge-chart.component.html',
  styleUrls: ['./custom-gauge-chart.component.css']
})
export class CustomGaugeChartComponent implements OnInit {
  @Input() bhpValue: number = 0; // Value in percentage
  @Input() nonBhpValue: number = 0; // Value in percentage
  @Input() overallValue: number = 0; // Value in percentage

  ngOnInit(): void {
    // Additional initialization if needed
  }

  // Calculate end coordinates for the arc based on the value
  calculateArcEndCoords(value: number) {
    const radius = 90; // Should match the radius of your arc
    const angle = (180 * value) / 100; // Convert value to angle
    const radians = (angle - 90) * Math.PI / 180;
    const x = 110 + radius * Math.cos(radians);
    const y = 100 + radius * Math.sin(radians);
    return { x, y };
  }

  // Calculate path for the arc based on the value
  calculateArcPath(value: number) {
    const endCoords = this.calculateArcEndCoords(value);
    const largeArcFlag = value > 50 ? 1 : 0; // Determine if the arc is large
    return `M20 100 A 90 90 0 ${largeArcFlag} 1 ${endCoords.x} ${endCoords.y}`;
  }

  get bhpArcPath() {
    return this.calculateArcPath(this.bhpValue);
  }

  get nonBhpArcPath() {
    return this.calculateArcPath(this.nonBhpValue);
  }

  get overallArcPath() {
    return this.calculateArcPath(this.overallValue);
  }

  get bhpNeedleCoords() {
    return this.calculateNeedleCoords(this.bhpValue);
  }

  get nonBhpNeedleCoords() {
    return this.calculateNeedleCoords(this.nonBhpValue);
  }

  get overallNeedleCoords() {
    return this.calculateNeedleCoords(this.overallValue);
  }

  calculateNeedleCoords(value: number) {
  const radius = 90; // Should match the radius of your arc
  const angle = (180 * value) / 100; // Convert value to angle
  const radians = (angle - 90) * Math.PI / 180;
  const x = 110 + radius * Math.cos(radians);
  const y = 100 + radius * Math.sin(radians);
  return { x, y };
}
}
