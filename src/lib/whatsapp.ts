export const whatsappUrl = (phone: string, message?: string) => {
  const url = `https://api.whatsapp.com/send?phone=${phone}`;
  return message ? `${url}&text=${encodeURIComponent(message)}` : url;
};
