export default function StatusBadge({ status, t }) {
  const map = {
    Pending: t.pending,
    Approved: t.approved,
    Rejected: t.rejected
  };
  const cls = status === "Approved" ? "approved" : status === "Rejected" ? "rejected" : "pending";
  return <span className={`status ${cls}`}>{map[status] || status}</span>;
}
