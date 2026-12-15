import { TitleCasePipe } from '@angular/common';
import { Component, ViewEncapsulation, ChangeDetectionStrategy } from '@angular/core';
import { PanelComponent } from '@app/shared/components/panel/panel.component';
import { TranslatePipe } from '@ngx-translate/core';


@Component({
    selector: 'app-terms',
    templateUrl: './terms.component.html',
    styleUrls: ['./terms.component.scss'],
    imports: [PanelComponent, TranslatePipe, TitleCasePipe],
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.None
})
export class TermsComponent {}
