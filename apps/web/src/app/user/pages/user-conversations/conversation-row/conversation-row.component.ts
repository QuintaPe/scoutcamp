import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { getFullName } from '@utils/functions';

@Component({
    selector: 'app-conversation-row',
    templateUrl: './conversation-row.component.html',
    styleUrl: './conversation-row.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DatePipe, RouterLink, RouterLinkActive, SkeletonComponent, AvatarComponent, TranslatePipe]
})
export class ConversationRowComponent {
  @Input() _id = '';
  @Input() participants: any[] = [];
  /** Id con el que participa quien mira; null en la administración. */
  @Input() modelId: string | null = null;
  @Input() subject = '';
  @Input() lastMessage: any = null;
  @Input() lastMessageSeen: Record<string, string> | null = null;
  @Input() loading = false;
  /** Sin caja, para la lista que acompaña al chat. */
  @Input() compact = false;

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
    if (!this.lastMessage) {
      return false;
    }
    // La API apunta la última lectura por usuario, también en los campamentos.
    const { _id, role } = this.authService.user;
    const seen = this.lastMessageSeen?.[role === 'admin' ? 'admin' : _id];
    return !seen || new Date(seen) < new Date(this.lastMessage.createdAt);
  }
}
