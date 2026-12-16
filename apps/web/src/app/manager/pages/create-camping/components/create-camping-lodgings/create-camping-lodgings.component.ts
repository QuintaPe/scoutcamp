import { ChangeDetectionStrategy, Component, Input, TemplateRef, inject, viewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ButtonComponent } from '@shared/components/button/button.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { PopupService } from '@shared/components/popup/popup.service';
import { lodgingForm, unitForm } from '../../lodging-form';
import { LodgingEditorComponent } from '../lodging-editor/lodging-editor.component';
import { LODGING_TYPES } from '../lodging-editor/lodging-types';

/** Alojamientos del campamento: fichas que se abren para editarlas. */
@Component({
    selector: 'app-create-camping-lodgings',
    templateUrl: './create-camping-lodgings.component.html',
    styleUrl: './create-camping-lodgings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ButtonComponent, EmptyStateComponent, LodgingEditorComponent, MatIconModule, TranslatePipe]
})
export class CreateCampingLodgingsComponent {
  @Input() camping: string = '';
  @Input() formArray!: FormArray;
  protected actualLodging!: any;
  private saved = false;

  readonly popupTemplate = viewChild<TemplateRef<any>>('popupTemplate');

  private translate = inject(TranslateService);
  private popupService = inject(PopupService);
  private popupRef?: MatDialogRef<unknown>;
  private formBuilder = inject(FormBuilder);

  typeOf(lodging: any) {
    return LODGING_TYPES.find(({ id }) => id === lodging.type);
  }

  beds({ type, beds }: any): number {
    return type === 'campsite' ? 0 : Number(beds.single) + Number(beds.double) + Number(beds.bunk);
  }

  openLodgingModal(id: string | null = null) {
    const lodging = id
      ? this.formArray.controls.find((lod) => lod.get('_id').value === id)
      : null;
    this.actualLodging = lodging || lodgingForm(this.formBuilder, this.camping, { units: [{ name: `${this.translate.instant('campsite.unit')} 1` }] });

    const { units, ...values } = this.actualLodging.getRawValue();
    const unitValues = units.map((unit: FormGroup) => unit.getRawValue());
    const edited = this.actualLodging;
    this.saved = false;
    this.popupRef = this.popupService.open(
      this.translate.instant(id ? 'campsite.editLodging' : 'campsite.addLodging'),
      this.popupTemplate(),
      { width: '760px', form: true },
    );
    this.popupRef.afterClosed().subscribe(() => {
      // Al cerrar sin guardar se deshace lo que se haya tocado.
      if (lodging && !this.saved) {
        edited.setValue({ ...values, units: unitValues.map((unit: any) => unitForm(this.formBuilder, unit)) });
      }
    });
  }

  addCampingLodging() {
    this.saved = true;
    const index = this.formArray.controls.indexOf(this.actualLodging);
    if (index > -1) {
      // Es el mismo formulario: basta con avisar de que ha cambiado.
      this.formArray.at(index).updateValueAndValidity();
    } else {
      this.actualLodging.get('_id').setValue(`new.${Math.random()}`);
      this.formArray.push(this.actualLodging);
    }
    this.popupRef?.close();
  }

  deleteCampingLodging() {
    this.saved = true;
    this.formArray.removeAt(this.formArray.controls.indexOf(this.actualLodging));
    this.popupRef?.close();
  }
}
