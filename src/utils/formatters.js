export function formatPrice(value) {
  return `${new Intl.NumberFormat("ru-RU").format(Number(value || 0))} ₸`;
}


export function statusTone(status) {
  if (status === "Approved") return "approved";
  if (status === "Rejected") return "rejected";
  return "pending";
}
