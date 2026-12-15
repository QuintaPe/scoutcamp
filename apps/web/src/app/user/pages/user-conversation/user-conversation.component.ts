import { Component, DestroyRef, ElementRef, OnInit, Input, inject, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { ConversationService } from '@app/core/services/conversation.service';
import { ErrorService } from '@app/core/services/errors.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';
import { InputTextAreaComponent } from '@shared/components/inputs/input-text-area/input-text-area.component';
import { PanelComponent } from '@shared/components/panel/panel.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { getFullName } from '@utils/functions';

@Component({
    selector: 'app-user-conversation',
    templateUrl: './user-conversation.component.html',
    styleUrl: './user-conversation.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, DatePipe, PanelComponent, InputTextComponent, InputTextAreaComponent, ButtonComponent, SkeletonComponent, TranslatePipe]
})
export class UserConversationComponent implements OnInit {
  @Input() id = '';

  protected conversation: any = null;
  /** Del más antiguo al más reciente. */
  protected messages: any[] = [];
  protected subject = '';
  protected message = '';
  protected loading = true;
  protected failed = false;
  protected sending = false;
  protected breadcrumb: any[] = [];
  protected readonly getFullName = getFullName;

  private readonly log = viewChild<ElementRef<HTMLElement>>('log');
  private translate = inject(TranslateService);
  private conversationService = inject(ConversationService);
  private errorService = inject(ErrorService);
  private authService = inject(AuthService);
  private destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.setBreadcrumb();
    this.translate.onLangChange.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.setBreadcrumb());
    this.load();
  }

  async load() {
    this.loading = true;
    this.failed = false;
    try {
      const { messages, conversation } = await this.conversationService.getConversation(this.id);
      this.conversation = conversation;
      this.messages = messages.reverse(); // la API los da del más reciente al más antiguo
      this.subject = conversation.subject ?? '';
    } catch {
      this.failed = true;
    }
    this.loading = false;
    this.setBreadcrumb();
    this.scrollToEnd();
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
    } catch (error: any) {
      this.errorService.setError(error);
    }
    this.sending = false;
  }

  private setBreadcrumb() {
    this.breadcrumb = [
      { name: this.translate.instant('internalMail.internalMail'), route: `${this.authService.user.role}/conversations` },
      { name: this.receiverName },
    ];
  }

  private get receiverName(): string {
    if (!this.conversation) {
      return '';
    }
    // `participant` es el id con el que participa el usuario; la administración no tiene.
    const { participants, participant } = this.conversation;
    const receiver = participants.find((item: any) => (item.id?._id ?? null) !== (participant ?? null))?.id;
    return receiver
      ? receiver.name || getFullName(receiver.attributes)
      : this.translate.instant('user.roles.admin');
  }

  private scrollToEnd() {
    setTimeout(() => {
      const log = this.log()?.nativeElement;
      log?.scrollTo({ top: log.scrollHeight });
    });
  }
}
