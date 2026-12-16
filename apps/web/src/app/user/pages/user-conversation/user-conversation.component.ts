import { Component, ElementRef, OnChanges, Input, inject, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { ConversationService } from '@app/core/services/conversation.service';
import { ErrorService } from '@app/core/services/errors.service';
import { ConversationRowComponent } from '../user-conversations/conversation-row/conversation-row.component';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { formatDate, formatDay, getFullName } from '@utils/functions';

@Component({
    selector: 'app-user-conversation',
    templateUrl: './user-conversation.component.html',
    styleUrl: './user-conversation.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, DatePipe, RouterLink, MatIconModule, AvatarComponent, ConversationRowComponent, InputTextComponent, ButtonComponent, SkeletonComponent, TranslatePipe]
})
export class UserConversationComponent implements OnChanges {
  @Input() id = '';

  /** Las demás conversaciones, para la lista lateral. */
  protected conversations: any[] | null = null;
  protected conversation: any = null;
  /** Del más antiguo al más reciente. */
  protected messages: any[] = [];
  protected subject = '';
  protected message = '';
  protected loading = true;
  protected failed = false;
  protected sending = false;
  protected readonly getFullName = getFullName;

  private readonly log = viewChild<ElementRef<HTMLElement>>('log');
  private translate = inject(TranslateService);
  private conversationService = inject(ConversationService);
  private errorService = inject(ErrorService);
  private authService = inject(AuthService);

  // También al pasar de una conversación a otra, que reutiliza la vista.
  ngOnChanges() {
    this.message = '';
    this.load();
  }

  async load() {
    const { id } = this;
    this.loading = true;
    this.failed = false;
    this.conversation = null;
    this.messages = [];
    try {
      const { messages, conversation } = await this.conversationService.getConversation(id);
      if (id !== this.id) return; // ya se ha abierto otra
      this.conversation = conversation;
      this.messages = messages.reverse(); // la API los da del más reciente al más antiguo
      this.subject = conversation.subject ?? '';
    } catch {
      if (id !== this.id) return;
      this.failed = true;
    }
    this.loading = false;
    this.scrollToEnd();
    this.loadConversations();
  }

  /** Va después de abrir la conversación, para que ya conste como leída. */
  private async loadConversations() {
    if (!this.conversation) {
      this.conversations ??= [];
      return;
    }
    const { participant } = this;
    const type = this.conversation.participants.find((item: any) => item.id?._id === participant)?.type ?? 'User';
    try {
      const { items } = await this.conversationService.getConversations(type, participant, 'opened', {
        page: 0, size: 50, filters: {}, sort: '-lastMessage',
      });
      this.conversations = items;
    } catch {
      this.conversations ??= []; // la lista es un atajo: el chat funciona sin ella
    }
  }

  /** Id con el que participa quien mira; null en la administración. */
  get participant(): string | null {
    return this.conversation?.participant ?? null;
  }

  senderAvatar(message: any): string {
    const avatar = message.sender?.attributes?.avatar;
    return avatar?._id ?? avatar ?? '';
  }

  isOwn(message: any): boolean {
    return message.sender?._id === this.authService.user._id;
  }

  async sendMessage() {
    if (this.sending || !this.message.trim() || !this.subject?.trim()) {
      return;
    }
    this.sending = true;
    try {
      this.messages.push(await this.conversationService.sendMessage(this.id, this.subject, this.message.trim()));
      this.message = '';
      this.conversation.status = 'opened';
      this.scrollToEnd();
      this.loadConversations();
    } catch (error: any) {
      this.errorService.setError(error);
    }
    this.sending = false;
  }

  /** Intro envía y Mayús+Intro salta de línea; con teclado táctil, Intro siempre salta. */
  onEnter(event: Event) {
    const { shiftKey, isComposing } = event as KeyboardEvent;
    if (!shiftKey && !isComposing && matchMedia('(pointer: fine)').matches) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  startsDay(index: number): boolean {
    const previous = this.messages[index - 1];
    return !previous || formatDate(previous.createdAt) !== formatDate(this.messages[index].createdAt);
  }

  /** Los mensajes seguidos de una persona van juntos, con el nombre solo en el primero. */
  startsGroup(index: number): boolean {
    return this.startsDay(index) || this.messages[index - 1].sender?._id !== this.messages[index].sender?._id;
  }

  /** «Hoy», «Ayer» o la fecha. */
  formatDayLabel(date: string): string {
    const lang = this.translate.getCurrentLang() ?? 'es';
    const days = Math.round((new Date(date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
    const label = days >= -1
      ? new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(days, 'day')
      : formatDay(date, lang);
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  get conversationsUrl(): string {
    return `/${this.authService.user.role}/conversations`;
  }

  /** La otra parte; undefined si es la administración. */
  get receiver(): any {
    // `participant` es el id con el que participa el usuario; la administración no tiene.
    const { participants, participant } = this.conversation;
    return participants.find((item: any) => (item.id?._id ?? null) !== (participant ?? null))?.id;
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
    const avatar = receiver?.attributes?.avatar;
    return avatar?._id ?? avatar ?? image?._id ?? image ?? '';
  }

  private scrollToEnd() {
    setTimeout(() => {
      const log = this.log()?.nativeElement;
      log?.scrollTo({ top: log.scrollHeight });
    });
  }
}
