import { ChangeDetectionStrategy, Component, Input, inject, output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ErrorService } from '@app/core/services/errors.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputStepperComponent } from '@shared/components/inputs/input-stepper/input-stepper.component';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';
import { unitForm } from '../../lodging-form';
import { LODGING_TYPES } from './lodging-types';

/** Formulario de un alojamiento, para la ventana de añadir o editar. */
@Component({
    selector: 'app-lodging-editor',
    templateUrl: './lodging-editor.component.html',
    styleUrl: './lodging-editor.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, MatIconModule, MatSlideToggleModule, ButtonComponent, InputStepperComponent, InputTextComponent, TranslatePipe]
})
export class LodgingEditorComponent {
  @Input({ required: true }) lodging!: any;
  readonly accepted = output<void>();
  readonly removed = output<void>();

  protected readonly types = LODGING_TYPES;

  private formBuilder = inject(FormBuilder);
  private translate = inject(TranslateService);
  private errorService = inject(ErrorService);

  get units(): FormGroup[] {
    return this.lodging.controls.units.value;
  }

  /** En una zona de acampada cada grupo lleva sus tiendas. */
  get hasBeds(): boolean {
    return this.lodging.controls.type.value !== 'campsite';
  }

  addUnit() {
    const word = this.translate.instant('campsite.unit');
    const names = this.units.map((unit) => unit.value.name);
    let number = this.units.length + 1;
    while (names.includes(`${word} ${number}`)) {
      number += 1;
    }
    this.setUnits([...this.units, unitForm(this.formBuilder, { name: `${word} ${number}` })]);
  }

  removeUnit(unit: FormGroup) {
    this.setUnits(this.units.filter((item) => item !== unit));
  }

  accept() {
    if (!this.hasBeds) {
      this.lodging.controls.beds.setValue({ single: 0, double: 0, bunk: 0 });
    }
    this.lodging.markAllAsTouched();
    this.units.forEach((unit) => unit.markAllAsTouched());

    const invalid = this.findInvalid(this.lodging) ?? (this.units.some((unit) => unit.invalid) ? ['unit', 'required'] : null);
    if (invalid) {
      const [field, name] = invalid;
      this.errorService.setError({ name, field: this.translate.instant('campsite.' + field) });
      return;
    }
    this.accepted.emit();
  }

  private setUnits(units: FormGroup[]) {
    this.lodging.controls.units.setValue(units);
  }

  /** Primer campo con error y cuál es, también dentro de camas y baños. */
  private findInvalid(group: FormGroup): [string, string] | null {
    for (const [field, control] of Object.entries(group.controls)) {
      if (control.invalid) {
        return control instanceof FormGroup ? this.findInvalid(control) : [field, Object.keys(control.errors ?? {})[0]];
      }
    }
    return null;
  }
}
