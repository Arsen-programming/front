export default function DateRangePicker({ filters, setFilters, t }) {
  function applyPreset(daysFromNow, nights) {
    const start = new Date();
    start.setDate(start.getDate() + daysFromNow);
    const end = new Date(start);
    end.setDate(end.getDate() + nights);
    setFilters({
      ...filters,
      check_in: start.toISOString().slice(0, 10),
      check_out: end.toISOString().slice(0, 10)
    });
  }

  return (
    <div className="date-block">
      <div className="grid-two">
        <label className="field-block">
          <span>{t.checkIn}</span>
          <input
            type="date"
            value={filters.check_in}
            onChange={(e) => setFilters({ ...filters, check_in: e.target.value })}
          />
        </label>
        <label className="field-block">
          <span>{t.checkOut}</span>
          <input
            type="date"
            min={filters.check_in || undefined}
            value={filters.check_out}
            onChange={(e) => setFilters({ ...filters, check_out: e.target.value })}
          />
        </label>
      </div>
      <div className="preset-row">
        <button type="button" className="subtab" onClick={() => applyPreset(1, 2)}>{t.presetTonight}</button>
        <button type="button" className="subtab" onClick={() => applyPreset(5, 2)}>{t.presetWeekend}</button>
        <button type="button" className="subtab" onClick={() => applyPreset(2, 7)}>{t.presetWeek}</button>
        <button type="button" className="subtab" onClick={() => setFilters({ ...filters, check_in: "", check_out: "" })}>{t.resetDates}</button>
      </div>
    </div>
  );
}
