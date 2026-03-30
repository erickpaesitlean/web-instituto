import { Route } from '@angular/router';
import { BeneficiaryFormComponent } from './components/beneficiary-form/beneficiary-form.component';

export const BENEFICIARY_ROUTES: Route[] = [
  {
    path: '',
    component: BeneficiaryFormComponent
  },
  {
    path: 'form',
    component: BeneficiaryFormComponent
  }
];
