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

type DashboardProps = {
  projects: Project[]
  isLoading: boolean
  error: string
  onRetry: () => void
}

type DashboardStats = {
  projectId: number
  repositoryId: number | null
  indexedFiles: number
  totalChunks: number
  chunksWithEmbeddings: number
  indexStatus: string
  lastIndexedAt: string | null
}

function Dashboard({
  projects,
  isLoading,
  error,
  onRetry,
}: DashboardProps) {
  const [githubStats, setGithubStats] =
    useState<DashboardStats | null>(null)

  const [statsLoading, setStatsLoading] = useState(false)
  const [statsError, setStatsError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [isIndexing, setIsIndexing] = useState(false)
  const [indexingMessage, setIndexingMessage] = useState('')

  const devPilotProject = projects.find(
    project => project.name === 'DevPilot'
  )

  useEffect(() => {
    if (!devPilotProject) {
      setGithubStats(null)
      return
    }

    const fetchGithubStats = async () => {
      try {
        setStatsLoading(true)
        setStatsError('')

        const response = await fetch(
          `http://localhost:8080/api/dashboard/stats/${devPilotProject.id}`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch GitHub statistics.')
        }

        const data: DashboardStats = await response.json()
        setGithubStats(data)
      } catch (err) {
        setStatsError(
          err instanceof Error
            ? err.message
            : 'Something went wrong.'
        )
      } finally {
        setStatsLoading(false)
      }
    }

    fetchGithubStats()
  }, [devPilotProject?.id, refreshKey])

  const totalProjects = projects.length

  const inProgressProjects = projects.filter(
    project => project.status === 'In Progress'
  ).length

  const completedProjects = projects.filter(
    project => project.status === 'Completed'
  ).length

  const connectedProjects = projects.filter(
    project => project.githubUrl?.trim()
  ).length

  const totalIssues = projects.reduce(
    (total, project) => total + (project.issueCount || 0),
    0
  )

  const statistics = [
    {
      title: 'Total Projects',
      value: totalProjects,
      icon: '▦',
      description: 'Projects in your workspace',
    },
    {
      title: 'In Progress',
      value: inProgressProjects,
      icon: '◷',
      description: 'Currently being developed',
    },
    {
      title: 'Completed',
      value: completedProjects,
      icon: '✓',
      description: 'Successfully completed',
    },
    {
      title: 'GitHub Connected',
      value: connectedProjects,
      icon: '⌘',
      description: 'Projects linked to GitHub',
    },
    {
      title: 'Total Issues',
      value: totalIssues,
      icon: '◉',
      description: 'Tracked project issues',
    },
  ]

  const formatDate = (date: string | null) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleString()
  }

  const embeddingCoverage =
    githubStats && githubStats.totalChunks > 0
      ? Math.round(
          (githubStats.chunksWithEmbeddings /
            githubStats.totalChunks) * 100
        )
      : 0

  const handleReindex = async () => {
    if (!devPilotProject) return

    try {
      setIsIndexing(true)
      setIndexingMessage('Indexing GitHub repository...')

      const response = await fetch(
        `http://localhost:8080/api/indexing/${devPilotProject.id}`,
        {
          method: 'POST',
        }
      )

      if (!response.ok) {
        throw new Error('Repository indexing failed.')
      }

      setIndexingMessage('Repository indexed successfully!')
      setRefreshKey(previous => previous + 1)
    } catch (err) {
      setIndexingMessage(
        err instanceof Error
          ? err.message
          : 'Something went wrong during indexing.'
      )
    } finally {
      setIsIndexing(false)
    }
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>
            Monitor your projects, repository activity, and AI indexing.
          </p>
        </div>

        <div className="dashboard-date">
          <span className="dashboard-date-dot" />
          Development Workspace
        </div>
      </div>

      {isLoading ? (
        <div className="dashboard-state">
          <div className="dashboard-loading-spinner" />
          <p>Loading your workspace...</p>
        </div>
      ) : error ? (
        <div className="dashboard-error">
          <p>{error}</p>
          <button onClick={onRetry}>Try Again</button>
        </div>
      ) : (
        <>
          <section className="dashboard-overview">
            <div className="dashboard-section-heading">
              <div>
                <h2>Workspace Overview</h2>
                <p>A quick look at your development activity.</p>
              </div>
            </div>

            <div className="dashboard-stats">
              {statistics.map(stat => (
                <div className="dashboard-stat-card" key={stat.title}>
                  <div className="dashboard-stat-top">
                    <span className="dashboard-stat-icon">
                      {stat.icon}
                    </span>
                    <span className="dashboard-stat-label">
                      {stat.title}
                    </span>
                  </div>

                  <p className="dashboard-stat-value">
                    {stat.value}
                  </p>

                  <span className="dashboard-stat-description">
                    {stat.description}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="dashboard-github-section">
            <div className="dashboard-section-header">
              <div>
                <span className="dashboard-eyebrow">
                  REPOSITORY HEALTH
                </span>
                <h2>GitHub Indexing</h2>
                <p>
                  Monitor the source code indexed for your AI assistant.
                </p>
              </div>

              <div className="dashboard-indexing-actions">
                <button
                  className="dashboard-refresh-button"
                  onClick={() => setRefreshKey(previous => previous + 1)}
                  disabled={statsLoading || isIndexing}
                >
                  {statsLoading ? 'Refreshing...' : '↻ Refresh'}
                </button>

                <button
                  className="dashboard-reindex-button"
                  onClick={handleReindex}
                  disabled={
                    isIndexing || statsLoading || !devPilotProject
                  }
                >
                  {isIndexing ? 'Indexing...' : '↻ Re-index Repository'}
                </button>
              </div>
            </div>

            {indexingMessage && (
              <p className="dashboard-indexing-message">
                {indexingMessage}
              </p>
            )}

            {!devPilotProject ? (
              <div className="dashboard-empty-state">
                <p>DevPilot project not found.</p>
              </div>
            ) : statsLoading ? (
              <div className="dashboard-state">
                <div className="dashboard-loading-spinner" />
                <p>Loading repository statistics...</p>
              </div>
            ) : statsError ? (
              <div className="dashboard-error">
                <p>{statsError}</p>
              </div>
            ) : githubStats ? (
              <>
                <div className="dashboard-indexing-grid">
                  <div className="dashboard-indexing-card">
                    <span>INDEXED FILES</span>
                    <p>{githubStats.indexedFiles}</p>
                    <small>Source files processed</small>
                  </div>

                  <div className="dashboard-indexing-card">
                    <span>CODE CHUNKS</span>
                    <p>{githubStats.totalChunks}</p>
                    <small>Code segments created</small>
                  </div>

                  <div className="dashboard-indexing-card">
                    <span>EMBEDDED CHUNKS</span>
                    <p>{githubStats.chunksWithEmbeddings}</p>
                    <small>Chunks with vector embeddings</small>
                  </div>

                  <div className="dashboard-indexing-card">
                    <span>INDEX STATUS</span>
                    <p className="dashboard-index-status">
                      <span className="dashboard-status-dot" />
                      {githubStats.indexStatus || 'Unknown'}
                    </p>
                    <small>Latest repository status</small>
                  </div>

                  <div className="dashboard-indexing-card dashboard-last-indexed">
                    <span>LAST INDEXED</span>
                    <p>{formatDate(githubStats.lastIndexedAt)}</p>
                    <small>Most recent indexing time</small>
                  </div>
                </div>

                <div className="dashboard-embedding-card">
                  <div className="dashboard-embedding-heading">
                    <div>
                      <h3>Embedding Coverage</h3>
                      <p>
                        Percentage of code chunks that have embeddings.
                      </p>
                    </div>

                    <strong>{embeddingCoverage}%</strong>
                  </div>

                  <div className="embedding-progress">
                    <div
                      className="embedding-progress-fill"
                      style={{ width: `${embeddingCoverage}%` }}
                    />
                  </div>

                  <div className="dashboard-embedding-footer">
                    <span>
                      {githubStats.chunksWithEmbeddings} embedded
                    </span>
                    <span>
                      {githubStats.totalChunks} total chunks
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div className="dashboard-empty-state">
                <p>No GitHub indexing information available.</p>
              </div>
            )}
          </section>

          <section className="dashboard-projects">
            <div className="dashboard-section-heading">
              <div>
                <h2>Your Projects</h2>
                <p>
                  All projects currently in your workspace.
                </p>
              </div>

              <span className="dashboard-project-count">
                {projects.length} projects
              </span>
            </div>

            {projects.length === 0 ? (
              <div className="dashboard-empty-state">
                <p>No projects found. Create your first project!</p>
              </div>
            ) : (
              <div className="dashboard-project-grid">
                {projects.map(project => (
                  <div
                    className="dashboard-project-card"
                    key={project.id}
                  >
                    <div className="dashboard-project-card-top">
                      <div className="dashboard-project-symbol">
                        {project.name.charAt(0).toUpperCase()}
                      </div>

                      <span
                        className={`dashboard-project-status ${
                          project.status === 'Completed'
                            ? 'completed'
                            : project.status === 'In Progress'
                              ? 'in-progress'
                              : ''
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <h3>{project.name}</h3>

                    <p className="dashboard-project-description">
                      {project.description ||
                        'No description available.'}
                    </p>

                    <div className="dashboard-project-details">
                      <span>
                        ◉ {project.issueCount || 0} issues
                      </span>

                      <span>
                        {project.githubUrl?.trim()
                          ? '⌘ GitHub Connected'
                          : 'GitHub Not Connected'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default Dashboard