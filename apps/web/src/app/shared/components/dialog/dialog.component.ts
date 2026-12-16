import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '../button/button.component';
import { LoaderComponent } from '../loader/loader.component';
import { DialogData } from './dialog-kinds';

/** Confirmación o aviso; sin datos, el cargador general. */
@Component({
    selector: 'app-dialog',
    templateUrl: 'dialog.component.html',
    styleUrl: 'dialog.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ButtonComponent, MatIconModule, TranslatePipe, LoaderComponent]
})
export class DialogComponent {
  protected readonly dialogRef = inject<MatDialogRef<DialogComponent>>(MatDialogRef);
  protected readonly data = inject<DialogData | null>(MAT_DIALOG_DATA);
}
