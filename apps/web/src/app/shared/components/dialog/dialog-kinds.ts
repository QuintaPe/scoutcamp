interface DialogKind {
  icon: string;
  tone: 'success' | 'danger';
  /** Aviso con un solo botón: no pregunta nada. */
  notice?: boolean;
}

/** Ventanas de confirmación y aviso. Sus textos están en las traducciones, en `dialogs`. */
export const DIALOG_KINDS = {
  acceptBooking: { icon: 'event_available', tone: 'success' },
  rejectBooking: { icon: 'event_busy', tone: 'danger' },
  cancelBooking: { icon: 'event_busy', tone: 'danger' },
  cancelGroupBooking: { icon: 'event_busy', tone: 'danger' },
  deleteCamping: { icon: 'delete_outline', tone: 'danger' },
  deleteUser: { icon: 'person_remove', tone: 'danger' },
  leave: { icon: 'edit_note', tone: 'danger' },
  booked: { icon: 'check', tone: 'success', notice: true },
  recoverySent: { icon: 'mark_email_read', tone: 'success', notice: true },
  passwordChanged: { icon: 'lock_outline', tone: 'success', notice: true },
} satisfies Record<string, DialogKind>;

export type DialogKindName = keyof typeof DIALOG_KINDS;

export interface DialogData extends DialogKind {
  name: DialogKindName;
  /** Datos que aparecen en el texto: nombres, fechas… */
  params: Record<string, string>;
}
