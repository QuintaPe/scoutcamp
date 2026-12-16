import { Component, inject, Input, OnChanges, SimpleChanges, TemplateRef, OnInit, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { User } from '@app/core/models/user';
import { ADMIN_ROUTES } from '@app/core/routes';
import { userMedia } from '@app/camping/components/media-cells';
import { ConversationService } from '@app/core/services/conversation.service';
import { DialogService } from '@app/shared/components/dialog/dialog.service';
import { PopupService } from '@app/shared/components/popup/popup.service';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { UserService } from '@app/user/services/user.service';
import { AuthService } from '@app/auth/services/auth.service';
import { ListToolbarComponent } from '@shared/components/list-toolbar/list-toolbar.component';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { formatDate, getFullName } from '@utils/functions';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';
import { ProfileComponent } from '../../../shared/components/Profile/profile.component';

@Component({
    selector: 'app-admin-users',
    templateUrl: './admin-users.component.html',
    styleUrl: './admin-users.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ListToolbarComponent, PanelComponent, TableComponent, ProfileComponent, TranslatePipe]
})

export class AdminUsersComponent implements OnInit, OnChanges {
  /** Búsqueda y filtro, de la dirección. */
  @Input() q?: string;
  @Input() filter?: string;
  refresh = 0;
  editUser!: User;
  columns: any;

  protected readonly options = [
    { value: '', name: 'list.all' },
    { value: 'user', name: 'list.users' },
    { value: 'manager', name: 'list.managers' },
    { value: 'admin', name: 'list.admins' },
  ];

  private authService = inject(AuthService);
  private userService = inject(UserService);
  private conversationService = inject(ConversationService);
  private translate = inject(TranslateService);
  private dialogService = inject(DialogService);
  private popupService = inject(PopupService);
  public dialogRef: MatDialogRef<PopupComponent>;
  private router = inject(Router);

  readonly editUserTemplate = viewChild<TemplateRef<any>>('editUserTemplate');

  setColumns = () => {
    this.columns = [
      {
        type: 'media',
        name: this.translate.instant('common.name'),
        media: (user: User) => userMedia(user, user.email),
      },
      {
        field: 'role',
        type: 'badge',
        name: this.translate.instant('user.role'),
        sortable: true,
        badge: ({ role }: User) => ({
          text: this.translate.instant(`user.roles.${role}`),
          tone: ({ manager: 'success', admin: 'info' } as Record<string, string>)[role] ?? '',
        }),
      },
      {
        name: this.translate.instant('user.phone'),
        preRender: (_: unknown, { attributes }: User) => attributes?.phone || '—',
      },
      {
        field: 'createdAt',
        name: this.translate.instant('list.since'),
        sortable: true,
        preRender: (date: string) => (date ? formatDate(date) : '—'),
      },
      {
        field: 'id',
        type: 'menu',
        width: '40',
        buttons: [
          {
            icon: 'edit',
            text: this.translate.instant('common.edit'),
            onClick: (_id: string, row: any) => this.openEditPopup(row),
          },
          {
            icon: 'delete_outline',
            text: this.translate.instant('common.delete'),
            onClick: (id: string, row: User) => this.handleDeleteUser(id, row),
            hidden: (row: User) => row._id === this.authService.user?._id,
          },
          {
            icon: 'chat_bubble_outline',
            text: this.translate.instant('internalMail.internalMail'),
            onClick: (id: string) => this.openChat(id),
            hidden: (row: any) => row.role === 'admin'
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

  handleDeleteUser = async (id: string, user: User) => {
    const confirmed = await this.dialogService.open('deleteUser', { name: getFullName(user.attributes).trim() || user.email });
    if (confirmed && await this.dialogService.withLoading(() => this.userService.deleteUser(id))) {
      this.refresh += 1;
    }
  };

  getUsers = (page: number, size: number, _search: string, _filters: unknown, sort: string) => {
    return this.userService.getUsers({
      page, size, search: this.q, filters: this.filter ? { role: this.filter } : {}, sort: sort || '-createdAt',
    });
  };

  openEditPopup(user: User) {
    this.editUser = user;
    this.dialogRef = this.popupService.open(
      this.translate.instant('user.modifyProfile'),
      this.editUserTemplate(),
      { width: '860px', form: true },
    );
  }

  onUserEdited() {
    this.dialogRef.close();
    this.refresh += 1;
  }

  openChat = async (id: string) => {
    const conversation = await this.dialogService.withLoading(() => this.conversationService.createConversation('User', id));
    if (conversation) {
      this.router.navigateByUrl(ADMIN_ROUTES.setConversation(conversation._id));
    }
  }
}
