import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '@/components/ui/Icon';
import {
  emptyProfile,
  formatPhone,
  MIN_PASSWORD_LENGTH,
  validatePasswordChange,
  validateProfile,
  type FieldError,
  type Profile,
  type ProfileField,
  type User,
} from '@/domain/account/account';
import { STORE } from '@/config/store';
import { formatDate } from '@/lib/date';
import { whatsappUrl } from '@/lib/whatsapp';
import { authService, customerService } from '@/services';
import { SectionHead } from './SectionHead';

interface Props {
  user: User;
  profile: Profile | null;
  onSaved: (user: User, profile: Profile) => void;
}

const optional = <span class="optional">(opcional)</span>;

/** Campo com rótulo, texto de ajuda e erro ligados por `aria-describedby`. */
function Field({
  id,
  label,
  hint,
  error,
  half,
  children,
}: {
  id: string;
  label: ComponentChildren;
  hint?: string;
  error?: string;
  half?: boolean;
  children: ComponentChildren;
}) {
  return (
    <div class={`field${half ? ' field--half' : ''}${error ? ' has-error' : ''}`}>
      <label for={id}>{label}</label>
      {children}
      {error ? (
        <span class="field-error" id={`${id}-msg`}>
          {error}
        </span>
      ) : (
        hint && (
          <span class="field-hint" id={`${id}-msg`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}

const describedBy = (id: string, has: boolean) => ({
  'aria-describedby': has ? `${id}-msg` : undefined,
});

/** Coloca o foco no primeiro campo com erro, na ordem em que aparecem no formulário. */
const focusFirst = (form: HTMLFormElement | null, errors: FieldError[]) => {
  const first = errors[0];
  if (first) form?.querySelector<HTMLElement>(`#acc-${first.field}`)?.focus();
};

function SavedNote({ text }: { text: string }) {
  return (
    <span class="account-toast" role="status" aria-live="polite">
      {text && (
        <>
          <Icon name="check" /> {text}
        </>
      )}
    </span>
  );
}

/** Mensagem de "salvo" que some sozinha. */
const useFlash = () => {
  const [text, setText] = useState('');
  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(() => setText(''), 4000);
    return () => clearTimeout(timer);
  }, [text]);
  return [text, setText] as const;
};

function PersonalForm({ user, profile, onSaved }: Props) {
  const [data, setData] = useState<Profile>(profile ?? emptyProfile());
  const [email, setEmail] = useState(user.email);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useFlash();
  const form = useRef<HTMLFormElement>(null);

  /* O perfil chega depois da primeira renderização. */
  useEffect(() => {
    if (profile) setData(profile);
  }, [profile]);

  const error = (field: ProfileField) => errors.find((e) => e.field === field)?.message;
  const set = (changes: Partial<Profile>) => setData((current) => ({ ...current, ...changes }));

  const submit = async (event: Event) => {
    event.preventDefault();
    const found = validateProfile(data, email);
    setErrors(found);
    if (found.length) return focusFirst(form.current, found);
    setSaving(true);
    const clean = { ...data, firstName: data.firstName.trim(), lastName: data.lastName.trim() };
    await customerService.saveProfile(clean);
    const nextUser =
      email.trim() === user.email ? user : await authService.updateEmail(email.trim());
    setSaving(false);
    setFlash('Dados atualizados.');
    onSaved(nextUser, clean);
  };

  return (
    <form ref={form} class="account-card" noValidate onSubmit={(event) => void submit(event)}>
      <header class="account-card__head">
        <h3>
          <Icon name="user" /> Dados pessoais
        </h3>
      </header>
      <div class="fields">
        <Field id="acc-firstName" label="Nome" error={error('firstName')} half>
          <input
            id="acc-firstName"
            autocomplete="given-name"
            value={data.firstName}
            aria-invalid={!!error('firstName')}
            {...describedBy('acc-firstName', !!error('firstName'))}
            onInput={(e) => set({ firstName: e.currentTarget.value })}
          />
        </Field>
        <Field id="acc-lastName" label="Sobrenome" error={error('lastName')} half>
          <input
            id="acc-lastName"
            autocomplete="family-name"
            value={data.lastName}
            aria-invalid={!!error('lastName')}
            {...describedBy('acc-lastName', !!error('lastName'))}
            onInput={(e) => set({ lastName: e.currentTarget.value })}
          />
        </Field>
        <Field
          id="acc-email"
          label="E-mail"
          hint="Usado para entrar na conta e receber as atualizações dos pedidos."
          error={error('email')}
        >
          <input
            id="acc-email"
            type="email"
            autocomplete="email"
            value={email}
            aria-invalid={!!error('email')}
            {...describedBy('acc-email', true)}
            onInput={(e) => setEmail(e.currentTarget.value)}
          />
        </Field>
        <Field
          id="acc-phone"
          label={<>Celular / WhatsApp {optional}</>}
          hint="Para avisos de entrega e atendimento."
          error={error('phone')}
          half
        >
          <input
            id="acc-phone"
            type="tel"
            inputMode="tel"
            autocomplete="tel-national"
            placeholder="(18) 99999-0000"
            value={data.phone}
            aria-invalid={!!error('phone')}
            {...describedBy('acc-phone', true)}
            onInput={(e) => {
              const value = formatPhone(e.currentTarget.value);
              e.currentTarget.value = value;
              set({ phone: value });
            }}
          />
        </Field>
        <Field
          id="acc-birthDate"
          label={<>Data de nascimento {optional}</>}
          hint="Para mimos no seu aniversário."
          error={error('birthDate')}
          half
        >
          <input
            id="acc-birthDate"
            type="date"
            autocomplete="bday"
            value={data.birthDate}
            aria-invalid={!!error('birthDate')}
            {...describedBy('acc-birthDate', true)}
            onInput={(e) => set({ birthDate: e.currentTarget.value })}
          />
        </Field>
      </div>
      <label class="check-row">
        <input
          type="checkbox"
          checked={data.newsletter}
          onChange={(e) => set({ newsletter: e.currentTarget.checked })}
        />
        <span>
          Quero receber lançamentos e promoções por e-mail.
          <small>Você pode cancelar quando quiser.</small>
        </span>
      </label>
      <div class="form-actions">
        <button class="btn btn--solid" type="submit" disabled={saving}>
          {saving ? 'Salvando…' : 'Salvar alterações'}
        </button>
        <SavedNote text={flash} />
      </div>
    </form>
  );
}

/**
 * Campo de senha que pode ser mostrado. Os tipos do Preact não aceitam `type` variável
 * entre "text" e "password", então cada caso é escrito por extenso.
 */
function PasswordInput({
  id,
  visible,
  value,
  autocomplete,
  invalid,
  described,
  onValue,
}: {
  id: string;
  visible: boolean;
  value: string;
  autocomplete: 'current-password' | 'new-password';
  invalid: boolean;
  described: boolean;
  onValue: (value: string) => void;
}) {
  const common = {
    id,
    autocomplete,
    value,
    'aria-invalid': invalid,
    ...describedBy(id, described),
    onInput: (e: Event) => onValue((e.currentTarget as HTMLInputElement).value),
  };
  return visible ? <input type="text" {...common} /> : <input type="password" {...common} />;
}

function PasswordForm() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [visible, setVisible] = useState(false);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useFlash();
  const form = useRef<HTMLFormElement>(null);

  const error = (field: ProfileField) => errors.find((e) => e.field === field)?.message;

  const submit = async (event: Event) => {
    event.preventDefault();
    const found = validatePasswordChange(current, next, confirm);
    setErrors(found);
    if (found.length) return focusFirst(form.current, found);
    setSaving(true);
    try {
      await authService.changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      setFlash('Senha alterada.');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Não foi possível alterar.';
      setErrors([{ field: 'currentPassword', message }]);
    }
    setSaving(false);
  };

  return (
    <form ref={form} class="account-card" noValidate onSubmit={(event) => void submit(event)}>
      <header class="account-card__head">
        <h3>
          <Icon name="shield" /> Senha
        </h3>
      </header>
      <div class="fields">
        <Field id="acc-currentPassword" label="Senha atual" error={error('currentPassword')}>
          <PasswordInput
            id="acc-currentPassword"
            visible={visible}
            value={current}
            autocomplete="current-password"
            invalid={!!error('currentPassword')}
            described={!!error('currentPassword')}
            onValue={setCurrent}
          />
        </Field>
        <Field
          id="acc-newPassword"
          label="Nova senha"
          hint={`Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`}
          error={error('newPassword')}
          half
        >
          <PasswordInput
            id="acc-newPassword"
            visible={visible}
            value={next}
            autocomplete="new-password"
            invalid={!!error('newPassword')}
            described={true}
            onValue={setNext}
          />
        </Field>
        <Field id="acc-confirm" label="Confirmar nova senha" error={error('confirm')} half>
          <PasswordInput
            id="acc-confirm"
            visible={visible}
            value={confirm}
            autocomplete="new-password"
            invalid={!!error('confirm')}
            described={!!error('confirm')}
            onValue={setConfirm}
          />
        </Field>
      </div>
      <label class="check-row">
        <input type="checkbox" checked={visible} onChange={() => setVisible(!visible)} />
        <span>Mostrar senhas</span>
      </label>
      <div class="form-actions">
        <button class="btn" type="submit" disabled={saving}>
          {saving ? 'Alterando…' : 'Alterar senha'}
        </button>
        <SavedNote text={flash} />
      </div>
    </form>
  );
}

export function AccountDetails(props: Props) {
  return (
    <>
      <SectionHead
        title="Detalhes da conta"
        text="Mantenha seus dados atualizados para agilizar compras e entregas."
      />
      <PersonalForm {...props} />
      <PasswordForm />
      <section class="account-card account-card--sand" aria-labelledby="privacy-title">
        <header class="account-card__head">
          <h3 id="privacy-title">Privacidade</h3>
        </header>
        <p class="account-muted">
          Cliente desde {formatDate(props.user.since)}. Para baixar ou excluir seus dados, fale com
          a gente — atendemos pela Lei Geral de Proteção de Dados (LGPD).
        </p>
        <a
          class="account-link"
          href={whatsappUrl(
            STORE.whatsapp.number,
            'Olá! Quero falar sobre os dados da minha conta.',
          )}
          target="_blank"
          rel="noopener"
        >
          Falar com o atendimento <Icon name="arrowRight" />
        </a>
      </section>
    </>
  );
}
