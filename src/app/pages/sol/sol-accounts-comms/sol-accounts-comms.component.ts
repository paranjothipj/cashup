import { NgIf, NgFor, NgClass } from '@angular/common';
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTabChangeEvent, MatTabGroup, MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from 'src/app/services/api.service';
import { FileDownloadService } from 'src/app/services/file-download.service';
import { ShareMethodService } from 'src/app/services/share-method.service';

@Component({
  selector: 'app-sol-accounts-comms',
  templateUrl: './sol-accounts-comms.component.html',
  styleUrls: ['./sol-accounts-comms.component.css'],
  standalone: true,
  imports: [MatTabsModule, MatTableModule, NgIf, MatPaginatorModule, NgFor, MatTooltipModule, NgClass, FormsModule, MatInputModule, MatMenuModule, MatCheckboxModule],
  encapsulation: ViewEncapsulation.Emulated // Default, or set to None if needed
})
export class SolAccountsCommsComponent implements OnInit {
  selectedTabIndex = 0; // Default to 'Singles' tab
  activeTabLabel: string = 'Singles'; // To store the active tab label (or identifier)
  
  isLoading: boolean = false;  
  data: any;
  accountsType: any;
  solSignoff: any;
  promoUpload: any;
  promoSolSignoff: any[] = [];
  pagination: any;
  totalItems = 0;
  subscription: any;

  @ViewChild('singlesPaginator') singlesPaginator: MatPaginator;
  @ViewChild('combosPaginator') combosPaginator: MatPaginator;
  @ViewChild('cartRulesPaginator') cartRulesPaginator: MatPaginator;
  @ViewChild('othersPaginator') othersPaginator: MatPaginator;
  @ViewChild('accountTabs') accountTabs!: MatTabGroup;


  singlesdataSource = new MatTableDataSource();
  combosdataSource = new MatTableDataSource();
  cartRulesdataSource = new MatTableDataSource();
  othersdataSource = new MatTableDataSource();

  singlesdisplayedColumns: string[] = [];
  combosdisplayedColumns: string[] = [];
  cartRulesdisplayedColumns: string[] = []
  othersdisplayedColumns: string[] = [];

  singlesColumns: any;
  combosColumns: any;
  cartRulesColumns: any;
  othersColumns: any;

  // For new checkbox-style column filtering
  activeSinglesFilterColumn: string | null = null;
  singlesFilterSearch: { [key: string]: string } = {};
  singlesAllColumnValues: { [key: string]: string[] } = {};
  singlesSelectedValues: { [key: string]: Set<string> } = {};
  singlesSelectAllMap: { [key: string]: boolean } = {};

  // For new checkbox-style column filtering
  activeCombosFilterColumn: string | null = null;
  combosFilterSearch: { [key: string]: string } = {};
  combosAllColumnValues: { [key: string]: string[] } = {};
  combosSelectedValues: { [key: string]: Set<string> } = {};
  combosSelectAllMap: { [key: string]: boolean } = {};

  // For new checkbox-style column filtering
  activeCartRulesFilterColumn: string | null = null;
  cartRulesFilterSearch: { [key: string]: string } = {};
  cartRulesAllColumnValues: { [key: string]: string[] } = {};
  cartRulesSelectedValues: { [key: string]: Set<string> } = {};
  cartRulesSelectAllMap: { [key: string]: boolean } = {};

  // For new checkbox-style column filtering
  activeOthersFilterColumn: string | null = null;
  othersFilterSearch: { [key: string]: string } = {};
  othersAllColumnValues: { [key: string]: string[] } = {};
  othersSelectedValues: { [key: string]: Set<string> } = {};
  othersSelectAllMap: { [key: string]: boolean } = {};

  CanCreate : boolean = false;
  CanApprove: boolean = false;
  CanView: boolean = false;
  CanUpdate: boolean = false;
  
  constructor(
    private api_service:ApiService,
    private sharedService:ShareMethodService, 
    private file_download : FileDownloadService 
  ) {}

