import { useEffect, useState } from "react";

import { api } from "../api";
import DateRangePicker from "../components/DateRangePicker";
import HotelCard from "../components/HotelCard";
import { formatPrice } from "../utils/formatters";

const initialFilters = {
  query: "",
  city: "",
  min_price: "",
  max_price: "",
  min_rating: "",
  sort: "rating_desc",
  check_in: "",
  check_out: "",
  available: false
};

export default function HotelsPage({ user, onRefreshBookings, t }) {
  const [filters, setFilters] = useState(initialFilters);
  const [hotels, setHotels] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState(null);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [message, setMessage] = useState("");

  async function loadHotels(nextFilters = filters) {
    const params = new URLSearchParams();
    Object.entries(nextFilters).forEach(([key, value]) => {
      if (value === "" || value === false) return;
      params.set(key, value);
    });
    const data = await api(`/hotels?${params.toString()}`);
    setHotels(data.hotels);
    setSelectedHotelId((current) => current || data.hotels[0]?.id || null);
  }

  async function loadHotelDetails(hotelId) {
    const data = await api(`/hotels/${hotelId}`);
    setSelectedHotel(data);
  }

  useEffect(() => {
    loadHotels().catch((error) => setMessage(error.message));
  }, []);

  useEffect(() => {
    if (selectedHotelId) {
      loadHotelDetails(selectedHotelId).catch((error) => setMessage(error.message));
    }
  }, [selectedHotelId]);

  async function handleSearch(event) {
    event.preventDefault();
    setMessage("");
    await loadHotels(filters);
  }

  async function handleBooking(event, roomId) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api("/bookings", {
        method: "POST",
        body: JSON.stringify({
          room_id: roomId,
          check_in: form.get("check_in"),
          check_out: form.get("check_out")
        })
      });
      setMessage(t.bookingCreated);
      event.currentTarget.reset();
      onRefreshBookings();
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleReview(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await api(`/hotels/${selectedHotelId}/reviews`, {
        method: "POST",
        body: JSON.stringify({
          rating: Number(form.get("rating")),
          comment: form.get("comment")
        })
      });
      setMessage(t.reviewCreated);
      event.currentTarget.reset();
      await Promise.all([loadHotels(), loadHotelDetails(selectedHotelId)]);
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <section className="page-grid">
      <div className="panel">
        <div className="panel-header">
          <h2>{t.filtersTitle}</h2>
          <p>{t.filtersText}</p>
        </div>
        <form className="stack-form" onSubmit={handleSearch}>
          <input placeholder={t.searchPlaceholder} value={filters.query} onChange={(e) => setFilters({ ...filters, query: e.target.value })} />
          <input placeholder={t.cityPlaceholder} value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
          <div className="grid-two">
            <input type="number" min="0" placeholder={t.minPrice} value={filters.min_price} onChange={(e) => setFilters({ ...filters, min_price: e.target.value })} />
            <input type="number" min="0" placeholder={t.maxPrice} value={filters.max_price} onChange={(e) => setFilters({ ...filters, max_price: e.target.value })} />
          </div>
          <DateRangePicker filters={filters} setFilters={setFilters} t={t} />
          <select value={filters.min_rating} onChange={(e) => setFilters({ ...filters, min_rating: e.target.value })}>
            <option value="">{t.minRating}</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="4.5">4.5+</option>
          </select>
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}>
            <option value="rating_desc">{t.ratingHigh}</option>
            <option value="price_asc">{t.priceLow}</option>
            <option value="price_desc">{t.priceHigh}</option>
          </select>
          <label className="checkbox-line">
            <input type="checkbox" checked={filters.available} onChange={(e) => setFilters({ ...filters, available: e.target.checked })} />
            {t.availableOnly}
          </label>
          <button className="primary-button" type="submit">{t.search}</button>
        </form>
        {message && <div className="notice">{message}</div>}
      </div>

      <div className="panel panel-list">
        <div className="panel-header">
          <h2>{t.hotelsTitle}</h2>
          <p>{t.found}: {hotels.length}</p>
        </div>
        <div className="stack-list">
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} active={hotel.id === selectedHotelId} onSelect={setSelectedHotelId} />
          ))}
          {!hotels.length && <div className="empty-card">{t.noHotels}</div>}
        </div>
      </div>

      <div className="panel panel-details">
        {!selectedHotel ? (
          <div className="empty-card">{t.chooseHotel}</div>
        ) : (
          <>
            <img className="detail-cover" src={selectedHotel.hotel.image_url} alt={selectedHotel.hotel.name} />
            <div className="panel-header">
              <h2>{selectedHotel.hotel.name}</h2>
              <p>{selectedHotel.hotel.location} / {selectedHotel.hotel.rating}/5 / {t.reviews}: {selectedHotel.hotel.review_count}</p>
            </div>
            <p>{selectedHotel.hotel.description}</p>

            <section className="subsection">
              <h3>{t.rooms}</h3>
              <div className="stack-list">
                {selectedHotel.rooms.map((room) => (
                  <article className="mini-card" key={room.id}>
                    <div className="row-between">
                      <strong>{room.type}</strong>
                      <strong>{formatPrice(room.price)}</strong>
                    </div>
                    <p>{room.availability ? t.available : t.unavailable}</p>
                    <form className="stack-form" onSubmit={(event) => handleBooking(event, room.id)}>
                      <div className="grid-two">
                        <label className="field-block">
                          <span>{t.checkIn}</span>
                          <input name="check_in" type="date" required />
                        </label>
                        <label className="field-block">
                          <span>{t.checkOut}</span>
                          <input name="check_out" type="date" required />
                        </label>
                      </div>
                      <button className="primary-button" disabled={!room.availability} type="submit">{t.book}</button>
                    </form>
                  </article>
                ))}
              </div>
            </section>

            <section className="subsection">
              <h3>{t.leaveReview}</h3>
              <form className="stack-form" onSubmit={handleReview}>
                <select name="rating" defaultValue="">
                  <option value="" disabled>{t.chooseRating}</option>
                  <option value="5">5</option>
                  <option value="4">4</option>
                  <option value="3">3</option>
                  <option value="2">2</option>
                  <option value="1">1</option>
                </select>
                <textarea name="comment" rows="4" placeholder={t.reviewPlaceholder} required />
                <button className="secondary-button" type="submit">{t.sendReview}</button>
              </form>
            </section>

            <section className="subsection">
              <h3>{t.reviews}</h3>
              <div className="stack-list">
                {selectedHotel.reviews.map((review) => (
                  <article className="mini-card" key={review.id}>
                    <div className="row-between">
                      <strong>{review.user_name}</strong>
                      <span>{review.rating}/5</span>
                    </div>
                    <p>{review.comment}</p>
                  </article>
                ))}
                {!selectedHotel.reviews.length && <div className="empty-card">{t.noReviews}</div>}
              </div>
            </section>
          </>
        )}
      </div>
    </section>
  );
}
