import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ShareMethodService {

  private methodCalledSource = new Subject<void>();
  methodCalled$ = this.methodCalledSource.asObservable();

  private fileUloadedFor_BHPQuarter = new Subject<void>();
  res_uploaded_Quarter$ = this.fileUloadedFor_BHPQuarter.asObservable();

  messageforBHPQuarter(msg){
    this.fileUloadedFor_BHPQuarter.next(msg);
  }

  callMethod() {
    this.methodCalledSource.next();
  }

  isFlag: boolean = true;
  constructor() { }

  valueStore : any
  ArrayStoreData: any[] = [];
  setvalue_ev_cal(data: any){
    this.valueStore = data;
  }

  getvalue_ev_cal(){
    return this.valueStore;
  }

  setValueData(data: any, keyName)
  {
    this.ArrayStoreData.push(keyName,data);
  }

  getValueData(keyName)
  {
    this.ArrayStoreData[keyName]
  }

  private triggerMethodSource = new BehaviorSubject<any>(null);
  private passMethodSourceSelected = new Subject<any>();
  private passIsSignedOffModule = new Subject<any>();
  triggerMethod$ = this.triggerMethodSource.asObservable();
  passSelectedMethod$ = this.passMethodSourceSelected.asObservable();
  isSignedOffMethod$ = this.passIsSignedOffModule.asObservable();

  // private triggerMethodMenu = new Subject<any>();
  // triggerMenu$ = this.triggerMethodMenu.asObservable();

  triggerMethod(data: any) {    
    this.triggerMethodSource.next(data);    
  }

  passSelectedMethod(data: any) {    
    this.passMethodSourceSelected.next(data);    
  }
  isSignedOffMethod(data){
    this.passIsSignedOffModule.next(data);
  }

  // triggerMethodz_DP(data: any) {
  //   this.triggerMethodSource.next(data);
  // }

  // triggerMenu(data: boolean) {
  //   // console.log(data);
  //   this.triggerMethodMenu.next(data);
  // }
  getTriggerMethods(){
    return this.triggerMethodSource;
  }
 

  private shareEnabledSubject = new BehaviorSubject<boolean>(false);
  shareEnabled$ = this.shareEnabledSubject.asObservable();

  setShareEnabled(enabled: boolean) {
    this.shareEnabledSubject.next(enabled);
  }

}
