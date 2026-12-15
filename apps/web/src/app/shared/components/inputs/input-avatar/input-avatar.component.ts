import { Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { DocumentService } from '@core/services/document.service';
import environment from 'src/environments/environment';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';


@Component({
    selector: 'app-input-avatar',
    templateUrl: './input-avatar.component.html',
    styleUrl: './input-avatar.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, TranslatePipe]
})

export class InputAvatarComponent implements OnChanges {
  documentService = inject(DocumentService);

  @Input() class:string = '';
  @Input() type:string = 'user';
  @Input() preText:string = '';
  @Input() size:number = 120;
  @Input() isRequired:boolean = false;
  @Input() isDisabled:boolean = false;
  @Input() isPublic:boolean = false;
  @Input() value: any = null;
  readonly valueChange = output<any>();

  failed = false;
  uploading = false;
  file: any = null
  FILES_BASE_URL = environment.api.FILES_BASE_URL

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value'] && this.value && !this.file) {
      this.file = this.value;
    }
  }

  changeValue = async (e:any) => {
    const fileData = e.target.files[0];
    this.uploading = fileData;

    try {
      const fileInfo = await this.documentService.uploadDocument(fileData, this.isPublic);
      this.file = fileInfo;
      this.failed = false;
      this.valueChange.emit(fileInfo);
    } catch  {}

    this.uploading = false;
  };

  removeValue = () => {
    this.uploading = false;
    this.file = null
    this.valueChange.emit(null);
  };
}
