import { Component, Input, ChangeDetectionStrategy, output } from '@angular/core';

@Component({
    selector: 'app-tabs',
    templateUrl: './tabs.component.html',
    styleUrls: ['./tabs.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class TabsComponent {
  @Input() tabs: string[] = [];
  readonly onTabChange = output<number>();
  activatedTab: number = 0;

  setTab(index:number) {
    this.activatedTab = index;
    this.onTabChange.emit(this.activatedTab);
  }
}
