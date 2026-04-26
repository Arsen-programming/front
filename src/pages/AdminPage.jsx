import { useEffect, useState } from "react";

import { api } from "../api";
import StatusBadge from "../components/StatusBadge";
import { formatPrice } from "../utils/formatters";

const adminTabs = [
  { id: "overview", key: "overview" },
  { id: "users", key: "users" },
  { id: "hotels", key: "hotels" },
  { id: "rooms", key: "roomsAdmin" },
  { id: "bookings", key: "bookingsAdmin" }
];

const blankHotel = { name: "", location: "", description: "", image_url: "" };
const blankRoom = { hotel_id: "", type: "", price: "", availability: true };

export default function AdminPage({ user, onRefreshBookings, t }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState({ overview: null, users: [], hotels: [], rooms: [], bookings: [] });
  const [message, setMessage] = useState("");
  const [hotelDraft, setHotelDraft] = useState(blankHotel);
  const [roomDraft, setRoomDraft] = useState(blankRoom);
  const [editingHotelId, setEditingHotelId] = useState(null);
  const [editingRoomId, setEditingRoomId] = useState(null);

  async function refresh() {
    const [overview, users, hotels, rooms, bookings] = await Promise.all([
      api("/admin/overview"),
      api("/admin/users"),
      api("/admin/hotels"),
      api("/admin/rooms"),
      api("/admin/bookings")
    ]);
    setData({
      overview,
      users: users.users,
      hotels: hotels.hotels,
      rooms: rooms.rooms,
      bookings: bookings.bookings
    });
  }

  useEffect(() => {
    if (user?.role === "admin") {
      refresh().catch((error) => setMessage(error.message));
    }
  }, [user]);

  if (user?.role !== "admin") {
    return <section className="panel single-panel">{t.adminOnly}</section>;
  }

  async function handleDelete(path) {
    await api(path, { method: "DELETE" });
    await refresh();
    setMessage(t.recordDeleted);
  }

  async function handleBookingStatus(id, status) {
    await api(`/admin/bookings/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    await Promise.all([refresh(), onRefreshBookings()]);
    setMessage(t.bookingUpdated);
  }

  const pendingBookings = data.bookings.filter((booking) => booking.status === "Pending");
  const approvedBookings = data.bookings.filter((booking) => booking.status === "Approved");
  const rejectedBookings = data.bookings.filter((booking) => booking.status === "Rejected");

  return (
    <section className="panel single-panel">
      <div className="panel-header">
        <h2>{t.adminTitle}</h2>
        <p>{t.adminText}</p>
      </div>

      <div className="subtabs">
        {adminTabs.map((tab) => (
          <button key={tab.id} className={activeTab === tab.id ? "subtab active" : "subtab"} onClick={() => setActiveTab(tab.id)}>
            {t[tab.key]}
          </button>
        ))}
      </div>

      {message && <div className="notice">{message}</div>}

      {activeTab === "overview" && data.overview && (
        <div className="stats-grid">
          <article className="mini-card"><strong>{data.overview.users}</strong><p>{t.singlePanelUsers}</p></article>
          <article className="mini-card"><strong>{data.overview.hotels}</strong><p>{t.singlePanelHotels}</p></article>
          <article className="mini-card"><strong>{data.overview.rooms}</strong><p>{t.singlePanelRooms}</p></article>
          <article className="mini-card"><strong>{data.overview.pending_bookings}</strong><p>{t.singlePanelPending}</p></article>
        </div>
      )}

      {activeTab === "users" && (
        <>
          <form
            className="stack-form compact-form"
            onSubmit={async (event) => {
              event.preventDefault();
              await api("/admin/users", {
                method: "POST",
                body: JSON.stringify(Object.fromEntries(new FormData(event.currentTarget).entries()))
              });
              event.currentTarget.reset();
              await refresh();
              setMessage(t.userCreated);
            }}
          >
            <div className="grid-two">
              <input name="name" placeholder={t.name} required />
              <input name="email" type="email" placeholder={t.email} required />
            </div>
            <div className="grid-two">
              <input name="password" type="password" placeholder={t.password} required />
              <select name="role" defaultValue="user">
                <option value="user">{t.roleUser}</option>
                <option value="admin">{t.roleAdmin}</option>
              </select>
            </div>
            <button className="primary-button" type="submit">{t.createUser}</button>
          </form>
          <div className="stack-list">
            {data.users.map((entry) => (
              <article className="mini-card interactive" key={entry.id}>
                <div className="row-between">
                  <strong>{entry.name}</strong>
                  <span>{entry.role}</span>
                </div>
                <p>{entry.email}</p>
                <div className="action-row">
                  <button className="subtab" onClick={() => api(`/admin/users/${entry.id}`, { method: "PATCH", body: JSON.stringify({ role: "user" }) }).then(() => refresh()).then(() => setMessage(t.userUpdated))}>{t.makeUser}</button>
                  <button className="subtab" onClick={() => api(`/admin/users/${entry.id}`, { method: "PATCH", body: JSON.stringify({ role: "admin" }) }).then(() => refresh()).then(() => setMessage(t.userUpdated))}>{t.makeAdmin}</button>
                  <button className="danger-button" onClick={() => handleDelete(`/admin/users/${entry.id}`)}>{t.delete}</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {activeTab === "hotels" && (
        <>
          <form
            className="stack-form compact-form"
            onSubmit={async (event) => {
              event.preventDefault();
              await api("/admin/hotels", { method: "POST", body: JSON.stringify(hotelDraft) });
              setHotelDraft(blankHotel);
              await refresh();
              setMessage(t.hotelCreated);
            }}
          >
            <div className="grid-two">
              <input value={hotelDraft.name} placeholder={t.hotelsTitle} onChange={(e) => setHotelDraft({ ...hotelDraft, name: e.target.value })} required />
              <input value={hotelDraft.location} placeholder={t.location} onChange={(e) => setHotelDraft({ ...hotelDraft, location: e.target.value })} required />
            </div>
            <input value={hotelDraft.image_url} placeholder={t.imageUrl} onChange={(e) => setHotelDraft({ ...hotelDraft, image_url: e.target.value })} required />
            <textarea rows="4" value={hotelDraft.description} placeholder={t.description} onChange={(e) => setHotelDraft({ ...hotelDraft, description: e.target.value })} required />
            <button className="primary-button" type="submit">{t.createHotel}</button>
          </form>

          <div className="stack-list">
            {data.hotels.map((hotel) => {
              const editing = editingHotelId === hotel.id;
              const draft = editing ? hotelDraft : hotel;
              return (
                <article className="mini-card interactive" key={hotel.id}>
                  {editing ? (
                    <div className="stack-form">
                      <input value={draft.name} onChange={(e) => setHotelDraft({ ...draft, name: e.target.value })} />
                      <input value={draft.location} onChange={(e) => setHotelDraft({ ...draft, location: e.target.value })} />
                      <input value={draft.image_url} onChange={(e) => setHotelDraft({ ...draft, image_url: e.target.value })} />
                      <textarea rows="4" value={draft.description} onChange={(e) => setHotelDraft({ ...draft, description: e.target.value })} />
                    </div>
                  ) : (
                    <>
                      <div className="row-between">
                        <strong>{hotel.name}</strong>
                        <span>{hotel.location}</span>
                      </div>
                      <p>{hotel.description}</p>
                    </>
                  )}
                  <div className="action-row">
                    {editing ? (
                      <>
                        <button className="secondary-button" onClick={async () => {
                          await api(`/admin/hotels/${hotel.id}`, { method: "PUT", body: JSON.stringify(hotelDraft) });
                          setEditingHotelId(null);
                          setHotelDraft(blankHotel);
                          await refresh();
                          setMessage(t.hotelUpdated);
                        }}>{t.save}</button>
                        <button className="subtab" onClick={() => { setEditingHotelId(null); setHotelDraft(blankHotel); }}>{t.cancel}</button>
                      </>
                    ) : (
                      <button className="subtab" onClick={() => { setEditingHotelId(hotel.id); setHotelDraft({ ...hotel }); }}>{t.edit}</button>
                    )}
                    <button className="danger-button" onClick={() => handleDelete(`/admin/hotels/${hotel.id}`)}>{t.delete}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {activeTab === "rooms" && (
        <>
          <form
            className="stack-form compact-form"
            onSubmit={async (event) => {
              event.preventDefault();
              await api("/admin/rooms", {
                method: "POST",
                body: JSON.stringify({
                  hotel_id: Number(roomDraft.hotel_id),
                  type: roomDraft.type,
                  price: Number(roomDraft.price),
                  availability: roomDraft.availability
                })
              });
              setRoomDraft(blankRoom);
              await refresh();
              setMessage(t.roomCreated);
            }}
          >
            <div className="grid-two">
              <select value={roomDraft.hotel_id} onChange={(e) => setRoomDraft({ ...roomDraft, hotel_id: e.target.value })} required>
                <option value="" disabled>{t.hotelsTitle}</option>
                {data.hotels.map((hotel) => <option key={hotel.id} value={hotel.id}>{hotel.name}</option>)}
              </select>
              <input value={roomDraft.type} placeholder={t.roomType} onChange={(e) => setRoomDraft({ ...roomDraft, type: e.target.value })} required />
            </div>
            <div className="grid-two">
              <input value={roomDraft.price} type="number" min="0" placeholder={t.roomPrice} onChange={(e) => setRoomDraft({ ...roomDraft, price: e.target.value })} required />
              <label className="checkbox-line">
                <input type="checkbox" checked={roomDraft.availability} onChange={(e) => setRoomDraft({ ...roomDraft, availability: e.target.checked })} />
                {t.roomStatus}
              </label>
            </div>
            <button className="primary-button" type="submit">{t.createRoom}</button>
          </form>

          <div className="stack-list">
            {data.rooms.map((room) => {
              const editing = editingRoomId === room.id;
              const draft = editing ? roomDraft : room;
              return (
                <article className="mini-card interactive" key={room.id}>
                  {editing ? (
                    <div className="stack-form">
                      <select value={draft.hotel_id} onChange={(e) => setRoomDraft({ ...draft, hotel_id: Number(e.target.value) })}>
                        {data.hotels.map((hotel) => <option key={hotel.id} value={hotel.id}>{hotel.name}</option>)}
                      </select>
                      <input value={draft.type} onChange={(e) => setRoomDraft({ ...draft, type: e.target.value })} />
                      <input value={draft.price} type="number" min="0" onChange={(e) => setRoomDraft({ ...draft, price: e.target.value })} />
                      <label className="checkbox-line">
                        <input type="checkbox" checked={Boolean(draft.availability)} onChange={(e) => setRoomDraft({ ...draft, availability: e.target.checked })} />
                        {t.roomStatus}
                      </label>
                    </div>
                  ) : (
                    <>
                      <div className="row-between">
                        <strong>{room.hotel_name} • {room.type}</strong>
                        <span>{formatPrice(room.price)}</span>
                      </div>
                      <p>{room.availability ? t.available : t.unavailable}</p>
                    </>
                  )}
                  <div className="action-row">
                    {editing ? (
                      <>
                        <button className="secondary-button" onClick={async () => {
                          await api(`/admin/rooms/${room.id}`, {
                            method: "PUT",
                            body: JSON.stringify({
                              hotel_id: Number(roomDraft.hotel_id),
                              type: roomDraft.type,
                              price: Number(roomDraft.price),
                              availability: roomDraft.availability
                            })
                          });
                          setEditingRoomId(null);
                          setRoomDraft(blankRoom);
                          await refresh();
                          setMessage(t.roomUpdated);
                        }}>{t.save}</button>
                        <button className="subtab" onClick={() => { setEditingRoomId(null); setRoomDraft(blankRoom); }}>{t.cancel}</button>
                      </>
                    ) : (
                      <button className="subtab" onClick={() => { setEditingRoomId(room.id); setRoomDraft({ ...room, hotel_id: room.hotel_id, price: room.price, availability: room.availability }); }}>{t.edit}</button>
                    )}
                    <button className="danger-button" onClick={() => handleDelete(`/admin/rooms/${room.id}`)}>{t.delete}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {activeTab === "bookings" && (
        <div className="booking-columns">
          <section className="booking-group">
            <div className="section-split">
              <h3>{t.pendingBookings}</h3>
              <span>{pendingBookings.length}</span>
            </div>
            <div className="stack-list">
              {pendingBookings.map((booking) => (
                <article className="mini-card interactive" key={booking.id}>
                  <div className="row-between">
                    <strong>{booking.hotel_name} • {booking.room_type}</strong>
                    <StatusBadge status={booking.status} t={t} />
                  </div>
                  <p>{booking.user_name} ({booking.user_email})</p>
                  <p>{booking.check_in} → {booking.check_out}</p>
                  <div className="action-row">
                    <button className="secondary-button" onClick={() => handleBookingStatus(booking.id, "Approved")}>{t.approve}</button>
                    <button className="danger-button" onClick={() => handleBookingStatus(booking.id, "Rejected")}>{t.reject}</button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="booking-group">
            <div className="section-split">
              <h3>{t.approvedBookings}</h3>
              <span>{approvedBookings.length}</span>
            </div>
            <div className="stack-list">
              {approvedBookings.map((booking) => (
                <article className="mini-card interactive" key={booking.id}>
                  <div className="row-between">
                    <strong>{booking.hotel_name} • {booking.room_type}</strong>
                    <StatusBadge status={booking.status} t={t} />
                  </div>
                  <p>{booking.user_name} ({booking.user_email})</p>
                  <p>{booking.check_in} → {booking.check_out}</p>
                  <div className="action-row">
                    <button className="subtab" onClick={() => handleBookingStatus(booking.id, "Pending")}>{t.pending}</button>
                    <button className="danger-button" onClick={() => handleBookingStatus(booking.id, "Rejected")}>{t.reject}</button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="booking-group">
            <div className="section-split">
              <h3>{t.rejectedBookings}</h3>
              <span>{rejectedBookings.length}</span>
            </div>
            <div className="stack-list">
              {rejectedBookings.map((booking) => (
                <article className="mini-card interactive" key={booking.id}>
                  <div className="row-between">
                    <strong>{booking.hotel_name} • {booking.room_type}</strong>
                    <StatusBadge status={booking.status} t={t} />
                  </div>
                  <p>{booking.user_name} ({booking.user_email})</p>
                  <p>{booking.check_in} → {booking.check_out}</p>
                  <div className="action-row">
                    <button className="subtab" onClick={() => handleBookingStatus(booking.id, "Pending")}>{t.pending}</button>
                    <button className="secondary-button" onClick={() => handleBookingStatus(booking.id, "Approved")}>{t.approve}</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
