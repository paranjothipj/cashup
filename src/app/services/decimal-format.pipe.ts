import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'decimalFormat',
  standalone: true
})
export class DecimalFormatPipe implements PipeTransform {

  transform(value: number): string {
    // Check if the value is a number
    if (isNaN(value)) {
      return '';
    }

    // Convert number to string
    const stringValue = value.toFixed(2);

    // Check if the decimal part is .00
    if (stringValue.endsWith('.00')) {
      return value.toFixed(0);
    }

    return stringValue;
  }
}