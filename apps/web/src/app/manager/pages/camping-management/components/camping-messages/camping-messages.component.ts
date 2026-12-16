import { ChangeDetectionStrategy, Component, Input, OnInit, inject, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { ConversationService } from '@app/core/services/conversation.service';
import { ConversationRowComponent, isUnread } from '@app/user/pages/user-conversations/conversation-row/conversation-row.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';

const READ_STEP = 10;

/** Conversaciones de los grupos con un campamento: primero, las que tienen algo sin leer. */
@Component({
    selector: 'app-camping-messages',
    templateUrl: './camping-messages.component.html',
    styleUrl: '../camping-bookings/camping-bookings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ButtonComponent, ConversationRowComponent, EmptyStateComponent, MatIconModule, TranslatePipe]
})
export class CampingMessagesComponent implements OnInit {
  @Input() id = '';
  readonly unreadChange = output<number>();

  /** null mientras se cargan. */
  protected groups: { title: string; conversations: any[]; shown: number }[] | null = null;
  protected failed = false;

  private conversationService = inject(ConversationService);
  private authService = inject(AuthService);

  ngOnInit(): void {
    this.load();
  }

  async load() {
    this.failed = false;
    try {
      const { items } = await this.conversationService.getConversations('Camping', this.id, 'opened', {
        page: 0, size: 0, filters: {}, sort: '-lastMessage',
      });
      const unread = items.filter((item: any) => isUnread(item, this.authService.user));
      this.groups = [
        { title: 'internalMail.unread', conversations: unread, shown: Infinity },
        { title: 'management.read', conversations: items.filter((item: any) => !unread.includes(item)), shown: READ_STEP },
      ].filter(({ conversations }) => conversations.length);
      this.unreadChange.emit(unread.length);
    } catch {
      this.failed = true;
    }
  }

  showMore(group: { shown: number }) {
    group.shown += READ_STEP;
  }
}
