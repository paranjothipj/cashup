import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-qty-popup',
  templateUrl: './qty-popup.component.html',
  styleUrls: ['./qty-popup.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    BrowserAnimationsModule,
    MatTableModule,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    MatExpansionModule,
  ],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})

export class QtyPopupComponent implements OnInit {
  
  columnsToDisplay = ['account','plannedTTS', 'workingTTS', 'remark'];
  expandedColumns: string[] = [];
  columnsToDisplayMinimize = ['account','remark'];
  expandedElement: any | null;
  tableVisible = true;
  res1: any = {
    "message": "Success",
    "messageCode": "200",
    "data": [
      {
        "id": 1,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 22,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 23, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 23, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 23, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 2,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 21,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 3,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 21,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 4,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 21,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 6,
        "account": "Big Basket",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 18,
        "remark": "Within Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 1,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 22,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 23, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 23, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 23, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 2,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 21,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 3,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 21,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 4,
        "account": "Flipkart",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 21,
        "remark": "Over Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      },
      {
        "id": 6,
        "account": "Big Basket",
        "smallC": "PBBU",
        "plannedTTS": 20,
        "workingTTS": 18,
        "remark": "Within Budget",
        "subRows": [
          { "id": 1, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 2, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
          { "id": 3, "account": 'Flipkart', "smallC": 'PBBU', "plannedTTS": 20, "workingTTS": 21, "remark": 'Over Budget' },
        ]
      }
    ]
  };
  dataSource = this.res1.data;
  isMaximized: boolean;
  isExpanded: boolean = false;
  constructor(
    public dialogRef: MatDialogRef<QtyPopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef
  ) {
    this.isMaximized = this.data.type === 'maximize';
  }  ngOnInit(): void {}

  refresh(): void {
    // call the api and set he data source here 

  }

  minimize(): void {
    this.tableVisible = false;
    this.toggleSize()
  
  }
  toggleSize() {
    const newWidth = this.tableVisible === true ? '600px' : '400px';
    const newHeight = this.tableVisible === true   ? '300px' : '300px';
    this.dialogRef.updateSize(newWidth, newHeight);
    this.cdr.detectChanges();
  }

  expand(): void {
    this.tableVisible = true;
    this.toggleSize()
  }
  toggleRow(element: any) {
    this.expandedElement = this.expandedElement === element ? null : element;
    this.updateColumns();
  }
  updateColumns() {
    if (this.expandedElement) {
      this.expandedColumns = [
        ...this.columnsToDisplay.slice(0, 2),
        'smallC',
        ...this.columnsToDisplay.slice(2)
      ];
    } else {
      this.expandedColumns = [...this.columnsToDisplay];
    }
  }
}
