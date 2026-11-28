import { useState } from 'preact/hooks';
import { Notice } from '@/components/ui/Notice';

export function CouponNotice() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  return (
    <>
      <Notice>
        Tem um cupom?{' '}
        <a
          href="#"
          onClick={(event) => {
            event.preventDefault();
            setOpen(!open);
          }}
        >
          Clique aqui para digitar seu cupom
        </a>
      </Notice>
      <form
        class={open ? 'coupon-box is-open' : 'coupon-box'}
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(
            code.trim() ? `O cupom "${code.trim()}" não existe!` : 'Insira um código de cupom.',
          );
        }}
      >
        <p>Se você tiver um cupom de desconto, aplique abaixo.</p>
        <input
          type="text"
          placeholder="Código do cupom"
          aria-label="Código do cupom"
          value={code}
          onInput={(event) => setCode(event.currentTarget.value)}
        />
        <button class="btn" type="submit">
          Aplicar cupom
        </button>
      </form>
      {message && <Notice type="error">{message}</Notice>}
    </>
  );
}
