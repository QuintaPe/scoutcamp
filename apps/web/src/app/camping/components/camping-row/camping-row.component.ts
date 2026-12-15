import { Input, Component, inject, ChangeDetectionStrategy, Output, EventEmitter } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { MANAGER_ROUTES } from '@app/core/routes';
import { DialogService } from '@shared/components/dialog/dialog.service';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import environment from 'src/environments/environment';

/** Campamento en la lista de su gestor. */
@Component({
    selector: 'app-camping-row',
    templateUrl: './camping-row.component.html',
    styleUrl: './camping-row.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, MatIconModule, TranslatePipe, SkeletonComponent]
})
export class CampingRowComponent {
  @Input() _id = '';
  @Input() name = '';
  @Input() description = '';
  @Input() images: string[] | null = [];
  @Input() location: any = null;
  @Input() loading = false;
  // EventEmitter y no output(): esta fila la crea ng-dynamic-component (tabla),
  // que solo reconoce las salidas clásicas.
  @Output() onChange = new EventEmitter<void>();

  protected imageFailed = false;
  private campingService = inject(CampingService);
  private dialogService = inject(DialogService);
  private translate = inject(TranslateService);
  private router = inject(Router);

  get image(): string {
    return this.images?.length ? environment.api.FILES_BASE_URL + this.images[0] : '';
  }

  edit() {
    this.router.navigateByUrl(MANAGER_ROUTES.setEditCamping(this._id));
  }

  async remove() {
    const question = this.translate.instant('campsite.deleteQuestion');
    if (!(await this.dialogService.open('confirmDanger', question))) {
      return;
    }
    if (await this.dialogService.withLoading(() => this.campingService.deleteCamping(this._id))) {
      this.onChange.emit();
    }
  }
}