  ngOnInit() {
    // On first load, 'Singles' tab is selected by default
    this.checkCreatePermissions();
    this.activeTabLabel = 'Singles';
    sessionStorage.setItem('solAccountCommsSelectedTab', "Singles")
    this.subscription = this.sharedService.triggerMethod$.subscribe(data => {
      console.log("in sol account comms agagin")
      this.isLoading = true;
      this.pagination = {pageindex:'',pageSize:''};
      this.data = data;
      this.pagination = {
        pageindex: this.paginator?.pageIndex + 1 || 1,
        pageSize: this.paginator?.pageSize || 25
      };
      //this.getSolAccountCommsIndicator();
      console.log("data outside", data)

      if (data && (data.pagetitle =='SOLACCOUNTCOMMS' || data.pagetitle =='Account Comms')){
        console.log("data inside", data)
        //this.getSolAccountCommsData(data,pagination)
        this.getSolAccountCommsIndicator();
      }    
    }); 
  }

  ngAfterViewInit() {
    this.singlesdataSource.paginator = this.singlesPaginator;
    this.combosdataSource.paginator = this.combosPaginator;
    this.cartRulesdataSource.paginator = this.cartRulesPaginator;
    this.othersdataSource.paginator = this.othersPaginator;
  }
  
  checkCreatePermissions() {
    this.CanCreate = this.api_service.getUserPemission('130', 'cancreate');
    this.CanApprove = this.api_service.getUserPemission('130', 'canapprove');
    this.CanView = this.api_service.getUserPemission('130', 'canview');
    this.CanUpdate = this.api_service.getUserPemission('130', 'canupdate');
    
    console.log("can Create=",this.CanCreate, "Can Approve=", this.CanApprove, "Can View= ", this.CanView, "Can Update= ", this.CanCreate);
  }

  // Disable Upload/Download if only 'View' is allowed
    get disableUploadDownload(): boolean {
      return !(this.CanCreate && this.CanUpdate);
    }


  getSolAccountCommsIndicator() {
    this.isLoading = true;
    this.api_service.getSolAccountCommsIndicators(this.data).subscribe(
      (response: any) => {
        this.isLoading = false;
  
        if (response.data?.accounts_info) {
          this.accountsType = JSON.parse(response.data.accounts_info);
  
          if (this.accountsType.length > 0) {
            // Set default account
            const defaultAccount = this.accountsType[0].customerName;
            const defaultData = {
              ...this.data,
              account: defaultAccount,
              promoType: this.getPromoTypeFromTab(this.activeTabLabel)
            };
  
            // Trigger getSolAccountCommsData with default account and tab
            this.getSolAccountCommsData(defaultData, this.pagination);
          }
        }

        if (response?.data?.promo_sol_signoff_info) {
          this.promoSolSignoff = JSON.parse(response.data.promo_sol_signoff_info);
          const isSOLSignedOff = this.getIsSOLSignedOff(response.data.promo_sol_signoff_info);
          sessionStorage.setItem('isSOLSignedOff', String(isSOLSignedOff));
          this.solSignoff = this.promoSolSignoff[0]?.sol_signoff;
          this.promoUpload = this.promoSolSignoff[0]?.promo_upload;
        }
      },
      (error) => {
        console.error('API call failed:', error);
        this.isLoading = false;
      }
    );
  }


  getIsSOLSignedOff(infoString: string): boolean {
    try {
      const parsed = JSON.parse(infoString);
      const solSignoff = parsed[0]?.sol_signoff;
  
      if (!solSignoff) return false;
  
      // Check if all values are 1
      return Object.values(solSignoff).every(val => val === 1);
    } catch (error) {
      console.error("Failed to parse promo_sol_signoff_info", error);
      return false;
    }
  }
  
