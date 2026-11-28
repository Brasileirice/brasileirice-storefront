/** Dados institucionais da loja. Único lugar onde contatos e endereços são escritos. */
export const STORE = {
  name: 'Brasileirice',
  description:
    'Moda praia brasileira com biquínis, maiôs e peças para toda a família. Conforto e autenticidade para praia, piscina e resort.',
  announcement: 'Nova coleção disponível',
  cnpj: '07.946.856/0001-01',
  whatsapp: { number: '5518996094266', label: '(18) 9.9609-4266' },
  phone: { href: 'tel:+551833242484', label: '(18) 3324-2484' },
  email: 'brasileiricemodapraia@hotmail.com',
  address: {
    short: 'R. Ângelo Bertoncine, 455 Centro, Assis',
    full: 'Rua Angelo Bertoncini 455, Centro. Assis-SP',
    postcode: '19800-150',
    mapsUrl: 'https://maps.app.goo.gl/GuHuMBiAYaeJGEm48',
  },
  social: {
    instagram: 'https://www.instagram.com/brasileiricepraia/',
    facebook: 'https://www.facebook.com/brasileiricemodapraia/',
  },
} as const;

export const PAYMENT_METHODS = [
  {
    id: 'Cartão de crédito',
    badges: ['VISA', 'MC', 'ELO'],
    description:
      'Pague com um toque. Após finalizar, enviamos o link de pagamento seguro do Mercado Pago pelo WhatsApp.',
  },
  {
    id: 'Pix',
    badges: [],
    description:
      'Aprovação imediata. A chave Pix e o QR Code são enviados pelo WhatsApp após finalizar o pedido.',
  },
  {
    id: 'Mercado Pago',
    badges: [],
    description: 'Use o saldo da sua conta Mercado Pago, boleto ou parcelamento.',
  },
] as const;
