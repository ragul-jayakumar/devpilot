
import { useEffect, useState } from 'react'

type Project = {
  id: number
  name: string
  description: string
  status: string
  issueCount: number
  technologies: string
  githubUrl: string | null
}

type Issue = {
  id: number
  title: string
  description: string
  status: string
  priority: string
  createdAt: string
}

type Props = {
  project: Project
  onBack: () => void
  onOpenIssues: () => void
}

function ProjectDetailsPage({ project, onBack, onOpenIssues }: Props) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')

    fetch(`http://localhost:8080/api/issues/project/${project.id}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load project issues')
        }
        return response.json()
      })
      .then(data => setIssues(data))
      .catch(() => setError('Could not load issues for this project.'))
      .finally(() => setLoading(false))
  }, [project.id])

  return (
    <div className="project-details-page">
      <button className="project-details-back" onClick={onBack}>
        ← Back to Projects
      </button>

      <div className="project-details-header">
        <div>
          <p className="projects-eyebrow">PROJECT OVERVIEW</p>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
        </div>

        <span className="project-details-status">
          {project.status}
        </span>
      </div>

      <div className="project-details-grid">
        <div className="project-details-card">
          <span>Issues</span>
          <strong>{project.issueCount}</strong>
        </div>

        <div className="project-details-card">
          <span>Status</span>
          <strong>{project.status}</strong>
        </div>

        <div className="project-details-card">
          <span>Technologies</span>
          <strong>{project.technologies || 'Not specified'}</strong>
        </div>

        <div className="project-details-card">
          <span>GitHub Repository</span>
          {project.githubUrl ? (
            <a href={project.githubUrl} target="_blank" rel="noreferrer">
              Open Repository ↗
            </a>
          ) : (
            <strong>Not connected</strong>
          )}
        </div>
      </div>

      <section className="project-details-section">
        <div className="project-details-section-header">
          <div>
            <p className="projects-eyebrow">PROJECT TRACKING</p>
            <h2>Recent Issues</h2>
          </div>

          <button onClick={onOpenIssues}>
            Manage Issues →
          </button>
        </div>

        {loading ? (
          <p>Loading issues...</p>
        ) : error ? (
          <p>{error}</p>
        ) : issues.length === 0 ? (
          <p>No issues have been created for this project yet.</p>
        ) : (
          <div className="project-details-issue-list">
            {issues.map(issue => (
              <div className="project-details-issue-row" key={issue.id}>
                <div>
                  <strong>{issue.title}</strong>
                  <p>{issue.description || 'No description provided'}</p>
                </div>

                <div className="project-details-issue-tags">
                  <span>{issue.status}</span>
                  <span>{issue.priority}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default ProjectDetailsPage
