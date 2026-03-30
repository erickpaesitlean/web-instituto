import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CepService } from '../../services/cep.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-beneficiary-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './beneficiary-form.component.html',
  styleUrls: ['./beneficiary-form.component.scss']
})
export class BeneficiaryFormComponent implements OnInit {
  beneficiaryForm!: FormGroup;
  documentTypes = ['CPF', 'RG', 'RNE'];
  relationships = ['Pai', 'Mãe', 'Cônjuge', 'Filho(a)', 'Avô(ó)', 'Neto(a)', 'Outro'];
  pcdOptions = ['Sim', 'Não'];
  petOptions = ['Cachorro', 'Gato', 'Cachorro e Gato', 'Nenhum'];
  materialCasaOptions = ['Alvenaria', 'Madeira', 'Em Construção'];
  terrenoOptions = ['Próprio', 'Prefeitura'];
  convenioOptions = ['Sim', 'Não'];
  maxDependentes = 6;
  cepLoading = false;

  constructor(
    private fb: FormBuilder,
    private cepService: CepService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupCepListener();
    this.setupConditionalListeners();
  }

  /**
   * Inicializa o formulário reativo
   */
  private initializeForm(): void {
    this.beneficiaryForm = this.fb.group({
      // Dados do Beneficiário
      nomeBeneficiario: ['', [Validators.required, Validators.minLength(3)]],
      dataNascimento: ['', Validators.required],
      tipoDocumento: ['CPF', Validators.required],
      numeroDocumento: ['', [Validators.required, Validators.minLength(8)]],
      celular: ['', [Validators.required, Validators.pattern(/^\(\d{2}\)\s?\d{4,5}-\d{4}$/)]],
      pcd: ['Não', Validators.required],
      
      // Endereço
      cep: ['', [Validators.required, Validators.pattern(/^\d{5}-?\d{3}$/)]],
      rua: ['', []],
      bairro: ['', []],
      cidade: ['', []],
      
      // Dependentes
      dependentes: this.fb.array([]),

      // INFORMAÇÕES COMPLEMENTARES
      // Pets
      pets: ['Nenhum', Validators.required],

      // Bolsa Família
      bolsaFamilia: ['Não', Validators.required],
      bolsaFamiliaValor: ['', []],
      bolsaFamiliaAnotacoes: ['', []],

      // LOAS
      loas: ['Não', Validators.required],
      loasValor: ['', []],

      // Aposentadoria
      aposentadoria: ['Não', Validators.required],
      aposentadoriaValor: ['', []],
      aposentadoriaAnotacoes: ['', []],

      // Bico/Renda Informal
      bico: ['Não', Validators.required],
      bicoValor: ['', []],
      bicoAnotacoes: ['', []],

      // Ajuda
      ajuda: ['Não', Validators.required],
      ajudaValor: ['', []],
      ajudaAnotacoes: ['', []],

      // Primeira/Segunda Parada
      parada: ['Não', Validators.required],

      // Casa Própria
      casaPropria: ['Não', Validators.required],

      // Mora em Casa Própria
      moraEmCasaPropria: ['Não', Validators.required],
      aluguelObservacoes: ['', []],

      // Informações da Casa
      tipoCasa: ['', []],
      materialCasa: ['Alvenaria', []],
      casaComodos: ['', []],
      terreno: ['Próprio', []],
      financiamento: ['Não', []],

      // Veículos
      moto: ['Não', Validators.required],
      motoQuantidade: [0],
      motos: this.fb.array([]),

      carro: ['Não', Validators.required],
      carroQuantidade: [0],
      carros: this.fb.array([]),

      valorBem: ['', []],

      // Saúde
      convenioMedico: ['Não', Validators.required],
      convenioMedicoAnotacoes: ['', []],

      remediosControlados: ['Não', Validators.required],
      remediosControlladosValor: ['', []],
      remediosControlladosAnotacoes: ['', []],

      recebeSUS: ['Não', Validators.required],

      // GASTOS MENSAIS
      gastos: this.fb.group({
        energia: ['', []],
        agua: ['', []],
        internet: ['', []],
        aluguel: ['', []],
        prestacaoCasa: ['', []],
        condominio: ['', []],
        emprestimoConsignado: ['Não', []],
        emprestimoConsignadoValor: ['', []],
        gas: ['', []],
        outros: ['', []],
        outrosAnotacoes: ['', []]
      })
    });
  }

