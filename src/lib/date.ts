export const formatDate = (iso: string) => new Date(iso).toLocaleDateString('pt-BR');

/** "novembro de 2026". */
export const formatMonthYear = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
