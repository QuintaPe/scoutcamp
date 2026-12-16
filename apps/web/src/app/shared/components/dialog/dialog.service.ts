import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ErrorService } from '@app/core/services/errors.service';
import { DialogComponent } from './dialog.component';

/** Lo que tarda en salir el cargador: casi todo termina antes. */
const LOADER_DELAY = 800;

@Injectable({ providedIn: 'root' })
export class DialogService {
  dialog = inject(MatDialog);
  private errorService = inject(ErrorService);
  private busy = false;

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

  /**
   * Ejecuta una acción. Solo tapa la pantalla con el cargador si tarda; mientras tanto,
   * ignora otras pulsaciones. Si falla, avisa y devuelve undefined.
   */
  async withLoading<T>(request: () => Promise<T>): Promise<T | undefined> {
    if (this.busy) {
      return undefined;
    }
    this.busy = true;
    let ref: MatDialogRef<DialogComponent> | undefined;
    const timer = setTimeout(() => { ref = this.openLoading(); }, LOADER_DELAY);
    try {
      return await request();
    } catch (error: any) {
      this.errorService.setError(error);
      return undefined;
    } finally {
      clearTimeout(timer);
      ref?.close();
      this.busy = false;
    }
  }
}
