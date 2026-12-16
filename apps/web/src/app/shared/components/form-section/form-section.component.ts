import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/** Bloque de un formulario largo: de qué va a la izquierda y sus campos a la derecha. */
@Component({
  selector: 'app-form-section',
  template: `
    <div class="about">
      <span class="icon"><mat-icon aria-hidden="true">{{ icon() }}</mat-icon></span>
      <div>
        @if (for(); as id) {
          <label class="title" [for]="id">{{ title() }}</label>
        } @else {
          <h2 class="title">{{ title() }}</h2>
        }
        <p>{{ hint() }}</p>
      </div>
    </div>
    <div class="fields"><ng-content /></div>
  `,
  styleUrl: './form-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
})
export class FormSectionComponent {
  readonly icon = input.required<string>();
  readonly title = input.required<string>();
  readonly hint = input('');
  /** Campo al que da nombre el título, si solo hay uno. */
  readonly for = input('');
}
