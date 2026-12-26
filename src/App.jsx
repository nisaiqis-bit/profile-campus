import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import AnnouncementCard from "./components/AnnouncementCard";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/announcements";

function App() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [tittle, setTittle] = useState("");
  const [date, setDate] = useState("");
  const [summary, setSummary] = useState("");
  const [editingId, setEditingId] = useState(null);

  // READ
  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Server membalas status ${response.status}`);
      }

      const data = await response.json();
      // Mendukung format [..] maupun { data: [..] }
      const list = Array.isArray(data) ? data : data.data;

      if (!Array.isArray(list)) {
        throw new Error("Format data dari API bukan array");
      }

      setAnnouncements(list);
      setError("");
    } catch (err) {
      console.error("Gagal mengambil pengumuman:", err);
      setAnnouncements([]);
      setError(
        "Gagal mengambil data. Pastikan Laravel berjalan (php artisan serve). " +
          err.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const resetForm = () => {
    setTittle("");
    setDate("");
    setSummary("");
    setEditingId(null);
  };

  // CREATE + UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tittle || !date || !summary) {
      setError("Judul, tanggal, dan ringkasan wajib diisi.");
      return;
    }

    const url = editingId ? `${API_URL}/${editingId}` : API_URL;
    const method = editingId ? "PUT" : "POST";

    setSaving(true);
    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ tittle, date, summary }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const detail = body.errors
          ? Object.values(body.errors).flat().join(" ")
          : body.message || `Status ${response.status}`;
        throw new Error(detail);
      }

      resetForm();
      setError("");
      await fetchAnnouncements();
    } catch (err) {
      console.error("Gagal menyimpan pengumuman:", err);
      setError("Gagal menyimpan: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setTittle(item.tittle ?? "");
    setDate(String(item.date).slice(0, 10));
    setSummary(item.summary ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus pengumuman ini?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error(`Status ${response.status}`);
      setError("");
      fetchAnnouncements();
    } catch (err) {
      console.error("Gagal menghapus pengumuman:", err);
      setError("Gagal menghapus: " + err.message);
    }
  };

  return (
    <div className="page">
      <Navbar brandName="Portal Mahasiswa" />

      <header id="beranda" className="hero">
        <h1>Portal Informasi Dinamis</h1>
        <p>Data pengumuman terhubung langsung ke backend Laravel REST API.</p>
      </header>

      <main id="pengumuman" className="container">
        <form onSubmit={handleSubmit} className="form-box">
          <h3>{editingId ? "Edit Pengumuman" : "Tambah Pengumuman Baru"}</h3>
          <input
            type="text"
            placeholder="Judul pengumuman"
            value={tittle}
            onChange={(e) => setTittle(e.target.value)}
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <textarea
            placeholder="Ringkasan pengumuman"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Menyimpan..."
                : editingId
                ? "Perbarui Pengumuman"
                : "Simpan Pengumuman"}
            </button>
            {editingId && (
              <button type="button" className="btn-secondary" onClick={resetForm}>
                Batal
              </button>
            )}
          </div>
        </form>

        {error && <p className="error-box">{error}</p>}

        <h2>Pengumuman Terbaru</h2>

        {loading ? (
          <p>Memuat data...</p>
        ) : announcements.length === 0 && !error ? (
          <p>Belum ada pengumuman.</p>
        ) : (
          <div className="grid">
            {announcements.map((item) => (
              <div key={item.id} className="card-wrapper">
                <AnnouncementCard
                  tittle={item.tittle}
                  date={String(item.date).slice(0, 10)}
                  summary={item.summary}
                />
                <div className="card-actions">
                  <button onClick={() => handleEdit(item)}>Edit</button>
                  <button
                    className="btn-danger"
                    onClick={() => handleDelete(item.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <ContactSection />
      <Footer copyright="© 2026 Praktikum React + Laravel API" />
    </div>
  );
}

export default App;