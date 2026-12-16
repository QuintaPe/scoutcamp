import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Emblema y nombre; el nombre toma el color del texto de alrededor. */
@Component({
  selector: 'app-logo',
  template: `<img src="assets/svg/logo.svg" alt="" width="44" height="44" /><span [class.compact]="compact()">ScoutCamp</span>`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: var(--font-title);
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.02em;
      line-height: 1;
    }
    @media (max-width: 576px) {
      .compact {
        display: none;
      }
    }
    @media (max-width: 380px) {
      span {
        display: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoComponent {
  /** En el móvil, solo el emblema: deja sitio a los botones de acceso. */
  readonly compact = input(false);
}
