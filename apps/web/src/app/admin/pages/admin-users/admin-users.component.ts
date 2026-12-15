import { Component, inject, TemplateRef, OnInit, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { User } from '@app/core/models/user';
import { ADMIN_ROUTES } from '@app/core/routes';
import { ConversationService } from '@app/core/services/conversation.service';
import { DialogService } from '@app/shared/components/dialog/dialog.service';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { UserService } from '@app/user/services/user.service';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';
import { ProfileComponent } from '../../../shared/components/Profile/profile.component';

@Component({
    selector: 'app-admin-users',
    templateUrl: './admin-users.component.html',
    styleUrl: './admin-users.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, TableComponent, ProfileComponent, TranslatePipe]
})

export class AdminUsersComponent implements OnInit {
  tableFlagRefresh = 0;
  editUser!: User;
  columns: any;

  private userService = inject(UserService);
  private conversationService = inject(ConversationService);
  private translate = inject(TranslateService);
  private dialogService = inject(DialogService);
  protected dialog = inject(MatDialog);
  public dialogRef: MatDialogRef<PopupComponent>;
  private router = inject(Router);

  readonly editUserTemplate = viewChild<TemplateRef<any>>('editUserTemplate');

  setColumns = () => {
    this.columns = [
      {
        field: 'attributes',
        type: 'avatar',
        width: '44',
        fieldName: (row: any) => row.attributes.firstname,
        preRender: (v: any) => v.avatar?._id,
      },
      {
        field: 'attributes',
        name: this.translate.instant('common.name'),
        type: 'lines',
        preRender: (v: any, row: any) => [`${v.firstname} ${v.lastname}`, row.email],
      },
      {
        field: 'role',
        name: this.translate.instant('user.role'),
        width: '100',
        preRender: (v: string) => this.translate.instant(`user.roles.${v}`),
      },
      {
        field: 'id',
        type: 'menu',
        width: '40',
        buttons: [
          {
            icon: 'edit',
            text: this.translate.instant('common.edit'),
            onClick: (id: string, row: any) => this.openEditPopup(row),
          },
          {
            icon: 'delete_outline',
            text: this.translate.instant('common.delete'),
            onClick: (id: string) => this.handleDeleteUser(id),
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

  handleDeleteUser = async (id: string) => {
    const confirmed = await this.dialogService.open(
      'confirmDanger', this.translate.instant('user.deleteQuestion')
    );
    if (confirmed && await this.dialogService.withLoading(() => this.userService.deleteUser(id))) {
      this.tableFlagRefresh += 1;
    }
  };

  getUsers = (page: any, size: any, search: any, filters: any, sort: any) => {
    return this.userService.getUsers({ page, size, search, filters, sort });
  };

  openEditPopup(user: User) {
    this.editUser = user;
    this.dialogRef = this.dialog.open(PopupComponent, {
      data: {
        headerText: this.translate.instant('user.modifyProfile'),
        template: this.editUserTemplate(),
      },
      width: '80vw',
    });
  }

  onUserEdited() {
    this.dialogRef.close();
    this.tableFlagRefresh += 1;
  }

  openChat = async (id: string) => {
    const conversation = await this.dialogService.withLoading(() => this.conversationService.createConversation('User', id));
    if (conversation) {
      this.router.navigateByUrl(ADMIN_ROUTES.setConversation(conversation._id));
    }
  }
}
