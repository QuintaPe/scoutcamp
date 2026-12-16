import { Component, inject, Input, OnChanges, OnInit, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { CampingService } from '@app/camping/services/camping.service';
import { ADMIN_ROUTES, CAMPINGS_ROUTES } from '@app/core/routes';
import { campingMedia } from '@app/camping/components/media-cells';
import { ConversationService } from '@app/core/services/conversation.service';
import { DialogService } from '@app/shared/components/dialog/dialog.service';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';
import { ListToolbarComponent } from '@shared/components/list-toolbar/list-toolbar.component';
import { getFullName } from '@utils/functions';

@Component({
    selector: 'app-admin-campings',
    templateUrl: './admin-campings.component.html',
    styleUrl: './admin-campings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ListToolbarComponent, PanelComponent, TableComponent, TranslatePipe]
})

export class AdminCampingsComponent implements OnInit, OnChanges {
  /** Búsqueda, de la dirección. */
  @Input() q?: string;
  protected refresh = 0;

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
        type: 'text',
        name: this.translate.instant('list.manager'),
        text: ({ owner }: any) => ({ title: getFullName(owner?.attributes).trim() || '—', subtitle: owner?.email }),
      },
      {
        type: 'badge',
        name: this.translate.instant('management.toAnswer'),
        badge: ({ summary }: any) => ({ text: summary.pending, tone: summary.pending ? 'warning' : '' }),
      },
      {
        name: this.translate.instant('management.accepted'),
        preRender: (_: unknown, { summary }: any) => summary.accepted,
      },
      {
        name: this.translate.instant('campsite.lodgings'),
        preRender: (_: unknown, { summary }: any) => summary.lodgings,
      },
      {
        field: 'id',
        type: 'menu',
        width: '40',
        buttons: [
          {
            icon: 'visibility',
            text: this.translate.instant('management.viewPage'),
            onClick: (_: string, row: any) => this.openPage(row),
          },
          {
            icon: 'chat_bubble_outline',
            text: this.translate.instant('internalMail.internalMail'),
            onClick: (id: string) => this.openChat(id),
          },
          {
            icon: 'delete_outline',
            text: this.translate.instant('common.delete'),
            onClick: (id: string, row: any) => this.remove(id, row.name),
          },
        ],
      },
    ];
  };

  ngOnInit(): void {
    this.setColumns();
    this.translate.onLangChange.subscribe(() => this.setColumns());
  }

  ngOnChanges(changes: SimpleChanges): void {
    // La primera carga la hace la propia tabla.
    if (Object.values(changes).some((change) => !change.firstChange)) {
      this.refresh += 1;
    }
  }

  getCampings = (page: number, size: number, _search: string, _filters: unknown, sort: string) => {
    return this.campingService.getOwnCampings({ page, size, search: this.q, filters: {}, sort: sort || 'name' });
  }

  openPage({ _id }: { _id: string }) {
    this.router.navigateByUrl(CAMPINGS_ROUTES.setCamping(_id));
  }

  async remove(id: string, name: string) {
    if (await this.dialogService.open('deleteCamping', { name })
      && await this.dialogService.withLoading(() => this.campingService.deleteCamping(id))) {
      this.refresh += 1;
    }
  }

  openChat = async (id: string) => {
    const conversation = await this.dialogService.withLoading(() => this.conversationService.createConversation('Camping', id));
    if (conversation) {
      this.router.navigateByUrl(ADMIN_ROUTES.setConversation(conversation._id));
    }
  }

}
