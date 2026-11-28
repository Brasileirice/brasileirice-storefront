import { useStore } from '@nanostores/preact';
import { useRef, useState } from 'preact/hooks';
import { Price } from '@/components/ui/Price';
import { cleanCep, formatCep, isValidCep } from '@/domain/shipping/shipping';
import { addressService } from '@/services';
import { $shipping, setShippingDestination, setShippingMethod } from '@/stores/shipping';

/**
 * Opções de entrega e cálculo por CEP. Não usa `<form>` porque aparece dentro do
 * formulário de checkout, e formulários não podem ser aninhados.
 */
export function ShippingCalculator({ name }: { name: string }) {
  const { cep, address, options, selected } = useStore($shipping);
  const [draft, setDraft] = useState(() => formatCep(cep));
  const [toggled, setToggled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const hasQuote = options.length > 0;

  const calculate = async () => {
    if (!isValidCep(draft)) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    setBusy(true);
    setShippingDestination(cleanCep(draft), await addressService.lookup(draft));
    setBusy(false);
    setToggled(false);
  };

  return (
    <>
      {hasQuote ? (
        <>
          <ul class="shipping-methods">
            {options.map((option) => (
              <li key={option.id}>
                <input
                  type="radio"
                  name={name}
                  id={`${name}-${option.id}`}
                  value={option.id}
                  checked={selected?.id === option.id}
                  onChange={() => setShippingMethod(option.id)}
                />
                <label for={`${name}-${option.id}`}>
                  {option.name} (Entrega em {option.days} dias úteis): <Price value={option.cost} />
                </label>
              </li>
            ))}
          </ul>
          <p class="shipping-destination">
            Entrega para{' '}
            <strong>
              {address && `${address}, `}
              {formatCep(cep)}
            </strong>
            .
          </p>
        </>
      ) : (
        <p style="margin:0 0 6px">Informe seu CEP para calcular o frete.</p>
      )}
      <button
        type="button"
        class="link-btn"
        aria-expanded={hasQuote ? toggled : !toggled}
        onClick={() => setToggled(!toggled)}
      >
        {hasQuote ? 'Mudar endereço' : 'Calcular frete'}
      </button>
      {/* Sem cotação o campo começa aberto; com cotação, fechado. */}
      <div class={hasQuote === toggled ? 'shipping-calc is-open' : 'shipping-calc'}>
        <input
          ref={input}
          type="text"
          inputMode="numeric"
          placeholder="CEP"
          aria-label="CEP"
          aria-invalid={invalid}
          style={invalid ? 'border-color:#e2401c' : undefined}
          value={draft}
          onInput={(event) => {
            setDraft(formatCep(event.currentTarget.value));
            setInvalid(false);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            void calculate();
          }}
        />
        <button type="button" disabled={busy} onClick={() => void calculate()}>
          {busy ? '...' : 'Atualizar'}
        </button>
      </div>
    </>
  );
}
