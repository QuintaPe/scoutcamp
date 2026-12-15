import { Component, TemplateRef, ChangeDetectionStrategy, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgTemplateOutlet } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-popup',
    templateUrl: 'popup.component.html',
    styleUrls: ['popup.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, NgTemplateOutlet]
})

export class PopupComponent {
  dialogRef = inject<MatDialogRef<PopupComponent>>(MatDialogRef);
  data = inject<{
    headerText: string;
    template: TemplateRef<any>;
}>(MAT_DIALOG_DATA);

  constructor() {
    const dialogRef = this.dialogRef;

    dialogRef.disableClose = true;
  }

  close(res: boolean) {
    this.dialogRef.close(res);
  }
}
