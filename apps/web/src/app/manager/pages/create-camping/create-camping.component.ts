import { inject, Input, Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { ViewportScroller } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { Camping } from '@models/camping';
import { MANAGER_ROUTES } from '@app/core/routes';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { AbstractControl, FormGroup, FormBuilder, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import { ErrorService } from '@app/core/services/errors.service';
import { lodgingForm } from './lodging-form';
import { CampingLodging } from '@app/core/models/campingLodging';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { InputTextAreaComponent } from '../../../shared/components/inputs/input-text-area/input-text-area.component';
import { InputFileZoneComponent } from '../../../shared/components/inputs/input-file-zone/input-file-zone.component';
import { CreateCampingLocationComponent } from './components/create-camping-location/create-camping-location.component';
import { CreateCampingLodgingsComponent } from './components/create-camping-lodgings/create-camping-lodgings.component';
import { CampingDetailsComponent } from './components/camping-details/camping-details.component';
import { FormSectionComponent } from '@shared/components/form-section/form-section.component';
import { AuthService } from '@app/auth/services/auth.service';
import { contactOf, hoursOf } from '@app/core/camping-facts';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
    selector: 'app-create-camping',
    templateUrl: './create-camping.component.html',
    styleUrl: './create-camping.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    // Al cerrar la pestaña o recargar, el navegador avisa si hay cambios sin guardar.
    host: { '(window:beforeunload)': 'haveChanges && $event.preventDefault()' },
    imports: [FormSectionComponent, CampingDetailsComponent, PanelComponent, InputTextComponent, InputTextAreaComponent, InputFileZoneComponent, CreateCampingLocationComponent, ReactiveFormsModule, CreateCampingLodgingsComponent, ButtonComponent, MatIcon, TranslatePipe]
})

export class CreateCampingComponent implements OnInit {
  @Input() id: string = ''
  private owner = '';

  protected pages = ['info', 'location', 'lodgings', 'details']
  protected page = 0;
  protected loading = false;
  protected failed = false;
  protected breadcrumb: any = [];
  protected haveChanges = false;