  getSolAccountCommsData(data, pagination) {
    console.log("data pagination", data, pagination);
    this.api_service.getSolAccountCommsData(data, pagination).subscribe(
      (response: any) => {
        console.log(response);
        this.isLoading = false;
        this.totalItems = response.data.total;
  
        const detailsKey = 'set_details';
        const colKeyKey = 'set_column_key';
        const colHeadersKey = 'set_column_headers';
  
        const columnKeys = JSON.parse(response.data[colKeyKey] || '[]');
        const columnHeaders = JSON.parse(response.data[colHeadersKey] || '[]');
        let parsedDetails = [];
  
        try {
          parsedDetails = JSON.parse(response.data[detailsKey] || '[]');
        } catch (err) {
          console.error('Error parsing promo details:', err);
        }
  
        const dataSource = new MatTableDataSource(parsedDetails);
  
        // Assign data, columns and paginator based on active tab
        switch (this.activeTabLabel) {
          case 'Singles':
            dataSource.paginator = this.singlesPaginator;
            this.singlesdisplayedColumns = columnKeys;
            this.singlesColumns = columnHeaders;
            this.singlesdataSource = dataSource;
            break;
          case 'Combos':
            dataSource.paginator = this.combosPaginator;
            this.combosdisplayedColumns = columnKeys;
            this.combosColumns = columnHeaders;
            this.combosdataSource = dataSource;
            break;
          case 'CartRules':
            dataSource.paginator = this.cartRulesPaginator;
            this.cartRulesdisplayedColumns = columnKeys;
            this.cartRulesColumns = columnHeaders;
            this.cartRulesdataSource = dataSource;
            break;
          case 'Others':
            dataSource.paginator = this.othersPaginator;
            this.othersdisplayedColumns = columnKeys;
            this.othersColumns = columnHeaders;
            this.othersdataSource = dataSource;
            break;
          default:
            console.warn('Unhandled tab:', this.activeTabLabel);
            break;
        }
        this.updateShareButtonState();

      },
      (error) => {
        console.error('API call failed:', error);
        this.isLoading = false;
      }
    );
  }

  updateShareButtonState() {
    let hasData = false;
  
    switch (this.selectedTabIndex) {
      case 0: // Singles
        hasData = this.singlesdataSource?.data?.length > 0;
        break;
      case 1: // Combos
        hasData = this.combosdataSource?.data?.length > 0;
        break;
      case 2: // Cart Rules
        hasData = this.cartRulesdataSource?.data?.length > 0;
        break;
      case 3: // Others
        hasData = this.othersdataSource?.data?.length > 0;
        break;
    }
  
    this.sharedService.setShareEnabled(hasData);
  }
  
  
  getPaginationData(event?: PageEvent){
    console.log(event);
    const account = this.accountsType[0].customerName;
    const data = {
      ...this.data,
      account: account,
      promoType: this.getPromoTypeFromTab(this.activeTabLabel)
    };
    this.getSolAccountCommsData(data, {
      pageindex: event.pageIndex + 1,
      pageSize: event.pageSize
    });
  }
 
  get paginator(): MatPaginator {
    switch (this.activeTabLabel) {
      case 'Singles':
        return this.singlesPaginator;
      case 'Combos':
        return this.combosPaginator;
      case 'CartRules':
        return this.cartRulesPaginator;
      case 'Others':
        return this.othersPaginator;
      default:
        return this.singlesPaginator; // fallback
    }
  }

  onTabChange(event: MatTabChangeEvent): void {
    console.log("Checking tab");
    this.selectedTabIndex = event.index;
  
    switch (event.index) {
      case 0:
        this.activeTabLabel = 'Singles';
        sessionStorage.setItem('solAccountCommsSelectedTab', "Singles")
        break;
      case 1:
        this.activeTabLabel = 'Combos';
        sessionStorage.setItem('solAccountCommsSelectedTab', "Combos")
        break;
      case 2:
        this.activeTabLabel = 'CartRules';
        sessionStorage.setItem('solAccountCommsSelectedTab', "CartRules")
        break;
      case 3:
        this.activeTabLabel = 'Others';
        sessionStorage.setItem('solAccountCommsSelectedTab', "Others")
        break;
      default:
        this.activeTabLabel = 'Unknown';
        break;
    }
  
    console.log('Current Active Tab:', this.activeTabLabel);
  
    if (this.accountsType && this.accountsType.length > 0 && this.data && this.paginator) {
      const defaultAccount = this.accountsType[0].customerName;
      sessionStorage.setItem('sol_account_comms_selected_account', defaultAccount)
      const updatedData = {
        ...this.data,
        account: defaultAccount,
        promoType: this.getPromoTypeFromTab(this.activeTabLabel)
      };
  
      const paginator = this.paginator;
      this.pagination = {
        pageindex: paginator.pageIndex + 1,
        pageSize: paginator.pageSize
      };

      this.getSolAccountCommsData(updatedData, this.pagination);
    }
  }

