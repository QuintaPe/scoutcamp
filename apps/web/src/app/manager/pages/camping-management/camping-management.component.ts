import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MANAGER_ROUTES } from '@app/core/routes';
import { CampingService } from '@app/camping/services/camping.service';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CampingBookingsComponent } from './components/camping-bookings/camping-bookings.component';
import { CampingConversationsComponent } from '../camping-conversations/camping-conversations.component.';

@Component({
    selector: 'app-camping-management',
    templateUrl: './camping-management.component.html',
    styles: '.actions { display: flex; flex-wrap: wrap; gap: 10px; }',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, TabsComponent, CampingBookingsComponent, ButtonComponent, TranslatePipe, CampingConversationsComponent]
})
export class CampingManagementComponent implements OnInit {
  @Input() id: string = '';
  private translate = inject(TranslateService);

  private campingService = inject(CampingService);
  private router = inject(Router);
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
      { name: this.name },
    ];
  }

  setActiveTab(index:number){
    this.actualTab = index;
    this.setTabs();
  }

  go(url: string) {
    this.router.navigateByUrl(url);
  }

  ngOnInit(): void {
    this.setTabs();
    this.translate.onLangChange.subscribe(() => this.setTabs());
    this.campingService.getCamping(this.id).then(({ name }) => {
      this.name = name;
      this.setTabs();
    }, () => {
      this.name = this.translate.instant('campsite.campsite');
      this.setTabs();
    });
  }
}
