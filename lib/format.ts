export const money = (n: number, currency = 'AED') =>
  `${currency} ${n.toLocaleString('en-US', {maximumFractionDigits: 2})}`

export function whatsappLink(number: string | undefined, text: string) {
  if (!number) return null
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
}
