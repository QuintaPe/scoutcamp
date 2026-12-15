import { FormBuilder, FormGroup, Validators } from '@angular/forms';

const integer = [Validators.required, Validators.pattern('^[0-9]*$')];

/** `_id` y `lodging` identifican la unidad: sin ellos la API la daría por nueva. */
export const unitForm = (fb: FormBuilder, unit: any): FormGroup =>
  fb.group({
    _id: [unit._id ?? ''],
    lodging: [unit.lodging ?? ''],
    name: [unit.name, Validators.required],
    notes: [unit.notes ?? ''],
    disabled: [unit.disabled ?? false],
  });

export const lodgingForm = (fb: FormBuilder, camping: string, lodging: any): FormGroup =>
  fb.group({
    _id: [lodging._id ?? ''],
    camping: [camping],
    type: [lodging.type ?? '', Validators.required],
    name: [lodging.name ?? '', Validators.required],
    feePerNight: [lodging.feePerNight ?? '', [Validators.required, Validators.pattern(/^\d+(\.\d+)?$/)]],
    size: [lodging.size ?? '', Validators.required],
    capacity: [lodging.capacity ?? '', integer],
    beds: fb.group({
      single: [lodging.beds?.single ?? '', integer],
      double: [lodging.beds?.double ?? '', integer],
      bunk: [lodging.beds?.bunk ?? '', integer],
    }),
    bathroom: fb.group({
      toilets: [lodging.bathroom?.toilets ?? '', integer],
      showers: [lodging.bathroom?.showers ?? '', integer],
      private: [lodging.bathroom?.private ?? '', Validators.required],
    }),
    units: [lodging.units.map((unit: any) => unitForm(fb, unit)), Validators.required],
  });
