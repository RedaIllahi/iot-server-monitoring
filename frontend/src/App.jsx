import { useEffect, useState } from "react";

const API_URL = "http://localhost:8000/api/telemetry";

export default function App() {
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({
    temperature: 22.5,
    humidity: 52.0,
    smoke_detected: false,
    door_open: false,
  });

  const fetchData = async () => {
    try {
      const [resLatest, resHistory] = await Promise.all([
        fetch(`${API_URL}/latest`),
        fetch(`${API_URL}/history`),
      ]);
      if (!resLatest.ok || !resHistory.ok) throw new Error("Server error");
      setLatest(await resLatest.json());
      setHistory(await resHistory.json());
      setErrorMsg("");
    } catch (err) {
      setErrorMsg("Tidak dapat terhubung ke Backend Python (pastikan uvicorn berjalan di port 8000).");
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          temperature: Number(form.temperature),
          humidity: Number(form.humidity),
          smoke_detected: form.smoke_detected,
          door_open: form.door_open,
        }),
      });
      fetchData();
    } catch (err) {
      setErrorMsg("Gagal mengirim data simulasi ke backend.");
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "2rem auto", fontFamily: "system-ui, sans-serif", padding: "0 1rem", color: "#1e293b" }}>
      <header style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.75rem" }}>Monitoring Lingkungan Ruang Server</h1>
        <p style={{ margin: "0.25rem 0 0", color: "#64748b" }}>
          Dashboard IoT Real-Time (Ambang Batas ASHRAE: Suhu ≤ 27°C, RH ≤ 65%)
        </p>
      </header>

      {errorMsg && (
        <div style={{ padding: "0.75rem 1rem", background: "#fef2f2", border: "1px solid #ef4444", color: "#b91c1c", borderRadius: 8, marginBottom: "1rem" }}>
          {errorMsg}
        </div>
      )}

      {latest && (
        <div
          style={{
            padding: "1.25rem",
            borderRadius: 12,
            marginBottom: "1.5rem",
            background: latest.alert ? "#fef2f2" : "#f0fdf4",
            border: `2px solid ${latest.alert ? "#dc2626" : "#16a34a"}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
            <strong style={{ fontSize: "1.1rem", color: latest.alert ? "#dc2626" : "#15803d" }}>
              STATUS: {latest.alert ? "ALERT / DARURAT" : "NORMAL"}
            </strong>
            <span style={{ fontSize: "0.85rem", color: "#475569" }}>Pembaruan terakhir: {latest.timestamp}</span>
          </div>

          {latest.alert && (
            <ul style={{ margin: "0.75rem 0", color: "#991b1b", fontWeight: 500 }}>
              {latest.alert_reasons.map((r, idx) => (
                <li key={idx}>{r}</li>
              ))}
            </ul>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", marginTop: "1rem" }}>
            <div style={{ background: "#fff", padding: "0.75rem", borderRadius: 8, border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Suhu Ruangan</div>
              <div style={{ fontSize: "1.4rem", fontWeight: "bold", color: latest.temperature > 27 ? "#dc2626" : "#0f172a" }}>
                {latest.temperature} °C
              </div>
            </div>
            <div style={{ background: "#fff", padding: "0.75rem", borderRadius: 8, border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Kelembaban (RH)</div>
              <div style={{ fontSize: "1.4rem", fontWeight: "bold", color: latest.humidity > 65 ? "#dc2626" : "#0f172a" }}>
                {latest.humidity} %
              </div>
            </div>
            <div style={{ background: "#fff", padding: "0.75rem", borderRadius: 8, border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Sensor Asap (MQ-2)</div>
              <div style={{ fontSize: "1.4rem", fontWeight: "bold", color: latest.smoke_detected ? "#dc2626" : "#15803d" }}>
                {latest.smoke_detected ? "TERDETEKSI" : "Aman"}
              </div>
            </div>
            <div style={{ background: "#fff", padding: "0.75rem", borderRadius: 8, border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Status Pintu</div>
              <div style={{ fontSize: "1.4rem", fontWeight: "bold", color: latest.door_open ? "#d97706" : "#0f172a" }}>
                {latest.door_open ? "Terbuka" : "Tertutup"}
              </div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginBottom: "2rem", padding: "1.25rem", background: "#fff", border: "1px solid #cbd5e1", borderRadius: 12 }}>
        <h3 style={{ marginTop: 0, marginBottom: "1rem" }}>Simulasi Pengiriman Data Sensor (ESP32)</h3>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
          <label style={{ display: "flex", flexDirection: "column", fontSize: "0.85rem", gap: "0.25rem" }}>
            Suhu (°C)
            <input
              type="number"
              step="0.1"
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value })}
              style={{ padding: "0.4rem", borderRadius: 6, border: "1px solid #94a3b8", width: 100 }}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", fontSize: "0.85rem", gap: "0.25rem" }}>
            Kelembaban (%)
            <input
              type="number"
              step="0.1"
              value={form.humidity}
              onChange={(e) => setForm({ ...form, humidity: e.target.value })}
              style={{ padding: "0.4rem", borderRadius: 6, border: "1px solid #94a3b8", width: 100 }}
            />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.9rem", marginTop: "1rem" }}>
            <input
              type="checkbox"
              checked={form.smoke_detected}
              onChange={(e) => setForm({ ...form, smoke_detected: e.target.checked })}
            />
            Asap Terdeteksi
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.9rem", marginTop: "1rem" }}>
            <input
              type="checkbox"
              checked={form.door_open}
              onChange={(e) => setForm({ ...form, door_open: e.target.checked })}
            />
            Pintu Terbuka
          </label>
          <button
            type="submit"
            style={{
              marginTop: "1rem",
              padding: "0.5rem 1rem",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Kirim Data Telemetry
          </button>
        </div>
      </form>

      <div style={{ background: "#fff", border: "1px solid #cbd5e1", borderRadius: 12, overflow: "hidden" }}>
        <h3 style={{ margin: 0, padding: "1rem 1.25rem", borderBottom: "1px solid #e2e8f0" }}>Riwayat Log Sensor</h3>
        <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse", fontSize: "0.9rem" }}>
          <thead>
            <tr style={{ background: "#f1f5f9", textAlign: "left" }}>
              <th>Waktu</th>
              <th>Suhu</th>
              <th>Kelembaban</th>
              <th>Asap</th>
              <th>Pintu</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", color: "#64748b", padding: "1.5rem" }}>
                  Belum ada data masuk. Gunakan form simulasi di atas atau kirim POST ke /api/telemetry.
                </td>
              </tr>
            ) : (
              history.map((item, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #e2e8f0" }}>
                  <td>{item.timestamp}</td>
                  <td>{item.temperature} °C</td>
                  <td>{item.humidity} %</td>
                  <td>{item.smoke_detected ? "Ya" : "Tidak"}</td>
                  <td>{item.door_open ? "Terbuka" : "Tertutup"}</td>
                  <td style={{ fontWeight: "bold", color: item.alert ? "#dc2626" : "#16a34a" }}>
                    {item.alert ? "ALERT" : "Normal"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
