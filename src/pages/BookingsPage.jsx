import StatusBadge from "../components/StatusBadge";
import { formatPrice } from "../utils/formatters";

export default function BookingsPage({ bookings, t }) {
  return (
    <section className="panel single-panel">
      <div className="panel-header">
        <h2>{t.bookingsTitle}</h2>
        <p>{t.bookingsText}</p>
      </div>
      <div className="stack-list">
        {bookings.map((booking) => (
          <article className="mini-card interactive" key={booking.id}>
            <div className="row-between">
              <strong>{booking.hotel_name} • {booking.room_type}</strong>
              <StatusBadge status={booking.status} t={t} />
            </div>
            <p>{booking.check_in} → {booking.check_out}</p>
            <p>{booking.hotel_location} • {formatPrice(booking.room_price)}</p>
          </article>
        ))}
        {!bookings.length && <div className="empty-card">{t.noBookings}</div>}
      </div>
    </section>
  );
}