  /**
   * Configura listeners para campos condicionais
   */
  private setupConditionalListeners(): void {
    // Bolsa Família
    this.beneficiaryForm.get('bolsaFamilia')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('bolsaFamiliaValor')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('bolsaFamiliaValor')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('bolsaFamiliaValor')?.clearValidators();
        this.beneficiaryForm.get('bolsaFamiliaValor')?.updateValueAndValidity();
      }
    });

    // LOAS
    this.beneficiaryForm.get('loas')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('loasValor')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('loasValor')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('loasValor')?.clearValidators();
        this.beneficiaryForm.get('loasValor')?.updateValueAndValidity();
      }
    });

    // Aposentadoria
    this.beneficiaryForm.get('aposentadoria')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('aposentadoriaValor')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('aposentadoriaValor')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('aposentadoriaValor')?.clearValidators();
        this.beneficiaryForm.get('aposentadoriaValor')?.updateValueAndValidity();
      }
    });

    // Bico
    this.beneficiaryForm.get('bico')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('bicoValor')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('bicoValor')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('bicoValor')?.clearValidators();
        this.beneficiaryForm.get('bicoValor')?.updateValueAndValidity();
      }
    });

    // Ajuda
    this.beneficiaryForm.get('ajuda')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('ajudaValor')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('ajudaValor')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('ajudaValor')?.clearValidators();
        this.beneficiaryForm.get('ajudaValor')?.updateValueAndValidity();
      }
    });

    // Mora em Casa Própria
    this.beneficiaryForm.get('moraEmCasaPropria')?.valueChanges.subscribe(value => {
      if (value === 'Não') {
        this.beneficiaryForm.get('aluguelObservacoes')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('aluguelObservacoes')?.updateValueAndValidity();
        this.beneficiaryForm.get('gastos')?.get('aluguel')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('gastos')?.get('aluguel')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('aluguelObservacoes')?.clearValidators();
        this.beneficiaryForm.get('aluguelObservacoes')?.updateValueAndValidity();
        this.beneficiaryForm.get('gastos')?.get('aluguel')?.clearValidators();
        this.beneficiaryForm.get('gastos')?.get('aluguel')?.updateValueAndValidity();
      }
    });

    // Moto
    this.beneficiaryForm.get('moto')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('motoQuantidade')?.setValidators([Validators.required, Validators.min(1)]);
      } else {
        this.beneficiaryForm.get('motoQuantidade')?.reset(0);
        (this.beneficiaryForm.get('motos') as FormArray).clear();
      }
      this.beneficiaryForm.get('motoQuantidade')?.updateValueAndValidity();
    });

    // Carro
    this.beneficiaryForm.get('carro')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('carroQuantidade')?.setValidators([Validators.required, Validators.min(1)]);
      } else {
        this.beneficiaryForm.get('carroQuantidade')?.reset(0);
        (this.beneficiaryForm.get('carros') as FormArray).clear();
      }
      this.beneficiaryForm.get('carroQuantidade')?.updateValueAndValidity();
    });

    // Remédios Controlados
    this.beneficiaryForm.get('remediosControlados')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('remediosControlladosValor')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('remediosControlladosValor')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('remediosControlladosValor')?.clearValidators();
        this.beneficiaryForm.get('remediosControlladosValor')?.updateValueAndValidity();
      }
    });

    // Empréstimo Consignado
    this.beneficiaryForm.get('gastos')?.get('emprestimoConsignado')?.valueChanges.subscribe(value => {
      if (value === 'Sim') {
        this.beneficiaryForm.get('gastos')?.get('emprestimoConsignadoValor')?.setValidators([Validators.required]);
        this.beneficiaryForm.get('gastos')?.get('emprestimoConsignadoValor')?.updateValueAndValidity();
      } else {
        this.beneficiaryForm.get('gastos')?.get('emprestimoConsignadoValor')?.clearValidators();
        this.beneficiaryForm.get('gastos')?.get('emprestimoConsignadoValor')?.updateValueAndValidity();
      }
    });
  }

  /**
   * Configura listener para busca automática de CEP
   */
  private setupCepListener(): void {
    this.beneficiaryForm.get('cep')?.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe((cep: string) => {
        if (cep && cep.length >= 8) {
          this.buscarCep(cep);
        }
      });
  }

  /**
   * Busca dados de endereço via ViaCEP
   */
  buscarCep(cep: string): void {
    this.cepLoading = true;
    this.cepService.buscarPorCep(cep).subscribe({
      next: (data) => {
        if (!data.erro) {
          this.beneficiaryForm.patchValue({
            rua: data.logradouro,
            bairro: data.bairro,
            cidade: data.localidade
          });
        } else {
          alert('CEP não encontrado!');
          this.limparEndereço();
        }
        this.cepLoading = false;
      },
      error: () => {
        alert('Erro ao buscar CEP');
        this.cepLoading = false;
      }
    });
  }

  /**
   * Limpa campos de endereço
   */
  private limparEndereço(): void {
    this.beneficiaryForm.patchValue({
      rua: '',
      bairro: '',
      cidade: ''
    });
  }

  /**
   * Retorna FormArray de dependentes
   */
  get dependentes(): FormArray {
    return this.beneficiaryForm.get('dependentes') as FormArray;
  }

  /**
   * Retorna FormArray de motos
   */
  get motos(): FormArray {
    return this.beneficiaryForm.get('motos') as FormArray;
  }

  /**
   * Retorna FormArray de carros
   */
  get carros(): FormArray {
    return this.beneficiaryForm.get('carros') as FormArray;
  }

  /**
   * Adiciona um novo dependente
   */
  adicionarDependente(): void {
    if (this.dependentes.length < this.maxDependentes) {
      const dependenteForm = this.fb.group({
        nomeDependente: ['', [Validators.required, Validators.minLength(3)]],
        parentesco: ['', Validators.required],
        tipoDocumento: ['CPF', Validators.required],
        numeroDocumento: ['', [Validators.required, Validators.minLength(8)]]
      });
      this.dependentes.push(dependenteForm);
    }
  }

  /**
   * Remove um dependente
   */
  removerDependente(index: number): void {
    this.dependentes.removeAt(index);
  }

  /**
   * Retorna se pode adicionar mais dependentes
   */
  podeAdicionarDependente(): boolean {
    return this.dependentes.length < this.maxDependentes;
  }

  /**
   * Atualiza quantidade de motos
   */
  atualizarQuantidadeMotos(quantidade: number): void {
    const motos = this.motos;
    while (motos.length < quantidade) {
      motos.push(this.fb.group({
        anoMoto: ['', [Validators.required]]
      }));
    }
    while (motos.length > quantidade) {
      motos.removeAt(motos.length - 1);
    }
  }

  /**
   * Atualiza quantidade de carros
   */
  atualizarQuantidadeCarros(quantidade: number): void {
    const carros = this.carros;
    while (carros.length < quantidade) {
      carros.push(this.fb.group({
        anoCarro: ['', [Validators.required]]
      }));
    }
    while (carros.length > quantidade) {
      carros.removeAt(carros.length - 1);
    }
  }

  /**
   * Envia o formulário
   */
  enviarFormulario(): void {
    if (this.beneficiaryForm.valid) {
      console.log('Dados do formulário:', this.beneficiaryForm.value);
      alert('Formulário enviado com sucesso!');
      // Aqui você faria a requisição para salvar nos dados
    } else {
      alert('Por favor, preencha todos os campos obrigatórios!');
    }
  }

  /**
   * Limpa o formulário
   */
  limparFormulario(): void {
    this.beneficiaryForm.reset({
      tipoDocumento: 'CPF',
      pcd: 'Não',
      pets: 'Nenhum',
      bolsaFamilia: 'Não',
      loas: 'Não',
      aposentadoria: 'Não',
      bico: 'Não',
      ajuda: 'Não',
      parada: 'Não',
      casaPropria: 'Não',
      moraEmCasaPropria: 'Não',
      materialCasa: 'Alvenaria',
      terreno: 'Próprio',
      financiamento: 'Não',
      moto: 'Não',
      carro: 'Não',
      convenioMedico: 'Não',
      remediosControlados: 'Não',
      recebeSUS: 'Não',
      gastos: {
        emprestimoConsignado: 'Não'
      }
    });
    this.dependentes.clear();
    this.motos.clear();
    this.carros.clear();
  }

  /**
   * Formata CEP automaticamente
   */
  formatarCep(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length <= 5) {
      event.target.value = value;
    } else {
      event.target.value = value.substring(0, 5) + '-' + value.substring(5, 8);
    }
  }

  /**
   * Formata celular automaticamente
   */
  formatarCelular(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      event.target.value = value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    } else {
      event.target.value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
  }
}

