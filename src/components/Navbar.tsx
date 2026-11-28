import { useState } from 'react';
import { NavLink } from 'react-router-dom';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggleMenu = () => setMenuOpen((prev) => !prev);
  const closeMenu = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
  };
  const toggleDropdown = (e: React.MouseEvent) => {
    e.preventDefault();
    setDropdownOpen((prev) => !prev);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link${isActive ? ' active' : ''}`;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm mb-4">
      <div className="container-fluid">
        {/* Brand */}
        <NavLink className="navbar-brand fw-bold" to="/" onClick={closeMenu}>
          🚗 Locadora de Veículos
        </NavLink>

        {/* Toggler mobile */}
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="navbarMain"
          aria-expanded={menuOpen}
          aria-label="Alternar navegação"
          onClick={toggleMenu}
        >
          <span className="navbar-toggler-icon" />
        </button>

        {/* Collapse */}
        <div
          className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`}
          id="navbarMain"
        >
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {/* Início */}
            <li className="nav-item">
              <NavLink className={navLinkClass} to="/" end onClick={closeMenu}>
                Início
              </NavLink>
            </li>

            {/* Dropdown Frota */}
            <li className={`nav-item dropdown${dropdownOpen ? ' show' : ''}`}>
              <a
                className={`nav-link dropdown-toggle${dropdownOpen ? ' show' : ''}`}
                href="#frota"
                role="button"
                aria-expanded={dropdownOpen}
                onClick={toggleDropdown}
              >
                Frota
              </a>
              <ul className={`dropdown-menu${dropdownOpen ? ' show' : ''}`}>
                <li>
                  <NavLink
                    className="dropdown-item"
                    to="/marcas"
                    onClick={closeMenu}
                  >
                    Marcas
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    className="dropdown-item"
                    to="/categorias"
                    onClick={closeMenu}
                  >
                    Categorias
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    className="dropdown-item"
                    to="/modelos"
                    onClick={closeMenu}
                  >
                    Modelos
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    className="dropdown-item"
                    to="/veiculos"
                    onClick={closeMenu}
                  >
                    Veículos
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    className="dropdown-item"
                    to="/manutencoes"
                    onClick={closeMenu}
                  >
                    Manutenções
                  </NavLink>
                </li>
              </ul>
            </li>

            {/* Clientes */}
            <li className="nav-item">
              <NavLink
                className={navLinkClass}
                to="/clientes"
                onClick={closeMenu}
              >
                Clientes
              </NavLink>
            </li>

            {/* Locações */}
            <li className="nav-item">
              <NavLink
                className={navLinkClass}
                to="/locacoes"
                onClick={closeMenu}
              >
                Locações
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
