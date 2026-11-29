import { useEffect, useRef, useState } from 'preact/hooks';
import { AddressFields } from '@/components/checkout/AddressFields';
import { Icon } from '@/components/ui/Icon';
import { Notice } from '@/components/ui/Notice';
import { BRAZILIAN_STATES } from '@/domain/address/address';
import {
  applyCep,
  emptyAddress,
  isAddressFilled,
  validateAddress,
  type Address,
  type AddressKind,
  type FormError,
} from '@/domain/checkout/form';
import { customerService } from '@/services';
import type { SavedAddresses } from '@/services/contracts';
import { SectionHead } from './SectionHead';

const TITLES: Record<AddressKind, string> = {
  billing: 'Endereço de cobrança',
  shipping: 'Endereço de entrega',
};

const stateName = (code: string) => BRAZILIAN_STATES.find(([c]) => c === code)?.[1] ?? code;

function AddressView({ address }: { address: Address }) {
  return (
    <address class="address-lines">
      <strong>
        {address.firstName} {address.lastName}
      </strong>
      <span>
        {address.address1}
        {address.address2 && `, ${address.address2}`}
      </span>
      <span>
        {address.city} - {stateName(address.state)}
      </span>
      <span>CEP {address.postcode}</span>
      {address.phone && <span>{address.phone}</span>}
      {address.email && <span>{address.email}</span>}
    </address>
  );
}

interface CardProps {
  kind: AddressKind;
  value: Address;
  /** Endereço de cobrança, oferecido como atalho ao preencher o de entrega. */
  copyFrom?: Address;
  onSave: (address: Address) => Promise<void>;
}

function AddressCard({ kind, value, copyFrom, onSave }: CardProps) {
  const filled = isAddressFilled(value);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [errors, setErrors] = useState<FormError[]>([]);
  const [saving, setSaving] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const open = () => {
    setDraft(filled ? value : emptyAddress());
    setErrors([]);
    setEditing(true);
  };

  /* Ao abrir, o foco vai para o primeiro campo, para quem usa teclado ou leitor de tela. */
  useEffect(() => {
    if (editing) form.current?.querySelector<HTMLInputElement>('input')?.focus();
  }, [editing]);

  const submit = async (event: Event) => {
    event.preventDefault();
    const found = validateAddress(kind, draft);
    setErrors(found);
    if (found.length) {
      const first = found.find((e) => e.field)?.field;
      if (first) form.current?.querySelector<HTMLElement>(`#${first.replace('.', '-')}`)?.focus();
      return;
    }
    setSaving(true);
    await onSave(draft);
    setSaving(false);
    setEditing(false);
  };

  return (
    <section
      class={editing ? 'address-card is-editing' : 'address-card'}
      aria-labelledby={`${kind}-title`}
    >
      <header class="account-card__head">
        <h3 id={`${kind}-title`}>
          <Icon name={kind === 'billing' ? 'user' : 'pin'} /> {TITLES[kind]}
        </h3>
        {!editing && (
          <button type="button" class="account-link" onClick={open}>
            <Icon name="edit" /> {filled ? 'Editar' : 'Adicionar'}
            <span class="screen-reader-text"> {TITLES[kind].toLowerCase()}</span>
          </button>
        )}
      </header>

      {!editing &&
        (filled ? (
          <AddressView address={value} />
        ) : (
          <p class="account-muted">
            Você ainda não cadastrou este endereço. Ele preenche o checkout automaticamente.
          </p>
        ))}

      {editing && (
        <form ref={form} class="address-form" noValidate onSubmit={(event) => void submit(event)}>
          {copyFrom && isAddressFilled(copyFrom) && (
            <button
              type="button"
              class="account-link address-form__copy"
              onClick={() => setDraft({ ...copyFrom, email: '' })}
            >
              Usar o mesmo endereço de cobrança
            </button>
          )}
          {errors.length > 0 && (
            <Notice type="error">
              Confira {errors.length === 1 ? 'o campo destacado' : 'os campos destacados'}:{' '}
              {errors.map((e) => e.subject).join(', ')}.
            </Notice>
          )}
          <AddressFields
            kind={kind}
            value={draft}
            errors={errors}
            onChange={(changes) => setDraft((current) => ({ ...current, ...changes }))}
            onCepResolved={(_, address) => {
              if (address) setDraft((current) => applyCep(current, address));
            }}
          />
          <div class="form-actions">
            <button class="btn btn--solid" type="submit" disabled={saving}>
              {saving ? 'Salvando…' : 'Salvar endereço'}
            </button>
            <button type="button" class="link-btn" onClick={() => setEditing(false)}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export function AddressTab() {
  const [saved, setSaved] = useState<SavedAddresses | null | undefined>(undefined);
  const [message, setMessage] = useState('');
  useEffect(() => {
    void customerService.getAddresses().then(setSaved);
  }, []);
  /* O aviso de "salvo" some sozinho depois de alguns segundos. */
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  if (saved === undefined) {
    return (
      <>
        <SectionHead title="Endereços" />
        <div class="account-skeleton" aria-busy="true" aria-label="Carregando endereços" />
      </>
    );
  }

  const current: SavedAddresses = {
    billing: saved?.billing ?? emptyAddress(),
    shipping: saved?.shipping ?? emptyAddress(),
  };

  const save = (kind: AddressKind) => async (address: Address) => {
    const next = { ...current, [kind]: address };
    await customerService.saveAddresses(next);
    setSaved(next);
    setMessage(`${TITLES[kind]} salvo.`);
  };

  return (
    <>
      <SectionHead
        title="Endereços"
        text="Usados para preencher o checkout automaticamente. Você pode alterá-los quando quiser."
      />
      <p class="account-toast" role="status" aria-live="polite">
        {message && (
          <>
            <Icon name="check" /> {message}
          </>
        )}
      </p>
      <div class="address-grid">
        <AddressCard kind="billing" value={current.billing} onSave={save('billing')} />
        <AddressCard
          kind="shipping"
          value={current.shipping}
          copyFrom={current.billing}
          onSave={save('shipping')}
        />
      </div>
    </>
  );
}
