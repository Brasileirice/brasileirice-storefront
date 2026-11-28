import { useEffect, useState } from 'preact/hooks';
import { PAYMENT_METHODS } from '@/config/store';
import type { CepAddress } from '@/domain/address/address';
import {
  emptyAddress,
  type Address,
  type AddressKind,
  type CheckoutForm,
} from '@/domain/checkout/form';
import { formatCep } from '@/domain/shipping/shipping';
import { customerService } from '@/services';
import { $shippingPrefs, setShippingDestination } from '@/stores/shipping';

const initialForm = (): CheckoutForm => ({
  billing: { ...emptyAddress(), postcode: formatCep($shippingPrefs.get().cep) },
  shipping: emptyAddress(),
  shipToDifferentAddress: false,
  notes: '',
  paymentMethod: PAYMENT_METHODS[0].id,
  acceptedTerms: false,
});

/** Preenche o endereço a partir do CEP sem apagar uma rua já digitada. */
const applyCep = (current: Address, found: CepAddress): Address => ({
  ...current,
  address1:
    current.address1 ||
    [found.street, found.district].filter(Boolean).join(', ') + (found.street ? ', ' : ''),
  city: found.city,
  state: found.state,
});

export const useCheckoutForm = () => {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    void customerService.getAddresses().then((saved) => {
      if (!saved) return;
      setForm((current) => ({
        ...current,
        billing: {
          ...saved.billing,
          postcode: saved.billing.postcode || current.billing.postcode,
        },
        shipping: saved.shipping,
      }));
    });
  }, []);

  const change = (changes: Partial<CheckoutForm>) =>
    setForm((current) => ({ ...current, ...changes }));

  const changeAddress = (kind: AddressKind, changes: Partial<Address>) =>
    setForm((current) => ({ ...current, [kind]: { ...current[kind], ...changes } }));

  const resolveCep = (kind: AddressKind, cep: string, found: CepAddress | null) => {
    if (found) setForm((current) => ({ ...current, [kind]: applyCep(current[kind], found) }));
    /* O frete segue o endereço que vai receber a entrega. */
    const isDestination = form.shipToDifferentAddress ? kind === 'shipping' : kind === 'billing';
    if (isDestination) setShippingDestination(cep, found);
  };

  return { form, change, changeAddress, resolveCep };
};
