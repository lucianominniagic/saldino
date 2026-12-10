export function strumentoLabel(id: string): string {
  switch (id) {
    case "bancaria":
      return "Bancaria";
    case "amex":
      return "Carta Amex";
    case "mastercard":
      return "Carta Mastercard";
    default:
      return id;
  }
}
