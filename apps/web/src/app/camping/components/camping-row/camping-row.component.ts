import { Input, Component, inject, ChangeDetectionStrategy, Output, EventEmitter } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { DialogService } from '@shared/components/dialog/dialog.service';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { formatDay } from '@utils/functions';
import environment from 'src/environments/environment';

/** Campamento en la lista de su gestor. */
@Component({
    selector: 'app-camping-row',
    templateUrl: './camping-row.component.html',
    styleUrl: './camping-row.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, ButtonComponent, MatIconModule, TranslatePipe, SkeletonComponent]
})
export class CampingRowComponent {
  @Input() _id = '';
  @Input() name = '';
  @Input() images: string[] | null = [];
  @Input() location: any = null;
  /** Reservas y alojamientos, contados por la API. */
  @Input() summary: any = null;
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

  get nextArrival(): string {
    const date = this.summary?.nextEntry;
    return date ? formatDay(date, this.translate.getCurrentLang() ?? 'es') : '';
  }

  open() {
    this.router.navigate(['/manager/campings', this._id]);
  }

  async remove() {
    if (!(await this.dialogService.open('deleteCamping', { name: this.name }))) {
      return;
    }
    if (await this.dialogService.withLoading(() => this.campingService.deleteCamping(this._id))) {
      this.onChange.emit();
    }
  }
}
