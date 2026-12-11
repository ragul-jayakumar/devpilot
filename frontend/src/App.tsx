// Working on project search feature
import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import ProjectCard from './components/ProjectCard'
import AddProjectForm from './components/AddProjectForm'
import AIAssistant from './components/AIAssistant'
import Dashboard from './components/DashBoard'
import GitHubPage from './components/GitHubPage'
import IssuesPage from './components/IssuesPage'
import ProjectDetailsPage from './components/ProjectDetailsPage'
import './App.css'

type Project = {
  id: number
  name: string
  description: string
  status: string
  issueCount: number
  technologies: string
  githubUrl: string | null
}

type View =
  | 'dashboard'
  | 'projects'
  | 'issues'
  | 'github'
  | 'assistant'
  | 'project-details'

function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [activeView, setActiveView] = useState<View>('dashboard')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = () => {
    setIsLoading(true)
    setError('')

    fetch('http://localhost:8080/api/projects')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch projects')
        }

        return response.json()
      })
      .then(data => {
        setProjects(data)
        setIsLoading(false)
      })
      .catch(() => {
        setError('Unable to load projects. Please try again.')
        setIsLoading(false)
      })
  }

  const handleDelete = async (id: number) => {
    const response = await fetch(
      `http://localhost:8080/api/projects/${id}`,
      {
        method: 'DELETE',
      }
    )

    if (!response.ok) {
      throw new Error('Failed to delete project')
    }

    setProjects(prevProjects =>
      prevProjects.filter(project => project.id !== id)
    )
  }

  const handleProjectCreated = (project: Project) => {
    setProjects(prevProjects => [...prevProjects, project])
  }

  const handleUpdate = async (updatedProject: Project) => {
    const response = await fetch(
      `http://localhost:8080/api/projects/${updatedProject.id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedProject),
      }
    )

    if (!response.ok) {
      throw new Error('Failed to update project')
    }

    const data = await response.json()

    setProjects(prevProjects =>
      prevProjects.map(project =>
        project.id === data.id ? data : project
      )
    )
  }

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' ||
      project.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const totalProjects = projects.length

  const inProgressProjects = projects.filter(
    project => project.status === 'In Progress'
  ).length

  const completedProjects = projects.filter(
    project => project.status === 'Completed'
  ).length

  const handleViewDetails = (project: Project) => {
  setSelectedProject(project)
  setActiveView('project-details')
}

  return (
    <div className="app">
      <Navbar />

      <div className="layout">
        <Sidebar
          activeView={activeView}
          onNavigate={setActiveView}
        />

        <main className="main-content">

          {activeView === 'dashboard' ? (

            <Dashboard
              projects={projects}
              isLoading={isLoading}
              error={error}
              onRetry={fetchProjects}
            />

          ) : activeView === 'projects' ? (

  <div className="projects-page">

    {/* Page heading */}
    <div className="projects-page-header">
      <div>
        <span className="projects-eyebrow">WORKSPACE / PROJECTS</span>
        <h1>My Projects</h1>
        <p>Organize, track, and manage your development projects.</p>
      </div>

      <div className="projects-header-count">
        <span className="projects-count-dot"></span>
        {totalProjects} projects
      </div>
    </div>

    {/* Project summary */}
    <div className="project-summary">

      <div className="summary-card">
        <div className="summary-card-top">
          <span>Total Projects</span>
          <span className="summary-card-icon">▦</span>
        </div>
        <p>{totalProjects}</p>
        <small>All your projects</small>
      </div>

      <div className="summary-card">
        <div className="summary-card-top">
          <span>In Progress</span>
          <span className="summary-card-icon blue">◷</span>
        </div>
        <p>{inProgressProjects}</p>
        <small>Currently active</small>
      </div>

      <div className="summary-card">
        <div className="summary-card-top">
          <span>Completed</span>
          <span className="summary-card-icon green">✓</span>
        </div>
        <p>{completedProjects}</p>
        <small>Successfully finished</small>
      </div>

    </div>

    {/* Add project form */}
    <section className="projects-form-section">
      <div className="projects-section-heading">
        <div>
          <h2>Create a project</h2>
          <p>Add a new project to your development workspace.</p>
        </div>
      </div>

      <AddProjectForm
        onProjectCreated={handleProjectCreated}
      />
    </section>

    {/* Project list */}
    <section className="projects-list-section">

      <div className="projects-section-heading">
        <div>
          <h2>Your projects</h2>
          <p>View and manage all your development work.</p>
        </div>

        <span className="projects-result-count">
          {filteredProjects.length} results
        </span>
      </div>

      {/* Search and filters */}
      <div className="project-controls">

        <div className="project-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by project name..."
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={event => setStatusFilter(event.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

      </div>

      {/* Project cards */}
      {isLoading ? (

        <div className="projects-empty-state">
          Loading your projects...
        </div>

      ) : error ? (

        <div className="projects-empty-state">
          <p>{error}</p>
          <button onClick={fetchProjects}>Try Again</button>
        </div>

      ) : filteredProjects.length === 0 ? (

        <div className="projects-empty-state">
          <div className="projects-empty-icon">▦</div>
          <h3>No projects found</h3>
          <p>
            {projects.length === 0
              ? 'Create your first project to get started.'
              : 'Try changing your search or status filter.'}
          </p>
        </div>

      ) : (

        <div className="project-grid">
          {filteredProjects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
              onViewDetails={handleViewDetails}
            />
          ))}
        </div>

      )}

    </section>

  </div>


)

: activeView === 'project-details' && selectedProject ? (
  <ProjectDetailsPage
    project={selectedProject}
    onBack={() => setActiveView('projects')}
    onOpenIssues={() => setActiveView('issues')}
  />
)
: activeView === 'github' ? ( 

            <GitHubPage projects={projects} />

          ) : activeView === 'assistant' ? (

            <AIAssistant projects={projects} />

          ) : (

            <IssuesPage onProjectsChanged={fetchProjects} />

          )}

        </main>
      </div>
    </div>
  )
}

export default App
