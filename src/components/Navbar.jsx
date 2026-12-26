function Navbar({ brandName }) {
  return (
    <nav className="navbar">
      <div className="brand">{brandName}</div>
      <ul className="nav-links">
        <li>
          <a href="#beranda">Beranda</a>
        </li>
        <li>
          <a href="#pengumuman">Pengumuman</a>
        </li>
        <li>
          <a href="#kontak">Kontak</a>
        </li>
      </ul>
    </nav>
  );
}


export default Navbar;
