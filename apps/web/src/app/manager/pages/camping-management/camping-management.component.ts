import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MANAGER_ROUTES } from '@app/core/routes';
import { TrailService } from '@app/core/services/trail.service';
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
  private trail = inject(TrailService);
  protected name = '';

  protected tabs: Tab[] = [
    { id: 'bookings', icon: 'event', name: 'campsite.bookings' },
    { id: 'messages', icon: 'chat_bubble_outline', name: 'internalMail.messages' },
  ];

  get showMessages(): boolean {
    return this.tab === 'messages';
  }

  setCount(id: string, count: number) {
    this.tabs = this.tabs.map((tab) => (tab.id === id ? { ...tab, count } : tab));
  }

  go(url: string) {
    this.router.navigateByUrl(url);
  }

  ngOnInit(): void {
    this.campingService.getCamping(this.id).then(({ name }) => {
      this.name = name;
      this.trail.setName('/' + MANAGER_ROUTES.setViewCamping(this.id), name);
    }, () => {
      this.name = this.translate.instant('campsite.campsite');
    });
  }
}
