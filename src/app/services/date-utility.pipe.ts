import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dateUtility',
  standalone: true
})
export class DateUtilityPipe implements PipeTransform {

  transform(value: string | null | undefined | ''): (number | null)[] {
    // console.log(value);
    if (!value) return [];

    return value.split(',')
      .map(dateStr => dateStr.trim())
      .filter(dateStr => dateStr) // Filter out empty strings
      .map(dateStr => {
        const date = new Date(dateStr);
        return isNaN(date.getTime()) ? null : date.getDate(); // Check for invalid dates
      });
  }

}

