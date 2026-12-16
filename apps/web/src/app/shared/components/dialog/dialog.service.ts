import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { ErrorService } from '@app/core/services/errors.service';
import { DIALOG_KINDS, DialogData, DialogKindName } from './dialog-kinds';
import { DialogComponent } from './dialog.component';

/** Lo que tarda en salir el cargador: casi todo termina antes. */
const LOADER_DELAY = 800;

@Injectable({ providedIn: 'root' })
export class DialogService {
  dialog = inject(MatDialog);
  private errorService = inject(ErrorService);
  private busy = false;

  /** Pregunta o avisa. Solo devuelve true si se pulsa la acción: cerrar de otra forma es no. */
  async open(name: DialogKindName, params: Record<string, string> = {}): Promise<boolean> {
    const data: DialogData = { ...DIALOG_KINDS[name], name, params };
    const dialogRef = this.dialog.open(DialogComponent, {
      data,
      width: '440px',
      maxWidth: 'calc(100vw - 32px)',
      role: 'alertdialog',
      ariaLabelledBy: 'dialog-title',
      ariaDescribedBy: 'dialog-text',
    });
    return (await firstValueFrom(dialogRef.afterClosed())) === true;
  }

  /** La espera bloquea la pantalla hasta que acaba la petición. */
  openLoading(): MatDialogRef<DialogComponent> {
    return this.dialog.open(DialogComponent, { data: null, disableClose: true });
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
