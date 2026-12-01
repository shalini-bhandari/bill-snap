function Header({ onLogout }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon">B</div>
        <span>bill<span className="brand-highlight">snap</span></span>
      </div>

      <div className="header-label">
        YOUR PERSONAL EXPENSE ASSISTANT
      </div>

      {onLogout && (
        <button
          type="button"
          className="logout-button"
          onClick={onLogout}
        >
          Log out
        </button>
      )}
    </header>
  );
}

export default Header;
