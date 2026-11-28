import { cleanCep, isValidCep } from '@/domain/shipping/shipping';
import type { AddressService } from '../contracts';

interface ViaCepResponse {
  erro?: boolean | string;
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
}

export const viaCepService: AddressService = {
  async lookup(cep) {
    if (!isValidCep(cep)) return null;
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep(cep)}/json/`);
      if (!response.ok) return null;
      const data = (await response.json()) as ViaCepResponse;
      if (data.erro) return null;
      return {
        street: data.logradouro ?? '',
        district: data.bairro ?? '',
        city: data.localidade ?? '',
        state: data.uf ?? '',
      };
    } catch {
      return null;
    }
  },
};
