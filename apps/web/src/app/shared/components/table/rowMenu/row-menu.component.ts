import { Component, ElementRef, Input, inject, ChangeDetectorRef, Output, EventEmitter, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { Overlay, OverlayConfig, OverlayRef } from '@angular/cdk/overlay';
import { CdkPortal, PortalModule } from '@angular/cdk/portal';
import { Button } from '../table.interface';

import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-table-row-menu',
    templateUrl: './row-menu.component.html',
    styleUrls: ['./row-menu.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, PortalModule]
})
export class RowMenuComponent {
  private overlay = inject(Overlay);

  @Input() buttons?: Button[] = [];
  @Input() row: any = null;
  @Output() onClick = new EventEmitter<String>();

  public readonly menuBtn = viewChild<ElementRef>('menuBtn');
  public readonly contentTemplate = viewChild(CdkPortal);
  private overlayRef!: OverlayRef;


  handleClick(btn: Button) {
    if (btn.onClick){
      btn.onClick(this.row._id, this.row);
    }
    this.hide();
  }

  public showDropdown(e: Event): void {
    e.stopPropagation();
    this.overlayRef = this.overlay.create(this.getOverlayConfig());
    this.overlayRef.attach(this.contentTemplate());
    this.overlayRef.backdropClick().subscribe(() => this.hide());
  }

  private hide(): void {
    this.overlayRef.detach();
  }

  private getOverlayConfig(): OverlayConfig {
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.menuBtn().nativeElement)
      .withPush(true)
      .withPositions([
        {
          originX: 'start',
          originY: 'bottom',
          overlayX: 'end',
          overlayY: 'top',
          offsetY: 4,
        },
        {
          originX: 'start',
          originY: 'top',
          overlayX: 'end',
          overlayY: 'top',
          offsetY: -100,
        },
      ]);

    const scrollStrategy = this.overlay.scrollStrategies.reposition();
    return new OverlayConfig({
      positionStrategy: positionStrategy,
      scrollStrategy: scrollStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
    });
  }

  getButtonText(button: any) {
    return typeof button.text === 'function' ? button.text(this.row): button.text
  }

  isButtonHidden(button: any) {
    return typeof button.hidden === 'function' ? button.hidden(this.row) : button?.hidden
  }

}
