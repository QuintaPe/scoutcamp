import { CdkDrag, CdkDragDrop, CdkDragPlaceholder, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, Input, OnDestroy, inject } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { DocumentService } from '@core/services/document.service';
import { shrinkImage } from '@utils/shrink-image';
import environment from 'src/environments/environment';
import { SkeletonComponent } from '../../skeleton/skeleton.component';

interface Upload {
  file: File;
  preview: string;
  /** Clave de `photos` con el motivo, si no se ha podido subir. */
  error?: 'failed' | 'tooBig' | 'wrongType';
  /** Ya subida, a la espera de que terminen las anteriores para no cambiar el orden. */
  document?: any;
}

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // el mismo que admite la API

/** Fotos de un formulario: se sueltan o eligen varias, se ordenan y la primera es la portada. */
@Component({
    selector: 'app-input-file-zone',
    templateUrl: './input-file-zone.component.html',
    styleUrl: './input-file-zone.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [CdkDropList, CdkDrag, CdkDragPlaceholder, MatIconModule, SkeletonComponent, TranslatePipe],
    host: {
      // Soltar una foto fuera de la zona abriría el archivo y se perdería el formulario.
      '(window:dragover)': '$event.preventDefault()',
      '(window:drop)': '$event.preventDefault()',
    }
})
export class InputFileZoneComponent implements OnDestroy {
  @Input({ required: true }) control!: AbstractControl;
  /** Fotos que hacen falta, para decir cuántas quedan. */
  @Input() min = 0;
  @Input() isLoading = false;

  protected readonly FILES_BASE_URL = environment.api.FILES_BASE_URL;
  protected readonly TYPES = TYPES.join(',');
  protected uploads: Upload[] = [];
  protected dragging = false;

  private documentService = inject(DocumentService);

  get images(): any[] {
    return this.control?.value ?? [];
  }

  get isEmpty(): boolean {
    return !this.images.length && !this.uploads.length;
  }

  get missing(): number {
    return Math.max(0, this.min - this.images.length);
  }

  ngOnDestroy() {
    this.uploads.forEach(({ preview }) => URL.revokeObjectURL(preview));
  }

  onDragOver(event: DragEvent) {
    if (event.dataTransfer?.types.includes('Files')) {
      event.preventDefault();
      this.dragging = true;
    }
  }

  onDragLeave(event: DragEvent) {
    // Al pasar por encima de lo que hay dentro también salta, pero no se ha salido.
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) {
      this.dragging = false;
    }
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragging = false;
    this.add(event.dataTransfer?.files);
  }

  onSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    this.add(input.files);
    input.value = ''; // para poder elegir otra vez la misma
  }

  retry(upload: Upload) {
    upload.error = undefined;
    this.upload(upload);
  }

  discard(upload: Upload) {
    URL.revokeObjectURL(upload.preview);
    this.uploads = this.uploads.filter((item) => item !== upload);
    this.collect();
  }

  remove(image: any) {
    this.setImages(this.images.filter((item) => item !== image));
  }

  makeCover(image: any) {
    this.setImages([image, ...this.images.filter((item) => item !== image)]);
  }

  onSorted({ previousIndex, currentIndex }: CdkDragDrop<unknown>) {
    if (previousIndex !== currentIndex) {
      const images = [...this.images];
      moveItemInArray(images, previousIndex, currentIndex);
      this.setImages(images);
    }
  }

  private add(files?: FileList | null) {
    const added = Array.from(files ?? [], (file): Upload => ({ file, preview: URL.createObjectURL(file) }));
    this.uploads = [...this.uploads, ...added];
    added.forEach((upload) => this.upload(upload));
  }

  private async upload(upload: Upload) {
    if (!TYPES.includes(upload.file.type)) {
      upload.error = 'wrongType';
      return;
    }
    const file = await shrinkImage(upload.file);
    if (file.size > MAX_SIZE) {
      upload.error = 'tooBig';
      return;
    }
    try {
      upload.document = await this.documentService.uploadDocument(file, false);
    } catch {
      upload.error = 'failed';
    }
    this.collect();
  }

  /** Pasa al formulario las ya subidas, en el orden en que se eligieron. */
  private collect() {
    const waiting = this.uploads.findIndex(({ document, error }) => !document && !error);
    const ready = this.uploads.slice(0, waiting < 0 ? undefined : waiting).filter(({ document }) => document);
    if (ready.length) {
      this.uploads = this.uploads.filter((upload) => !ready.includes(upload));
      ready.forEach(({ preview }) => URL.revokeObjectURL(preview));
      this.setImages([...this.images, ...ready.map(({ document }) => document)]);
    }
  }

  private setImages(images: any[]) {
    this.control.setValue(images);
    this.control.markAsDirty();
  }
}
