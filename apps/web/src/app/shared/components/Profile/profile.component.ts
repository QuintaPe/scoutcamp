import { ErrorService } from '@app/core/services/errors.service';
import { Component, inject, Input, ChangeDetectionStrategy, output } from '@angular/core';
import { InputSelectComponent } from '../inputs/input-select/input-select.component';
import { ButtonComponent } from '../button/button.component';
import { InputTextComponent } from '../inputs/input-text/input-text.component';
import { InputAvatarComponent } from '../inputs/input-avatar/input-avatar.component';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { User } from '@app/core/models/user';
import { UserService } from '@app/user/services/user.service';
import { getFullName } from '@utils/functions';
import { AuthService } from '@app/auth/services/auth.service';

@Component({
    selector: 'app-profile',
    templateUrl: 'profile.component.html',
    styleUrl: 'profile.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        InputAvatarComponent,
        InputTextComponent,
        InputSelectComponent,
        ButtonComponent,
        TranslatePipe,
    ]
})

export class ProfileComponent {
  protected readonly getFullName = getFullName;

  @Input() user !: User;
  readonly userEdited = output();

  loading: boolean = false;
  langs: any = [];

  protected translate = inject(TranslateService);
  protected userService = inject(UserService);
  protected authService = inject(AuthService);
  private errorService = inject(ErrorService);

  /** Un administrador también edita aquí a otras personas. */
  get isOwn(): boolean {
    return this.authService.user._id === this.user._id;
  }

  async ngOnInit(): Promise<void> {
    this.getLangs();
    this.translate.onLangChange.subscribe(() => this.getLangs());
  }

  getLangs = () => {
    this.langs =  this.translate.getLangs().map(lang => {
      return { id: lang, name: this.translate.instant(`langs.${lang}`) };
    })
  }

  updateProfile = () => {
    if (this.user._id){
      this.loading = true;
      this.userService.putUser(this.user)
        .then((response) => {
          if (this.isOwn) {
            this.authService.user = response.user;
            this.translate.use(this.user.lang);
          }
          this.loading = false;
          this.userEdited.emit();
        })
        .catch((err) => {
          this.loading = false;
          this.errorService.setError(err);
        });
      }
    }
}
