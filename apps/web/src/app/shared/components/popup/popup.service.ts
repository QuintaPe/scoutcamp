import { Injectable, inject, TemplateRef } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { PopupComponent } from './popup.component';

interface PopupOptions {
  width?: string;
  /** Con formulario no se cierra al pulsar fuera ni con Esc: se perdería lo escrito. */
  form?: boolean;
}

@Injectable({ providedIn: 'root' })
export class PopupService {
  private dialog = inject(MatDialog);

  open(headerText: string, template: TemplateRef<any>, { width = '560px', form = false }: PopupOptions = {}): MatDialogRef<PopupComponent> {
    return this.dialog.open(PopupComponent, {
      data: { headerText, template },
      ariaLabel: headerText,
      width,
      maxWidth: 'calc(100vw - 32px)',
      disableClose: form,
    });
  }
}
