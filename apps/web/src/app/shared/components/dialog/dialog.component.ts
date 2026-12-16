import { ChangeDetectionStrategy, inject } from '@angular/core';
import { Component } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '../button/button.component';

import { LoaderComponent } from '../loader/loader.component';

@Component({
    selector: 'app-dialog',
    templateUrl: 'dialog.component.html',
    styleUrl: 'dialog.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ButtonComponent, TranslatePipe, LoaderComponent]
})

export class DialogComponent {
  dialogRef = inject<MatDialogRef<DialogComponent>>(MatDialogRef);
  data = inject(MAT_DIALOG_DATA);

  constructor() {
    const dialogRef = this.dialogRef;

    // La espera bloquea la pantalla hasta que acaba la petición.
    if (this.data.type === 'loading') {
      dialogRef.disableClose = true;
      return;
    }
    dialogRef.backdropClick().subscribe(() => {
      dialogRef.close(false);
    })
  }

  close(res?: boolean) {
    this.dialogRef.close(res);
  }
}
