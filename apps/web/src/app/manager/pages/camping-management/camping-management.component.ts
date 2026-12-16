import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MANAGER_ROUTES } from '@app/core/routes';
import { CampingService } from '@app/camping/services/camping.service';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { Tab, TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CampingBookingsComponent } from './components/camping-bookings/camping-bookings.component';
import { CampingMessagesComponent } from './components/camping-messages/camping-messages.component';

@Component({
    selector: 'app-camping-management',
    templateUrl: './camping-management.component.html',
    styles: '.actions { display: flex; flex-wrap: wrap; gap: 10px; }',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, TabsComponent, CampingBookingsComponent, ButtonComponent, TranslatePipe, CampingMessagesComponent]
})
export class CampingManagementComponent implements OnInit {
  @Input() id: string = '';
  /** Pestaña abierta, de la dirección. */
  @Input() tab?: string;
  private translate = inject(TranslateService);

  private campingService = inject(CampingService);
  private router = inject(Router);
  protected name = '';

  protected tabs: Tab[] = [
    { id: 'bookings', icon: 'event', name: 'campsite.bookings' },
    { id: 'messages', icon: 'chat_bubble_outline', name: 'internalMail.messages' },
  ];
  protected breadcrumb: any[];

  get showMessages(): boolean {
    return this.tab === 'messages';
  }

  private setBreadcrumb() {
    this.breadcrumb = [
      { name: this.translate.instant('campsite.campsites'), route: MANAGER_ROUTES.CAMPINGS.url },
      { name: this.name },
    ];
  }

  setCount(id: string, count: number) {
    this.tabs = this.tabs.map((tab) => (tab.id === id ? { ...tab, count } : tab));
  }

  go(url: string) {
    this.router.navigateByUrl(url);
  }

  ngOnInit(): void {
    this.setBreadcrumb();
    this.translate.onLangChange.subscribe(() => this.setBreadcrumb());
    this.campingService.getCamping(this.id).then(({ name }) => {
      this.name = name;
      this.setBreadcrumb();
    }, () => {
      this.name = this.translate.instant('campsite.campsite');
      this.setBreadcrumb();
    });
  }
}
