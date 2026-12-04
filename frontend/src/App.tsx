import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import ProjectCard from './components/ProjectCard'
import AddProjectForm from './components/AddProjectForm'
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

function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    fetchProjects()
  }, [])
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

    const data = await response.json()

    setProjects(prevProjects =>
      prevProjects.map(project =>
        project.id === data.id ? data : project
      )
    )
  }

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

  return (
    <div className="app">
      <Navbar />

      <div className="layout">
        <Sidebar />

        <main className="main-content">
          <h1>DevPilot Dashboard</h1>
          <p>Welcome to your developer workspace.</p>

          <div className="project-summary">
            <div className="summary-card">
              <h3>Total Projects</h3>
              <p>{totalProjects}</p>
            </div>

            <div className="summary-card">
              <h3>In Progress</h3>
              <p>{inProgressProjects}</p>
            </div>

            <div className="summary-card">
              <h3>Completed</h3>
              <p>{completedProjects}</p>
            </div>
          </div>

          <AddProjectForm
            onProjectCreated={handleProjectCreated}
          />

          <div className="project-controls">
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {isLoading ? (
            <p>Loading projects...</p>
          ) : error ? (
            <div>
              <p>{error}</p>
              <button onClick={fetchProjects}>
                Retry
              </button>
            </div>
          ) : (
            <div className="project-grid">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App