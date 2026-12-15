import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MANAGER_ROUTES } from '@app/core/routes';
import { CampingService } from '@app/camping/services/camping.service';
import { TranslateService } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { CampingManagementTableComponent } from './components/camping-management-table/camping-management-table.component';
import { CampingConversationsComponent } from '../camping-conversations/camping-conversations.component.';

@Component({
    selector: 'app-camping-management',
    templateUrl: './camping-management.component.html',
    styleUrl: './camping-management.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, TabsComponent, CampingManagementTableComponent, CampingConversationsComponent]
})
export class CampingManagementComponent implements OnInit {
  @Input() id: string = '';
  private translate = inject(TranslateService);

  private campingService = inject(CampingService);
  private name = '';

  protected tabs: string[];
  protected breadcrumb: any[];
  protected actualTab: number = 0;

  private setTabs() {
    this.tabs = [
      this.translate.instant('campsite.bookings'),
      this.translate.instant('internalMail.internalMail'),
    ];

    this.breadcrumb = [
      { name: this.translate.instant('campsite.campsites'), route: MANAGER_ROUTES.CAMPINGS.url },
      { name: this.name || this.tabs[this.actualTab] },
    ];
  }

  setActiveTab(index:number){
    this.actualTab = index;
    this.setTabs();
  }

  ngOnInit(): void {
    this.setTabs();
    this.translate.onLangChange.subscribe(() => this.setTabs());
    // Si falla, el título se queda con el nombre de la pestaña.
    this.campingService.getCamping(this.id).then(({ name }) => {
      this.name = name;
      this.setTabs();
    }, () => {});
  }
}