  onAccountChange(event: Event): void {
    const selectedAccount = (event.target as HTMLSelectElement).value;
    sessionStorage.setItem('sol_account_comms_selected_account', selectedAccount)

    const updatedData = {
      ...this.data,
      account: selectedAccount,
      promoType: this.getPromoTypeFromTab(this.activeTabLabel) // assume this method maps tab to S/V/C/O
    };
  
    this.data.account = selectedAccount; // optionally update `this.data`
  
    const paginator = this.paginator;
    this.pagination.pageindex = paginator.pageIndex + 1;
    this.pagination.pageSize = paginator.pageSize;

  
    this.getSolAccountCommsData(updatedData, this.pagination);
  }

  getPromoTypeFromTab(tabLabel: string): string {
    switch (tabLabel) {
      case 'Singles':
        return 'S';
      case 'Combos':
        return 'V';
      case 'CartRules':
        return 'C';
      case 'Others':
        return 'O';
      default:
        return 'S'; // fallback
    }
  }

  getKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }

  openUploadModal() {
    this.sharedService.callMethod();
  }

  downloadTemplate(): void {
    const account = sessionStorage.getItem('sol_account_comms_selected_account')
    const baseParams = {
      year: this.data.year,
      email:localStorage.getItem('email'),
      month:this.data.month,
      quarter:this.data.quarter,
      account: account,
    };
  
    let fileType = '';
    let requestType = '';
    let fileName = '';
  
    switch (this.activeTabLabel) {
      case 'Singles':
        fileType = 'singles';
        requestType = 'singles';
        fileName = 'SOL_Account_Comms_Singles_Template.csv';
        break;
      case 'Combos':
        fileType = 'virtual';
        requestType = 'virtual';
        fileName = 'SOL_Account_Comms_Combos_Template.csv';
        break;
      case 'CartRules':
        fileType = 'cart';
        requestType = 'cart';
        fileName = 'SOL_Account_Comms_CartRules_Template.csv';
        break;
      case 'Others':
        fileType = 'others';
        requestType = 'others';
        fileName = 'SOL_Account_Comms_Others_Template.csv';
        break;
      default:
        console.warn('Unhandled tab for template download.');
        return;
    }
  
    const fullParams = {
      ...baseParams,
      file_type: fileType,
      request_type: requestType
    };
  
    console.log('Downloading template with params:', fullParams);
  
    this.file_download.downloadFileTemplateFromURL(
      this.api_service.api_account_comms_download_template,
      fileName,
      fullParams
    );
  }

  exportToCsv() {
    let dataSource: any;
    let displayedColumns: string[];
    let columnMapping: { [key: string]: string };
    let filename: string;
  
    switch (this.activeTabLabel) {
      case 'Singles':
        dataSource = this.singlesdataSource;
        displayedColumns = this.singlesdisplayedColumns;
        columnMapping = this.singlesColumns;
        filename = 'SOL_ACCOUNTS_COMM_SINGLES.csv';
        break;
      case 'Combos':
        dataSource = this.combosdataSource;
        displayedColumns = this.combosdisplayedColumns;
        columnMapping = this.combosColumns;
        filename = 'SOL_ACCOUNTS_COMM_COMBOS.csv';
        break;
      case 'CartRules':
        dataSource = this.cartRulesdataSource;
        displayedColumns = this.cartRulesdisplayedColumns;
        columnMapping = this.cartRulesColumns;
        filename = 'SOL_ACCOUNTS_COMM_CARTRULES.csv';
        break;
      case 'Others':
        dataSource = this.othersdataSource;
        displayedColumns = this.othersdisplayedColumns;
        columnMapping = this.othersColumns;
        filename = 'SOL_ACCOUNTS_COMM_OTHERS.csv';
        break;
      default:
        console.error('Invalid tab or missing data source');
        return;
    }
  
    if (dataSource) {
      const csvData = this.convertToCSV(dataSource.filteredData, displayedColumns, columnMapping);
      this.downloadCSV(csvData, filename);
    } else {
      console.error("Data source is empty or undefined.");
    }
  }
  
  downloadCSV(csvData: string, filename: string) {
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    a.click();
    window.URL.revokeObjectURL(url);
    this.file_download.openSnackBar_2("Report downloaded successfully", 1);
  }

  convertToCSV(data: any[], displayedColumns: string[], columnMapping: { [key: string]: string }): string {
    const header = displayedColumns.map(col => this.escapeCSV(columnMapping[col])).join(',');
    const rows = data.map(row => displayedColumns.map(col => this.escapeCSV(row[col])).join(','));
    return [header, ...rows].join('\r\n');
  }
  
  escapeCSV(value: any): string {
    if (value == null) {
      return '';
    }
    if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
      value = value.replace(/"/g, '""');
      return `"${value}"`;
    }
    return value.toString();
  }

  truncateText(text: string | null | undefined, maxLength: number): string {
    if (!text) {
      return ''; // Return an empty string for null, undefined, or empty values
    }
    if (text.length > maxLength) {
      return text.slice(0, maxLength) + '...';
    }
    return text;
  }

  getFilteredSinglesValues(column: string): string[] {
    const all = this.singlesAllColumnValues[column] || [];
    const search = this.singlesFilterSearch[column]?.toLowerCase() || '';
    return all.filter(val => val?.toLowerCase().includes(search));
  }

  getFilteredCombosValues(column: string): string[] {
    const all = this.combosAllColumnValues[column] || [];
    const search = this.combosFilterSearch[column]?.toLowerCase() || '';
    return all.filter(val => val?.toLowerCase().includes(search));
  }

  getFilteredCartRulesValues(column: string): string[] {
    const all = this.cartRulesAllColumnValues[column] || [];
    const search = this.cartRulesFilterSearch[column]?.toLowerCase() || '';
    return all.filter(val => val?.toLowerCase().includes(search));
  }

  getFilteredOthersValues(column: string): string[] {
    const all = this.othersAllColumnValues[column] || [];
    const search = this.othersFilterSearch[column]?.toLowerCase() || '';
    return all.filter(val => val?.toLowerCase().includes(search));
  }
  
  toggleSinglesColumnFilter(column: string): void {
    this.activeSinglesFilterColumn = column;
  
    const data = this.singlesdataSource.data || [];
    const values = data.map((row: any) => row[column] ?? '').filter((val, i, arr) => arr.indexOf(val) === i);
    this.singlesAllColumnValues[column] = values;
  
    if (!this.singlesSelectedValues[column]) {
      this.singlesSelectedValues[column] = new Set(values);
      this.singlesSelectAllMap[column] = true;
    }
  }

  toggleCombosColumnFilter(column: string): void {
    this.activeCombosFilterColumn = column;
  
    const data = this.combosdataSource.data || [];
    const values = data.map((row: any) => row[column] ?? '').filter((val, i, arr) => arr.indexOf(val) === i);
    this.combosAllColumnValues[column] = values;
  
    if (!this.combosSelectedValues[column]) {
      this.combosSelectedValues[column] = new Set(values);
      this.combosSelectAllMap[column] = true;
    }
  }

  toggleCartRulesColumnFilter(column: string): void {
    this.activeCartRulesFilterColumn = column;
  
    const data = this.cartRulesdataSource.data || [];
    const values = data.map((row: any) => row[column] ?? '').filter((val, i, arr) => arr.indexOf(val) === i);
    this.cartRulesAllColumnValues[column] = values;
  
    if (!this.cartRulesSelectedValues[column]) {
      this.cartRulesSelectedValues[column] = new Set(values);
      this.cartRulesSelectAllMap[column] = true;
    }
  }

  toggleOthersColumnFilter(column: string): void {
    this.activeOthersFilterColumn = column;
  
    const data = this.othersdataSource.data || [];
    const values = data.map((row: any) => row[column] ?? '').filter((val, i, arr) => arr.indexOf(val) === i);
    this.othersAllColumnValues[column] = values;
  
    if (!this.othersSelectedValues[column]) {
      this.othersSelectedValues[column] = new Set(values);
      this.othersSelectAllMap[column] = true;
    }
  }
  
  toggleSelectAllSingles(column: string, checked: boolean): void {
    this.singlesSelectAllMap[column] = checked;
    if (checked) {
      this.singlesSelectedValues[column] = new Set(this.singlesAllColumnValues[column]);
    } else {
      this.singlesSelectedValues[column] = new Set();
    }
  }

  toggleSelectAllCombos(column: string, checked: boolean): void {
    this.combosSelectAllMap[column] = checked;
    if (checked) {
      this.combosSelectedValues[column] = new Set(this.combosAllColumnValues[column]);
    } else {
      this.combosSelectedValues[column] = new Set();
    }
  }

  toggleSelectAllCartRules(column: string, checked: boolean): void {
    this.cartRulesSelectAllMap[column] = checked;
    if (checked) {
      this.cartRulesSelectedValues[column] = new Set(this.cartRulesAllColumnValues[column]);
    } else {
      this.cartRulesSelectedValues[column] = new Set();
    }
  }

  toggleSelectAllOthers(column: string, checked: boolean): void {
    this.othersSelectAllMap[column] = checked;
    if (checked) {
      this.othersSelectedValues[column] = new Set(this.othersAllColumnValues[column]);
    } else {
      this.othersSelectedValues[column] = new Set();
    }
  }
  
  toggleSinglesCheckbox(column: string, value: string, checked: boolean): void {
    const selected = this.singlesSelectedValues[column] || new Set();
  
    if (checked) {
      selected.add(value);
    } else {
      selected.delete(value);
    }
  
    this.singlesSelectedValues[column] = selected;
    this.singlesSelectAllMap[column] = selected.size === this.singlesAllColumnValues[column]?.length;
  }

  toggleCombosCheckbox(column: string, value: string, checked: boolean): void {
    const selected = this.combosSelectedValues[column] || new Set();
  
    if (checked) {
      selected.add(value);
    } else {
      selected.delete(value);
    }
  
    this.combosSelectedValues[column] = selected;
    this.combosSelectAllMap[column] = selected.size === this.combosAllColumnValues[column]?.length;
  }

  toggleCartRulesCheckbox(column: string, value: string, checked: boolean): void {
    const selected = this.cartRulesSelectedValues[column] || new Set();
  
    if (checked) {
      selected.add(value);
    } else {
      selected.delete(value);
    }
  
    this.cartRulesSelectedValues[column] = selected;
    this.cartRulesSelectAllMap[column] = selected.size === this.cartRulesAllColumnValues[column]?.length;
  }

  toggleOthersCheckbox(column: string, value: string, checked: boolean): void {
    const selected = this.othersSelectedValues[column] || new Set();
  
    if (checked) {
      selected.add(value);
    } else {
      selected.delete(value);
    }
  
    this.othersSelectedValues[column] = selected;
    this.othersSelectAllMap[column] = selected.size === this.othersAllColumnValues[column]?.length;
  }

  applySinglesFilter(): void {
    const activeFilters = this.singlesSelectedValues;
  
    this.singlesdataSource.filterPredicate = (data: any) => {
      for (let column of Object.keys(activeFilters)) {
        const selected = activeFilters[column];
        const value = data[column] ?? '';
  
        if (!selected.has(value)) {
          return false;
        }
      }
      return true;
    };
  
    // Trigger filter refresh
    this.singlesdataSource.filter = Math.random().toString(); // Dummy value to trigger filtering
  }

  applyCombosFilter(): void {
    const activeFilters = this.combosSelectedValues;
  
    this.combosdataSource.filterPredicate = (data: any) => {
      for (let column of Object.keys(activeFilters)) {
        const selected = activeFilters[column];
        const value = data[column] ?? '';
  
        if (!selected.has(value)) {
          return false;
        }
      }
      return true;
    };
  
    // Trigger filter refresh
    this.combosdataSource.filter = Math.random().toString(); // Dummy value to trigger filtering
  }

  applyCartRulesFilter(): void {
    const activeFilters = this.cartRulesSelectedValues;
  
    this.cartRulesdataSource.filterPredicate = (data: any) => {
      for (let column of Object.keys(activeFilters)) {
        const selected = activeFilters[column];
        const value = data[column] ?? '';
  
        if (!selected.has(value)) {
          return false;
        }
      }
      return true;
    };
  
    // Trigger filter refresh
    this.cartRulesdataSource.filter = Math.random().toString(); // Dummy value to trigger filtering
  }

  applyOthersFilter(): void {
    const activeFilters = this.othersSelectedValues;
  
    this.othersdataSource.filterPredicate = (data: any) => {
      for (let column of Object.keys(activeFilters)) {
        const selected = activeFilters[column];
        const value = data[column] ?? '';
  
        if (!selected.has(value)) {
          return false;
        }
      }
      return true;
    };
  
    // Trigger filter refresh
    this.othersdataSource.filter = Math.random().toString(); // Dummy value to trigger filtering
  }
  
  nextTab() {
    const totalTabs = this.accountTabs._tabs.length;
    this.selectedTabIndex = (this.selectedTabIndex + 1) % totalTabs;
    this.accountTabs.selectedIndex = this.selectedTabIndex;
  }
  
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
