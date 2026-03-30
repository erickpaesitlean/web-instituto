import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-search-beneficiary',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './search-beneficiary.component.html',
  styleUrl: './search-beneficiary.component.scss'
})
export class SearchBeneficiaryComponent {
  searchForm: FormGroup;
  searchResults = signal<any[]>([]);
  isLoading = signal(false);
  documentTypes = ['CPF', 'RG', 'RNE'];

  constructor(private fb: FormBuilder) {
    this.searchForm = this.fb.group({
      documentType: ['CPF', Validators.required],
      document: ['', [Validators.required, Validators.minLength(8)]]
    });
  }

  /**
   * Busca beneficiário
   */
  searchBeneficiary(): void {
    if (this.searchForm.invalid) {
      return;
    }

    this.isLoading.set(true);

    // TODO: Implementar chamada à API de busca
    // Por enquanto, simular um resultado
    setTimeout(() => {
      this.searchResults.set([
        {
          id: 1,
          nome: 'João Silva',
          documento: '123.456.789-00',
          dataCadastro: '2024-01-15'
        }
      ]);
      this.isLoading.set(false);
    }, 500);
  }

  /**
   * Limpa o formulário
   */
clearSearch(): void {
  this.searchForm.reset({
    documentType: 'CPF',
    document: '',
    name: '',
  });

  this.searchResults.set([]);
 } 
}
