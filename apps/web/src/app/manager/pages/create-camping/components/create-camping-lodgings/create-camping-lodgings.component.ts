import {
  Component,
  Input,
  inject,
  TemplateRef,
  ChangeDetectionStrategy,
  viewChild
} from '@angular/core';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { MatDialogRef } from '@angular/material/dialog';
import { PopupService } from '@shared/components/popup/popup.service';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
} from '@angular/forms';
import { ErrorService } from '@app/core/services/errors.service';
import { InputTextComponent } from '@app/shared/components/inputs/input-text/input-text.component';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { MatIcon } from '@angular/material/icon';
import { InputSelectComponent } from '../../../../../shared/components/inputs/input-select/input-select.component';
import { InputTextComponent as InputTextComponent_1 } from '../../../../../shared/components/inputs/input-text/input-text.component';
import { TableComponent } from '../../../../../shared/components/table/table.component';
import { lodgingForm, unitForm } from '../../lodging-form';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';

@Component({
    selector: 'app-create-camping-lodgings',
    templateUrl: './create-camping-lodgings.component.html',
    styleUrl: '../../create-camping.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [EmptyStateComponent, ButtonComponent, MatIcon, InputSelectComponent, InputTextComponent_1, TableComponent, TranslatePipe]
})
export class CreateCampingLodgingsComponent {
  @Input() camping: string = '';
  @Input() formArray!: FormArray;
  actualLodging!: any;
  page = 0;
  private saved = false;
  protected readonly lodgingTypes: Record<string, string> = {
    bungalow: 'campsite.bungalow',
    campsite: 'campsite.campingArea',
    other: 'common.other',
  };
  tableRefreshFlag = 0;

  readonly popupTemplate = viewChild<TemplateRef<any>>('popupTemplate');

  protected translate = inject(TranslateService);
  private popupService = inject(PopupService);
  private popupRef?: MatDialogRef<unknown>;
  private formBuilder = inject(FormBuilder);
  protected errorService = inject(ErrorService);

  columns = [
    {
      name: this.translate.instant('common.name'),
      type: 'component',
      component: InputTextComponent,
      componentOutputs: () => ({}),
      componentInputs: (row: any) => ({
        control: row?.controls?.name,
      }),
    },
    {
      type: 'menu',
      width: 40,
      buttons: [
        {
          icon: 'delete',
          text: this.translate.instant('common.delete'),
          onClick: (_id: string, unit: FormGroup) => this.handleRemoveUnit(unit),
        },
      ],
    },
  ];

  openLodgingModal(id: string | null = null) {
    this.page = 0;
    const lodging = id
      ? this.formArray.controls.find((lod) => lod.get('_id').value === id)
      : null;
    this.actualLodging = lodging || lodgingForm(this.formBuilder, this.camping, { units: [this.newUnit(1)] });

    const { units, ...values } = this.actualLodging.getRawValue();
    const unitValues = units.map((unit: FormGroup) => unit.getRawValue());
    const edited = this.actualLodging;
    this.saved = false;
    this.popupRef = this.popupService.open(
      this.translate.instant(id ? 'campsite.editLodging' : 'campsite.addLodging'),
      this.popupTemplate(),
      { width: '860px', form: true },
    );
    this.popupRef.afterClosed().subscribe(() => {
      // Al cerrar sin guardar se deshace lo que se haya tocado.
      if (lodging && !this.saved) {
        edited.setValue({ ...values, units: unitValues.map((unit: any) => unitForm(this.formBuilder, unit)) });
      }
    });
  }

  private newUnit(number: number) {
    return { name: `${this.translate.instant('campsite.unit')} ${number}` };
  }

  checkPageErrors() {
    this.actualLodging.markAllAsTouched();
    let controls = this.actualLodging.controls;
    const fields = Object.keys(controls);
    const pageFields =
      this.page === 0 ? fields.filter((f) => f !== 'units') : ['units'];

    let invalidControlName = pageFields.find(
      (control) => controls[control].invalid
    );

    if (invalidControlName) {
      if (['beds', 'bathroom'].includes(invalidControlName)) {
        controls = this.actualLodging.get(invalidControlName).controls;
        invalidControlName = Object.keys(controls).find(
          (control: any) => controls[control].invalid
        );
      }
      this.errorService.setError({
        name: Object.keys(controls[invalidControlName].errors)[0],
        field: this.translate.instant('campsite.' + invalidControlName),
      });
    }

    return !invalidControlName;
  }

  nextPage() {
    if (this.checkPageErrors()) {
      this.page = 1;
    }
  }

  addCampingLodging() {
    if (this.checkPageErrors()) {
      this.saved = true;
      const lodgingIndex = this.formArray.controls.findIndex(
        (control) => control.value._id === this.actualLodging.get('_id').value
      );
      if (lodgingIndex > -1) {
        this.formArray.at(lodgingIndex).setValue(this.actualLodging.value);
      } else {
        this.actualLodging.get('_id').setValue(`new.${Math.random()}`);
        this.formArray.push(this.actualLodging);
      }
      this.popupRef?.close();
    }
  }

  deleteCampingLodging() {
    this.saved = true;
    const lodging = this.formArray.controls.findIndex(
      (control) => control.value._id === this.actualLodging.get('_id').value
    );
    this.formArray.removeAt(lodging);
    this.popupRef?.close();
  }

  handleAddUnit(number: number) {
    const unitsFormControl = this.actualLodging.get('units') as FormControl;
    const unitsArray = unitsFormControl.value;
    for (let i = 0; i < number; i++) {
      unitsArray.push(unitForm(this.formBuilder, this.newUnit(unitsArray.length + 1)));
    }
    unitsFormControl.setValue(unitsArray);
    this.tableRefreshFlag += 1;
  }

  handleRemoveUnit(unit: FormGroup) {
    const unitsFormControl = this.actualLodging.get('units') as FormControl;
    unitsFormControl.setValue(unitsFormControl.value.filter((item: FormGroup) => item !== unit));
    this.tableRefreshFlag += 1;
  }

  handleGetUnits = () => ({
    items: this.actualLodging.get('units').getRawValue(),
    total: this.actualLodging.get('units').value.length,
  });
}
