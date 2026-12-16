import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { MANAGER_ROUTES } from '@app/core/routes';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { formatDay, getFullName } from '@utils/functions';

/** Si hay mensajes posteriores a la última lectura de quien mira. */
export const isUnread = ({ lastMessage, lastMessageSeen }: any, { _id, role }: { _id: string; role: string }): boolean => {
  if (!lastMessage) {
    return false;
  }
  // La API apunta la última lectura por usuario, también en los campamentos.
  const seen = lastMessageSeen?.[role === 'admin' ? 'admin' : _id];
  return !seen || new Date(seen) < new Date(lastMessage.createdAt);
};

@Component({
    selector: 'app-conversation-row',
    templateUrl: './conversation-row.component.html',
    styleUrl: './conversation-row.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, SkeletonComponent, AvatarComponent, TranslatePipe]
})
export class ConversationRowComponent {
  @Input() _id = '';
  @Input() participants: any[] = [];
  /** Id con el que participa quien mira; null en la administración. */
  @Input() modelId: string | null = null;
  /** Campamento desde el que se mira, para abrir la conversación dentro de él. */
  @Input() camping = '';
  @Input() subject = '';
  @Input() lastMessage: any = null;
  @Input() lastMessageSeen: Record<string, string> | null = null;
  @Input() loading = false;

  private translate = inject(TranslateService);
  protected authService = inject(AuthService);

  /** La otra parte; undefined si es la administración. */
  private get receiver(): any {
    return this.participants.find(({ id }) => (id?._id ?? null) !== (this.modelId || null))?.id;
  }

  get receiverName(): string {
    const { receiver } = this;
    return receiver
      ? receiver.name || getFullName(receiver.attributes)
      : this.translate.instant('user.roles.admin');
  }

  get receiverAvatar(): string {
    const { receiver } = this;
    const image = receiver?.images?.[0];
    return receiver?.attributes?.avatar?._id ?? image?._id ?? image ?? '';
  }

  get unread(): boolean {
    return isUnread(this, this.authService.user);
  }

  get link(): string {
    return this.camping
      ? '/' + MANAGER_ROUTES.setCampingConversation(this.camping, this._id)
      : `/${this.authService.user.role}/conversations/${this._id}`;
  }

  /** El último mensaje lo ha escrito quien mira. */
  get isOwn(): boolean {
    const sender = this.lastMessage?.sender;
    return (sender?._id ?? sender) === this.authService.user._id;
  }

  /** La hora si es de hoy; si no, el día. */
  get sentAt(): string {
    const date = new Date(this.lastMessage.createdAt);
    const lang = this.translate.getCurrentLang() ?? 'es';
    return date.toDateString() === new Date().toDateString()
      ? date.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
      : formatDay(date, lang);
  }
}
