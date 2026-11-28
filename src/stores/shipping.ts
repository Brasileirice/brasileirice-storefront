import { atom, computed, onMount } from 'nanostores';
import { summarizeAddress, type CepAddress } from '@/domain/address/address';
import { cleanCep, selectShipping, type ShippingOption } from '@/domain/shipping/shipping';
import { roundMoney } from '@/lib/money';
import { shippingService } from '@/services';
import { browserStore, STORAGE_PREFIX } from '@/services/storage';
import { $cart, $cartCount } from './cart';

export interface ShippingPreferences {
  cep: string;
  methodId: string;
  /** Resumo do endereço do CEP, só para exibição. */
  address: string;
}

const KEY = 'shipping';
const read = (): ShippingPreferences => ({
  cep: '',
  methodId: 'pac',
  address: '',
  ...browserStore.get<Partial<ShippingPreferences>>(KEY, {}),
});

export const $shippingPrefs = atom<ShippingPreferences>(read());

const save = (changes: Partial<ShippingPreferences>) => {
  const next = { ...$shippingPrefs.get(), ...changes };
  browserStore.set(KEY, next);
  $shippingPrefs.set(next);
};

export const setShippingMethod = (methodId: string) => save({ methodId });

export const setShippingDestination = (cep: string, address: CepAddress | null) =>
  save({ cep: cleanCep(cep), address: summarizeAddress(address) });

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_PREFIX + KEY) $shippingPrefs.set(read());
  });
}

const $options = atom<ShippingOption[]>([]);

/* Recalcula as opções quando o CEP ou a quantidade de peças mudam. */
onMount($options, () => {
  let latest = 0;
  const refresh = async () => {
    const request = ++latest;
    try {
      const options = await shippingService.quote($shippingPrefs.get().cep, $cartCount.get());
      if (request === latest) $options.set(options);
    } catch (error) {
      console.error(error);
      if (request === latest) $options.set([]);
    }
  };
  const stopPrefs = $shippingPrefs.listen((next, previous) => {
    if (next.cep !== previous?.cep) void refresh();
  });
  const stopCount = $cartCount.listen(() => void refresh());
  void refresh();
  return () => {
    stopPrefs();
    stopCount();
  };
});

export const $shipping = computed([$options, $shippingPrefs], (options, prefs) => ({
  ...prefs,
  options,
  selected: selectShipping(options, prefs.methodId),
}));

export const $total = computed([$cart, $shipping], (cart, shipping) =>
  roundMoney(cart.subtotal + (shipping.selected?.cost ?? 0)),
);
