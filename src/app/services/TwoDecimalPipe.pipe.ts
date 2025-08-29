import { Pipe, PipeTransform } from '@angular/core';
import { number } from 'echarts';

@Pipe({
  name: 'twoDecimal',
  standalone: true 
})
export class TwoDecimalPipe implements PipeTransform {
  transform(value: any): any {
    if (value === null || value === undefined) {
      return value;
    }
    // Round to two decimals and return as a string
   // console.log('rrrrrrrrr',value);
    //if (typeof value=='number')
      return parseFloat(value).toFixed(2);
    // else
    //   return value;
  }
}
