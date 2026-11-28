interface Props {
  value: number;
  min: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
}

/** Quantidade com botões − e +, sempre dentro de `min` e `max`. */
export function QuantityInput({ value, min, max, label, onChange }: Props) {
  const set = (next: number) => onChange(Math.max(min, Math.min(max, Math.trunc(next) || min)));
  return (
    <div class="qty">
      <button type="button" aria-label="Diminuir quantidade" onClick={() => set(value - 1)}>
        -
      </button>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        aria-label={label}
        onChange={(event) => {
          set(event.currentTarget.valueAsNumber);
          /* Reflete o valor limitado mesmo quando o estado não muda. */
          event.currentTarget.value = String(
            Math.max(min, Math.min(max, Math.trunc(event.currentTarget.valueAsNumber) || min)),
          );
        }}
      />
      <button type="button" aria-label="Aumentar quantidade" onClick={() => set(value + 1)}>
        +
      </button>
    </div>
  );
}
