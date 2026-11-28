import { useEffect, useState } from 'preact/hooks';
import type { Address } from '@/domain/checkout/form';
import { customerService } from '@/services';

export function AddressTab() {
  const [billing, setBilling] = useState<Address | null>(null);
  useEffect(() => {
    void customerService.getAddresses().then((saved) => setBilling(saved?.billing ?? null));
  }, []);

  return (
    <>
      <p>Os endereços a seguir serão usados na página de finalizar pedido.</p>
      <h3>Endereço de cobrança</h3>
      <address style="font-style:normal">
        {billing?.firstName ? (
          <>
            {billing.firstName} {billing.lastName}
            <br />
            {billing.address1}
            <br />
            {billing.city} - {billing.state}
            <br />
            {billing.postcode}
          </>
        ) : (
          'Você ainda não definiu este tipo de endereço.'
        )}
      </address>
    </>
  );
}
