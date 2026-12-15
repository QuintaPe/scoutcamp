import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ErrorService } from '@app/core/services/errors.service';
import { DialogComponent } from './dialog.component';

@Injectable({ providedIn: 'root' })
export class DialogService {
  dialog = inject(MatDialog);
  private errorService = inject(ErrorService);

  async open(type: string, text: string): Promise<boolean> {
    const dialogRef = this.dialog.open(DialogComponent, {
      data: { text, type },
    });
    return firstValueFrom(dialogRef.afterClosed()) ;
  }

  openLoading(): MatDialogRef<DialogComponent, any> {
    const dialogRef = this.dialog.open(DialogComponent, {
      data: { text: '', type: 'loading' },
    });

    return dialogRef;
  }

  /** Bloquea la pantalla durante la petición. Si falla, avisa y devuelve undefined. */
  async withLoading<T>(request: () => Promise<T>): Promise<T | undefined> {
    const ref = this.openLoading();
    try {
      return await request();
    } catch (error: any) {
      this.errorService.setError(error);
      return undefined;
    } finally {
      ref.close();
    }
  }
}
