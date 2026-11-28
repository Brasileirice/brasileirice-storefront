export const roundMoney = (value: number) => Math.round(value * 100) / 100;

export const formatAmount = (value: number) =>
  value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatMoney = (value: number) => `R$ ${formatAmount(value)}`;
