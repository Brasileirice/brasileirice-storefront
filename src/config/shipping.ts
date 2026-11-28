import type { ShippingRules } from '@/domain/shipping/shipping';

/**
 * Tabela de frete estimada, saindo de Assis-SP. Os valores-base foram medidos no site
 * original para a Grande São Paulo; as demais regiões usam um multiplicador.
 * O back-end deve substituir esta estimativa por cotações reais.
 */
export const SHIPPING_RULES: ShippingRules = {
  methods: [
    { id: 'pac', name: 'PAC', basePrice: 23.17, baseDays: 8 },
    { id: 'jadlog', name: 'Jadlog Package', basePrice: 23.6, baseDays: 7 },
    { id: 'sedex', name: 'Sedex', basePrice: 26.46, baseDays: 4 },
  ],
  regions: [
    { from: 1000, to: 19999, multiplier: 1.0, extraDays: 0 }, // SP
    { from: 20000, to: 39999, multiplier: 1.28, extraDays: 1 }, // RJ, ES, MG
    { from: 80000, to: 99999, multiplier: 1.25, extraDays: 1 }, // PR, SC, RS
    { from: 70000, to: 79999, multiplier: 1.45, extraDays: 2 }, // Centro-Oeste
    { from: 40000, to: 65999, multiplier: 1.75, extraDays: 3 }, // Nordeste
    { from: 66000, to: 69999, multiplier: 2.05, extraDays: 5 }, // Norte
  ],
  fallback: { multiplier: 1.5, extraDays: 3 },
  extraItemFee: 1.9,
};
