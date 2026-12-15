import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslatePipe } from '@ngx-translate/core';
import { Button } from '../table.interface';

@Component({
    selector: 'app-table-row-menu',
    templateUrl: './row-menu.component.html',
    styleUrl: './row-menu.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, MatMenuModule, TranslatePipe]
})
export class RowMenuComponent {
  @Input() buttons?: Button[] = [];
  @Input() row: any = null;

  handleClick(button: Button) {
    button.onClick?.(this.row._id, this.row);
  }

  getButtonText(button: Button) {
    return typeof button.text === 'function' ? button.text(this.row) : button.text;
  }

  isButtonHidden(button: Button) {
    return typeof button.hidden === 'function' ? button.hidden(this.row) : button.hidden;
  }
}
