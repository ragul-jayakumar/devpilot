
type View = 'dashboard' | 'projects' | 'issues' | 'github' | 'assistant'

type SidebarProps = {
  activeView: View
  onNavigate: (view: View) => void
}

const menuItems: {
  label: string
  view: View
  icon: string
}[] = [
  { label: 'Dashboard', view: 'dashboard', icon: '▦' },
  { label: 'Projects', view: 'projects', icon: '◫' },
  { label: 'Issues', view: 'issues', icon: '◉' },
  { label: 'GitHub', view: 'github', icon: '⌘' },
  { label: 'AI Assistant', view: 'assistant', icon: '✧' },
]

function Sidebar({ activeView, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="sidebar-logo">D</div>

        <div className="sidebar-brand-text">
          <h3>DevPilot</h3>
          <span>Developer Workspace</span>
        </div>
      </div>

      <div className="sidebar-section-label">
        WORKSPACE
      </div>

      <nav className="sidebar-navigation">
        <ul>
          {menuItems.map(item => (
            <li key={item.view}>
              <button
                className={
                  activeView === item.view
                    ? 'active'
                    : ''
                }
                onClick={() => onNavigate(item.view)}
                aria-current={
                  activeView === item.view
                    ? 'page'
                    : undefined
                }
              >
                <span className="sidebar-menu-icon">
                  {item.icon}
                </span>

                <span>{item.label}</span>

                {activeView === item.view && (
                  <span className="sidebar-active-indicator" />
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-bottom-icon">✦</div>

        <div>
          <strong>DevPilot AI</strong>
          <p>Your intelligent coding companion.</p>
        </div>
      </div>

      <div className="sidebar-footer">
        <span className="sidebar-status-dot" />
        Development Environment
      </div>

    </aside>
  )
}

export default Sidebar
