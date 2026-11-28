import { useState } from 'preact/hooks';
import { STORE } from '@/config/store';
import { isValidEmail } from '@/lib/validation';
import { whatsappUrl } from '@/lib/whatsapp';

const FIELDS = [
  { key: 'name', label: 'Nome', placeholder: 'Nome *', type: 'text' },
  { key: 'email', label: 'Email', placeholder: 'Email *', type: 'email' },
  { key: 'message', label: 'Mensagem', placeholder: 'Mensagem *', type: 'textarea' },
] as const;

type Key = (typeof FIELDS)[number]['key'];
const EMPTY: Record<Key, string> = { name: '', email: '', message: '' };

/** Sem servidor de e-mail: a mensagem segue pelo WhatsApp da loja. */
export function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [invalid, setInvalid] = useState<Key[]>([]);
  const [sent, setSent] = useState(false);

  const submit = (event: Event) => {
    event.preventDefault();
    const wrong = FIELDS.map((field) => field.key).filter((key) => {
      const value = values[key].trim();
      return !value || (key === 'email' && !isValidEmail(value));
    });
    setInvalid(wrong);
    if (wrong.length) return;

    const message = `Olá, *Brasileirice*! Meu nome é ${values.name.trim()} (${values.email.trim()}).\n\n${values.message.trim()}`;
    window.open(whatsappUrl(STORE.whatsapp.number, message), '_blank', 'noopener');
    setValues(EMPTY);
    setSent(true);
  };

  return (
    <form class="contact-form reveal" noValidate onSubmit={submit}>
      {FIELDS.map((field) => {
        const id = `contact-${field.key}`;
        const hasError = invalid.includes(field.key);
        const props = {
          id,
          name: field.key,
          placeholder: field.placeholder,
          required: true,
          'aria-invalid': hasError,
          value: values[field.key],
          onInput: (event: Event) => {
            const { value } = event.currentTarget as HTMLInputElement;
            setValues((current) => ({ ...current, [field.key]: value }));
          },
        };
        return (
          <div key={field.key} class={hasError ? 'form-field has-error' : 'form-field'}>
            <label class="screen-reader-text" for={id}>
              {field.label}
            </label>
            {field.type === 'textarea' ? (
              <textarea {...props} />
            ) : (
              <input {...props} type={field.type} list={undefined} />
            )}
            <span class="field-error">
              {field.key === 'email' && values.email.trim()
                ? 'Informe um e-mail válido'
                : 'Campo obrigatório'}
            </span>
          </div>
        );
      })}
      <button type="submit">Enviar</button>
      <p class={sent ? 'form-success is-visible' : 'form-success'} role="status">
        Obrigado! Sua mensagem foi preparada no WhatsApp — é só tocar em enviar.
      </p>
    </form>
  );
}
