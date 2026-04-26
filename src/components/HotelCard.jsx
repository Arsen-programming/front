import { formatPrice } from "../utils/formatters";

export default function HotelCard({ hotel, active, onSelect }) {
  return (
    <article className={`hotel-card interactive ${active ? "active" : ""}`} onClick={() => onSelect(hotel.id)}>
      <img src={hotel.image_url} alt={hotel.name} />
      <div className="row-between">
        <h3>{hotel.name}</h3>
        <strong>{formatPrice(hotel.min_price)}</strong>
      </div>
      <p className="meta">
        {hotel.location} • {hotel.rating}/5 • {hotel.available_rooms}/{hotel.total_rooms}
      </p>
      <p>{hotel.description}</p>
    </article>
  );
}
