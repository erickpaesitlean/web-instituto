import { Routes } from '@angular/router';

import { HomePageComponent } from './home/homepage.component';
import { BENEFICIARY_ROUTES } from './beneficiary/beneficiary.routes';

export const routes: Routes = [
	{
		path: '',
		component: HomePageComponent
	},
	{
		path: 'beneficiary',
		children: BENEFICIARY_ROUTES
	}
];
