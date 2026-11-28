import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { BRAZILIAN_STATES, type CepAddress } from '@/domain/address/address';
import type { Address, AddressKey, AddressKind, FormError } from '@/domain/checkout/form';
import { cleanCep, formatCep, isValidCep } from '@/domain/shipping/shipping';
import { addressService } from '@/services';

interface Props {
  kind: AddressKind;
  value: Address;
  errors: FormError[];
  onChange: (changes: Partial<Address>) => void;
  /** Chamado quando um CEP completo é consultado. */
  onCepResolved: (cep: string, address: CepAddress | null) => void;
}

const required = (
  <abbr class="required" title="obrigatório">
    *
  </abbr>
);

export function AddressFields({ kind, value, errors, onChange, onCepResolved }: Props) {
  const [hint, setHint] = useState('');
  const id = (key: AddressKey) => `${kind}-${key}`;
  const invalid = (key: AddressKey) => errors.some((e) => e.field === `${kind}.${key}`);

  const bind = (key: AddressKey) => ({
    id: id(key),
    name: id(key),
    value: value[key],
    'aria-invalid': invalid(key),
    onInput: (event: Event) => {
      onChange({ [key]: (event.currentTarget as HTMLInputElement).value });
    },
  });

  const field = (
    key: AddressKey,
    label: ComponentChildren,
    control: ComponentChildren,
    half = false,
  ) => (
    <p class={`field${half ? ' field--half' : ''}${invalid(key) ? ' has-error' : ''}`}>
      <label for={id(key)}>{label}</label>
      {control}
    </p>
  );

  const lookup = async (cep: string) => {
    if (!isValidCep(cep)) return;
    setHint('Buscando endereço…');
    const address = await addressService.lookup(cep);
    setHint(address ? '' : 'CEP não encontrado — preencha o endereço manualmente.');
    onCepResolved(cleanCep(cep), address);
  };

  return (
    <div class="fields">
      {field(
        'firstName',
        <>Nome {required}</>,
        <input {...bind('firstName')} autocomplete="given-name" required />,
        true,
      )}
      {field(
        'lastName',
        <>Sobrenome {required}</>,
        <input {...bind('lastName')} autocomplete="family-name" required />,
        true,
      )}
      {field(
        'country',
        <>País {required}</>,
        <select {...bind('country')}>
          <option value="BR">Brasil</option>
        </select>,
      )}
      {field(
        'postcode',
        <>CEP {required}</>,
        <>
          <input
            {...bind('postcode')}
            inputMode="numeric"
            autocomplete="postal-code"
            required
            onInput={(event) => {
              const cep = formatCep(event.currentTarget.value);
              event.currentTarget.value = cep;
              onChange({ postcode: cep });
            }}
            onChange={(event) => void lookup(event.currentTarget.value)}
          />
          <span class="field-hint" aria-live="polite">
            {hint}
          </span>
        </>,
      )}
      {field(
        'address1',
        <>Endereço {required}</>,
        <>
          <input
            {...bind('address1')}
            placeholder="Nome da rua e número da casa"
            autocomplete="address-line1"
            required
          />
          <input
            {...bind('address2')}
            placeholder="Apartamento, suíte, sala, etc. (opcional)"
            autocomplete="address-line2"
            aria-label="Complemento (opcional)"
          />
        </>,
      )}
      {field(
        'city',
        <>Cidade {required}</>,
        <input {...bind('city')} autocomplete="address-level2" required />,
      )}
      {field(
        'state',
        <>Estado {required}</>,
        <select {...bind('state')} autocomplete="address-level1" required>
          <option value="">Selecione uma opção…</option>
          {BRAZILIAN_STATES.map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>,
      )}
      {field(
        'phone',
        <>
          Telefone <span class="optional">(opcional)</span>
        </>,
        <input {...bind('phone')} type="tel" autocomplete="tel" />,
      )}
      {kind === 'billing' &&
        field(
          'email',
          <>Endereço de e-mail {required}</>,
          <input {...bind('email')} type="email" autocomplete="email" required />,
        )}
    </div>
  );
}
