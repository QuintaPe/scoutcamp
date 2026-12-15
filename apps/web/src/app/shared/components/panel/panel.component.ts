import { Component, Input, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-panel',
    templateUrl: './panel.component.html',
    styleUrls: ['./panel.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule]
})
export class PanelComponent implements OnInit {
  router = inject(Router);

  @Input() title: string = '';
  @Input() breadcrumb: any = null;
  @Input() class: string = '';
  @Input() fullHeight: boolean = false;
  ngOnInit(): void {}

}
