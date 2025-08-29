import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Inject, inject , signal} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { DateUtilityPipe } from 'src/app/services/date-utility.pipe';

@Component({
  selector: 'app-event-calender-popup',
  // standalone:true,
  templateUrl: './event-calender-popup.component.html',
  styleUrls: ['./event-calender-popup.component.css'],
  // imports: [CommonModule,
  //   // BrowserModule,
  //   DateUtilityPipe,
  //   // BrowserAnimationsModule,
  //   FormsModule,
  //   MatToolbarModule,
  //   MatIconModule,
  //   MatButtonModule,
  //   MatFormFieldModule,
  //   MatSelectModule,
  //   MatInputModule,
  //   MatRadioModule,
  //   MatChipsModule,
  //   MatDatepickerModule,

  //   MatAutocompleteModule,
  //   MatCardModule,
  //   MatFormFieldModule,
  //   MatIconModule,
  //   MatButtonModule,
  
  // MatDialogActions,
  // MatDialogClose,
  // MatDialogContent,
  // MatDialogRef,
  // MatDialogTitle,
  //   ],
})
export class EventCalenderPopupComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: DialogData,private cd: ChangeDetectorRef) {}
  readonly dialogRef = inject(MatDialogRef<EventCalenderPopupComponent>);
 
   animal = this.data.animal;

   Proceed(): void {
    this.dialogRef.close({event:'Proceed'});
  }

  onSubmit(){
    console.log({event:'Proceed'});
  //  this.dialogRef.close({event:'Close'});
  }
  close() {
    this.dialogRef.close({event:'Close'});
  }
}

export interface DialogData {
  animal: string;
  name: string;
}
