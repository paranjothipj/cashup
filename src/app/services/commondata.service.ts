import { Injectable, EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CommondataService {
  
  pageOptions:number[] = [25,50,75,100]
  myGlobalVar  : any;
  tableData = [
    
  ];
  
  constructor() { }

  changeDetected = new EventEmitter<any>();

  emitChange(data: any) {
    this.changeDetected.emit(data);
  }

  setMyGV(val: any){
    this.tableData = [];
    this.tableData = val;
  }

  getMyGV(){
    return this.tableData;
  }

  getStorage(Ukey: any)
  {
    if (localStorage.getItem(Ukey) !== null) {      
      return localStorage.getItem(Ukey);      
      } else {
          return '';
      }
  }

  setStorage(Ukey: any, UValue: any)
  {
    localStorage.setItem(Ukey,UValue);
  }

  delStorage(Ukey: any)
  {
    return localStorage.removeItem(Ukey);
  }

  setJsonData(Ukey: any, UValue: any)
  {
    localStorage.setItem(Ukey, JSON.stringify(UValue))
  }

  getJsonData(Ukey:any)
  {
    return JSON.parse(localStorage.getItem(Ukey));
  }

  delJsonData(Ukey:any)
  {
    localStorage.removeItem(Ukey);
  }

}