  private campingService = inject(CampingService);
  private router = inject(Router);
  private viewport = inject(ViewportScroller);
  protected translate = inject(TranslateService);
  protected errorService = inject(ErrorService);
  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthService);

  firstPageForm: FormGroup;
  secondPageForm: FormGroup;
  thirdPageForm: FormArray;
  fourthPageForm: FormGroup;

  private updateBreadcrumb() {
    this.breadcrumb = [
      { name: this.translate.instant('campsite.campsites'), route: MANAGER_ROUTES.CAMPINGS.url },
      { name: this.translate.instant(this.id ? 'campsite.updateCampsite' : 'campsite.createCampsite') },
    ];
  }

  ngOnInit(): void {
    this.updateBreadcrumb();
    this.translate.onLangChange.subscribe(() => this.updateBreadcrumb());
    this.load();
  }

  async load() {
    this.failed = false;
    let camping = new Camping();
    if (this.id) {
      this.loading = true;
      try {
        camping = await this.campingService.getFullCamping(this.id);
      } catch {
        this.failed = true;
      }
      this.loading = false;
      if (this.failed) {
        return;
      }
      this.owner = camping.owner;
    }
    this.setForms(camping);
  }

  /** Franja opcional, pero con las dos horas. */
  private hoursForm(hours?: { from: string; to: string }): FormGroup {
    const { from, to } = hoursOf(hours) ?? { from: '', to: '' };
    return this.formBuilder.group({ from: [from], to: [to] }, {
      validators: ({ value }: AbstractControl) => (!value.from === !value.to ? null : { required: true }),
    });
  }

  private setForms(camping: Camping) {
    // Sin contacto propio se propone el del gestor, que puede cambiarlo.
    const { email, attributes } = this.authService.user!;
    const contact = contactOf(camping.contactInformation) ?? { email, phone: attributes?.phone ?? '' };

    this.firstPageForm = this.formBuilder.group({
      name: [camping.name, Validators.required],
      description: [camping.description, Validators.required],
      images: [camping.images, [Validators.required, Validators.minLength(3)]],
    });

    this.secondPageForm = this.formBuilder.group({
      street: [camping.location.street, Validators.required],
      streetNumber: [camping.location.streetNumber, Validators.required],
      locality: [camping.location.locality, Validators.required],
      community: [camping.location.community, Validators.required],
      postalCode: [camping.location.postalCode, Validators.required],
      country: [camping.location.country, Validators.required],
      city: [camping.location.city, Validators.required],
      coords: [camping.location.coords, (control: AbstractControl) => (
        control.value?.coordinates?.length === 2 ? null : { required: true }
      )],
    });

    this.thirdPageForm = this.formBuilder.array(
      this.id ? camping.lodgings.map((lodging) => lodgingForm(this.formBuilder, this.id, lodging)) : [],
    );

    this.fourthPageForm = this.formBuilder.group({
      amenities: [camping.amenities, Validators.required],
      rules: [camping.rules, Validators.required],
      nearestLocations: [camping.nearestLocations, Validators.required],
      checkInTime: this.hoursForm(camping.checkInTime),
      checkOutTime: this.hoursForm(camping.checkOutTime),
      contactPhone: [contact.phone],
      contactEmail: [contact.email, Validators.pattern(/^\S+@\S+\.\S+$/)],
    });

    this.firstPageForm.valueChanges.subscribe(() => { this.haveChanges = true });
    this.secondPageForm.valueChanges.subscribe(() => { this.haveChanges = true });
    this.thirdPageForm.valueChanges.subscribe(() => { this.haveChanges = true });
    this.fourthPageForm.valueChanges.subscribe(() => { this.haveChanges = true });
  }

  checkPageErrors() {
    const form = [this.firstPageForm, this.secondPageForm, null, this.fourthPageForm][this.page];

    if (form && !form.valid) {
      const invalidControlName = Object.keys(form.controls).find(control => form.controls[control].invalid);
      form.markAllAsTouched();
      if (invalidControlName) {
        const invalidControl = form.controls[invalidControlName];
        const firstError = Object.keys(invalidControl.errors)[0];
        this.errorService.setError({ name: firstError, field: this.translate.instant('campsite.' + invalidControlName) });
        return false;
      }
    }

    return true;
  }

  /** Vuelve a un paso ya completado. */
  goTo(page: number) {
    if (page < this.page && !this.loading) {
      this.page = page;
      this.viewport.scrollToPosition([0, 0]);
    }
  }

  async handleSubmit() {
    if (this.checkPageErrors()) {
      if (this.page > 2) {
        this.loading = true;
        const camping = new Camping({
          _id: this.id,
          ...this.firstPageForm.value,
          ...this.fourthPageForm.value,
          location: this.secondPageForm.value,
          contactInformation: {
            phone: this.fourthPageForm.value.contactPhone,
            email: this.fourthPageForm.value.contactEmail,
          },
          lodgings: this.thirdPageForm.getRawValue().map((l: any) => {
            // Las unidades nuevas van sin identificadores: los pone la API.
            const units = l.units.map((unit: any) => {
              const { _id, lodging, ...data } = unit.getRawValue();
              return _id ? { _id, lodging, ...data } : data;
            });
            return {...new CampingLodging(l), units}
          }),
          owner: this.owner,
        });

        try {
          if (this.id) {
            await this.campingService.putCamping(camping);
          } else {
            await this.campingService.postCamping(camping);
          }
          this.haveChanges = false;
          this.router.navigateByUrl(MANAGER_ROUTES.CAMPINGS.url);
        } catch (error: any) {
          this.loading = false;
          this.errorService.setError(error);
        }
      } else {
        this.page += 1;
        this.viewport.scrollToPosition([0, 0]);
      }
    }
  }
}
