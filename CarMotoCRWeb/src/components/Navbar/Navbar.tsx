import "./Navbar.css";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h2>CarMotoCR</h2>
        </div>
        <ul className="navbar-menu">
          <li className="navbar-item">
            <a href="#vehicles" className="navbar-link">
              Nuevos
            </a>
          </li>
          <li className="navbar-item">
            <a href="#services" className="navbar-link">
              Usados
            </a>
          </li>
          <li className="navbar-item">
            <a href="#about" className="navbar-link">
              Leasing
            </a>
          </li>
          <li className="navbar-item">
            <a href="#contact" className="navbar-link">
              Electricos
            </a>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
