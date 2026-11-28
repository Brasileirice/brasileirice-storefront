/** Minúsculas e sem acentos, para comparação. */
export const normalizeText = (value: string | null | undefined) =>
  (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const stripHtml = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Divide o texto em volta do trecho encontrado, para destacar resultados de busca. */
export const splitMatch = (text: string, query: string): [string, string, string] => {
  const needle = normalizeText(query).trim();
  const start = needle ? normalizeText(text).indexOf(needle) : -1;
  if (start < 0) return [text, '', ''];
  const end = start + needle.length;
  return [text.slice(0, start), text.slice(start, end), text.slice(end)];
};
