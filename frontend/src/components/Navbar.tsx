function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="navbar-breadcrumb">
          <span>DevPilot</span>
          <span className="breadcrumb-divider">/</span>
          <strong>Workspace</strong>
        </div>
        <p className="navbar-subtitle">
          Your development workspace
        </p>
      </div>

      <div className="navbar-right">
        <div className="navbar-status">
          <span className="navbar-status-dot"></span>
          All systems operational
        </div>

        <div className="navbar-avatar" title="Developer">
          D
        </div>
      </div>
    </nav>
  )
}

export default Navbar