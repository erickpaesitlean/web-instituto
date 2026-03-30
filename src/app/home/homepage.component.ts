import { Component } from '@angular/core';
import { SearchBeneficiaryComponent } from './components/search-beneficiary/search-beneficiary.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [SearchBeneficiaryComponent],
  templateUrl: './homepage.component.html',
  styleUrls: ['./homepage.component.scss']
})
export class HomePageComponent {}
