export function formatSignedNumber(n: number): string {
  const abs = Math.abs(Math.round(n)).toLocaleString('pt-BR');
  if (n > 0) return `+${abs}`;
  if (n < 0) return `-${abs}`;
  return '0';
}

export function formatPriceWin(price: number): string {
  return Math.round(price).toLocaleString('pt-BR');
}
