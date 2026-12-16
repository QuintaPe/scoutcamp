import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { FormSectionComponent } from '@shared/components/form-section/form-section.component';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';

/** Último paso del campamento: lo que conviene saber antes de ir. */
@Component({
    selector: 'app-camping-details',
    templateUrl: './camping-details.component.html',
    styleUrl: './camping-details.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, FormSectionComponent, InputTextComponent, MatIconModule, TranslatePipe]
})
export class CampingDetailsComponent {
  @Input({ required: true }) form!: FormGroup;

  /** Las sugerencias de cada campo están en las traducciones, en `details`. */
  protected readonly fields = [
    { name: 'amenities', icon: 'countertops', tips: ['kitchen', 'showers', 'dining', 'power', 'parking', 'campfire'] },
    { name: 'rules', icon: 'fact_check', tips: ['silence', 'fire', 'pets', 'waste'] },
    { name: 'nearestLocations', icon: 'signpost', tips: [] as string[] },
  ];

  isUsed(field: string, tip: string): boolean {
    return (this.form.controls[field].value ?? '').toLowerCase().includes(tip.toLowerCase());
  }

  /** Añade la sugerencia en una línea nueva. */
  addTip(field: string, tip: string) {
    const control = this.form.controls[field];
    const text = (control.value ?? '').trimEnd();
    control.setValue(text ? `${text}\n${tip}` : tip);
    control.markAsDirty();
  }
}
