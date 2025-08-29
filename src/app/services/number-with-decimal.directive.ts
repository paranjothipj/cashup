import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: 'input[appNumberWithDecimal]',
  standalone: true
})
export class NumberWithDecimalDirective {

  constructor(private _el: ElementRef) { }
  @HostListener('input',['$event']) onInputChange(event){
    const initialValue = this._el.nativeElement.value;
    this._el.nativeElement.value = initialValue.replace(/[^0-9.]*/g, '');
    // const parts = initialValue.split('.');
    // if (parts.length>=2){
    //   this._el.nativeElement.value = parts[0]+"." +parts[1];
    // }
    // if (parts[1]){
    //   this._el.nativeElement.value = parts[0]+"." +parts[1].substring(0, 2);
    // }
    // if (this._el.nativeElement.value>10000)
    //   this._el.nativeElement.value = 10000;   
    if (initialValue !== this._el.nativeElement.value) {
      event.stopPropagation();
    }
  }
}
