import { useState } from 'preact/hooks';
import { Notice } from '@/components/ui/Notice';
import type { User } from '@/domain/account/account';
import { routes } from '@/lib/routes';
import { isValidEmail } from '@/lib/validation';
import { authService } from '@/services';

interface Props {
  onEnter: (user: User) => void;
}

const required = <span class="required">*</span>;

function ErrorNotice({ message }: { message: string }) {
  if (!message) return null;
  return (
    <Notice type="error">
      <strong>Erro:</strong> {message}
    </Notice>
  );
}

function LoginForm({ onEnter }: Props) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <div>
      <h2>Acessar</h2>
      <ErrorNotice message={error} />
      <form
        class="account-box"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (!identifier.trim() || !password) {
            setError('nome de usuário e senha são obrigatórios.');
            return;
          }
          onEnter(await authService.login(identifier.trim(), password));
        }}
      >
        <p class="field">
          <label for="login-user">Nome de usuário ou endereço de e-mail {required}</label>
          <input
            id="login-user"
            autocomplete="username"
            required
            value={identifier}
            onInput={(event) => setIdentifier(event.currentTarget.value)}
          />
        </p>
        <p class="field">
          <label for="login-password">Senha {required}</label>
          <input
            id="login-password"
            type="password"
            autocomplete="current-password"
            required
            value={password}
            onInput={(event) => setPassword(event.currentTarget.value)}
          />
        </p>
        <label class="remember">
          <input type="checkbox" /> Lembrar-me
        </label>
        <button class="btn btn--solid" type="submit">
          Acessar
        </button>
        <p style="margin:14px 0 0">
          <a href={routes.contact()}>Perdeu sua senha?</a>
        </p>
      </form>
    </div>
  );
}

function RegisterForm({ onEnter }: Props) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  return (
    <div>
      <h2>Cadastre-se</h2>
      <ErrorNotice message={error} />
      <form
        class="account-box"
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (!isValidEmail(email.trim())) {
            setError('informe um endereço de e-mail válido.');
            return;
          }
          onEnter(await authService.register(email.trim()));
        }}
      >
        <p class="field">
          <label for="register-email">Endereço de e-mail {required}</label>
          <input
            id="register-email"
            type="email"
            autocomplete="email"
            required
            value={email}
            onInput={(event) => setEmail(event.currentTarget.value)}
          />
        </p>
        <p style="margin-top:14px">
          Um link para definir uma nova senha será enviado para o seu endereço de e-mail.
        </p>
        <p class="privacy">
          Seus dados pessoais serão usados para apoiar sua experiência em todo este site, para
          gerenciar o acesso a sua conta e para outros fins descritos em nossa{' '}
          <a href={routes.policy('seguranca')}>política de privacidade</a>.
        </p>
        <button class="btn btn--solid" type="submit">
          Cadastre-se
        </button>
      </form>
    </div>
  );
}

/**
 * Só em desenvolvimento: entra com uma conta já preenchida (endereços e pedidos).
 * O import dinâmico fica atrás de `import.meta.env.DEV`, então some do build de produção.
 */
function DemoAccountNotice({ onEnter }: Props) {
  const enter = async () => {
    const [{ loadDemoAccount }, { browserStore }] = await Promise.all([
      import('@/services/local/demo'),
      import('@/services/storage'),
    ]);
    onEnter(loadDemoAccount(browserStore));
  };
  return (
    <Notice>
      <strong>Ambiente de desenvolvimento.</strong> Para ver o perfil preenchido, entre com a conta
      de exemplo (substitui os pedidos e endereços salvos neste navegador).{' '}
      <button type="button" class="link-btn" onClick={() => void enter()}>
        Entrar com conta de exemplo
      </button>
    </Notice>
  );
}

export function AuthForms({ onEnter }: Props) {
  return (
    <>
      {import.meta.env.DEV && <DemoAccountNotice onEnter={onEnter} />}
      <div class="account-grid">
        <LoginForm onEnter={onEnter} />
        <RegisterForm onEnter={onEnter} />
      </div>
    </>
  );
}
