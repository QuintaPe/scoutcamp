import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { CampingService } from '@app/camping/services/camping.service';
import { ADMIN_ROUTES } from '@app/core/routes';
import { campingMedia } from '@app/camping/components/booking-columns';
import { ConversationService } from '@app/core/services/conversation.service';
import { DialogService } from '@app/shared/components/dialog/dialog.service';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';
import { contactOf } from '@app/core/camping-facts';

@Component({
    selector: 'app-admin-campings',
    templateUrl: './admin-campings.component.html',
    styleUrl: './admin-campings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, TableComponent, TranslatePipe]
})

export class AdminCampingsComponent {
  private campingService = inject(CampingService);
  private conversationService = inject(ConversationService);
  private dialogService = inject(DialogService);
  private translate = inject(TranslateService);
  private router = inject(Router);

  protected columns: any;

  setColumns = () => {
    this.columns = [
      {
        type: 'media',
        name: this.translate.instant('campsite.campsite'),
        media: campingMedia,
      },
      {
        field: 'contactInformation',
        name: this.translate.instant('common.email'),
        preRender: (contact: any) => contactOf(contact)?.email || '—',
      },
      {
        field: 'id',
        type: 'menu',
        width: '40',
        buttons: [
          {
            icon: 'chat_bubble_outline',
            text: this.translate.instant('internalMail.internalMail'),
            onClick: (id: string) => this.openChat(id),
          },
        ],
      },
    ];
  };

  ngOnInit(): void {
    this.setColumns();
    this.translate.onLangChange.subscribe(() => this.setColumns());
  }

  getCampings = async (page:any, size:any, search:any, filters:any, sort:any) => {
    return await this.campingService.getOwnCampings({ page, size, search, filters, sort })
  }

  openChat = async (id: string) => {
    const conversation = await this.dialogService.withLoading(() => this.conversationService.createConversation('Camping', id));
    if (conversation) {
      this.router.navigateByUrl(ADMIN_ROUTES.setConversation(conversation._id));
    }
  }

}
