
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

type RepositoryStats = {
  projectId: number
  repositoryId: number | null
  indexedFiles: number
  totalChunks: number
  chunksWithEmbeddings: number
  indexStatus: string
  lastIndexedAt: string | null
}

type GitHubFile = {
  name: string
  path: string
  type: string
  download_url: string | null
}

type GitHubPageProps = {
  projects: Project[]
}

function GitHubPage({ projects }: GitHubPageProps) {

  const connectedProjects = projects.filter(
    project => project.githubUrl?.trim()
  )

  const [repositoryStats, setRepositoryStats] =
    useState<Record<number, RepositoryStats>>({})

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [indexingProjectId, setIndexingProjectId] =
    useState<number | null>(null)

  const [message, setMessage] = useState('')

  const [selectedProjectId, setSelectedProjectId] =
    useState<number | null>(null)

  const [githubFiles, setGithubFiles] =
    useState<Record<number, GitHubFile[]>>({})

  const [loadingFiles, setLoadingFiles] =
    useState<number | null>(null)

  const [fileErrors, setFileErrors] =
    useState<Record<number, string>>({})

  const [selectedFile, setSelectedFile] = useState<{
    projectId: number
    name: string
    content: string
  } | null>(null)

  const [loadingFileContent, setLoadingFileContent] =
    useState(false)

  const [fileContentError, setFileContentError] =
    useState('')

  const fetchRepositoryStats = async () => {
    try {
      setLoading(true)
      setError('')

      const results = await Promise.all(
        connectedProjects.map(async project => {
          const response = await fetch(
            `http://localhost:8080/api/dashboard/stats/${project.id}`
          )

          if (!response.ok) {
            throw new Error(
              `Could not load statistics for ${project.name}`
            )
          }

          const data: RepositoryStats = await response.json()

          return { projectId: project.id, data }
        })
      )

      const stats: Record<number, RepositoryStats> = {}

      results.forEach(result => {
        stats[result.projectId] = result.data
      })

      setRepositoryStats(stats)

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load repository statistics.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRepositoryStats()
  }, [projects])

  const handleViewFiles = async (project: Project) => {
    if (selectedProjectId === project.id) {
      setSelectedProjectId(null)
      setSelectedFile(null)
      return
    }

    setSelectedProjectId(project.id)
    setSelectedFile(null)
    setFileContentError('')

    if (githubFiles[project.id]) {
      return
    }

    try {
      setLoadingFiles(project.id)

      setFileErrors(previous => ({
        ...previous,
        [project.id]: '',
      }))

      const parts = project.githubUrl!
        .trim()
        .replace('https://github.com/', '')
        .split('/')

      const owner = parts[0]
      const repository = parts[1]

      const response = await fetch(
        `http://localhost:8080/api/github/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/files`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data)
      }

      setGithubFiles(previous => ({
        ...previous,
        [project.id]: data,
      }))

    } catch (err) {
      setFileErrors(previous => ({
        ...previous,
        [project.id]: err instanceof Error
          ? err.message
          : 'Unable to load repository files.',
      }))
    } finally {
      setLoadingFiles(null)
    }
  }

  const handleFileClick = async (
    file: GitHubFile,
    projectId: number
  ) => {
    if (!file.download_url) {
      setFileContentError('File content is not available.')
      return
    }

    try {
      setLoadingFileContent(true)
      setFileContentError('')
      setSelectedFile(null)

      const response = await fetch(
        `http://localhost:8080/api/github/file?url=${encodeURIComponent(file.download_url)}`
      )

      const content = await response.text()

      if (!response.ok) {
        throw new Error(content)
      }

      setSelectedFile({
        projectId,
        name: file.name,
        content,
      })

    } catch (err) {
      setFileContentError(
        err instanceof Error
          ? err.message
          : 'Unable to load file content.'
      )
    } finally {
      setLoadingFileContent(false)
    }
  }

  const handleIndex = async (projectId: number) => {
    try {
      setIndexingProjectId(projectId)
      setMessage('Indexing repository...')

      const response = await fetch(
        `http://localhost:8080/api/indexing/${projectId}`,
        { method: 'POST' }
      )

      if (!response.ok) {
        throw new Error('Repository indexing failed.')
      }

      setMessage('Repository indexed successfully!')

      await fetchRepositoryStats()

    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Indexing failed.'
      )
    } finally {
      setIndexingProjectId(null)
    }
  }

  const formatDate = (date: string | null) => {
    if (!date) return 'Not available'
    return new Date(date).toLocaleString()
  }

  return (
    <div className="github-page">

      <div className="github-page-header">
        <div>
          <h1>GitHub Repositories</h1>
          <p>
            Manage connected repositories and monitor indexing.
          </p>
        </div>

        <button
          onClick={fetchRepositoryStats}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="github-summary">
        <div className="github-summary-card">
          <h3>Connected Repositories</h3>
          <p>{connectedProjects.length}</p>
        </div>
      </div>

      {message && (
        <p className="github-message">{message}</p>
      )}

      {error && (
        <div className="github-error">
          <p>{error}</p>
          <button onClick={fetchRepositoryStats}>
            Retry
          </button>
        </div>
      )}

      {!loading && connectedProjects.length === 0 ? (
        <div className="github-empty">
          <h2>No GitHub repositories connected</h2>
          <p>
            Add a GitHub repository URL to one of your projects.
          </p>
        </div>
      ) : (

        <div className="github-repository-grid">

          {connectedProjects.map(project => {

            const stats = repositoryStats[project.id]
            const files = githubFiles[project.id] || []

            return (

              <div
                className="github-repository-card"
                key={project.id}
              >

                <div className="github-repository-heading">
                  <div>
                    <h2>{project.name}</h2>
                    <p>
                      {project.description || 'No description available.'}
                    </p>
                  </div>

                  <span className="github-connected-badge">
                    Connected
                  </span>
                </div>

                <a
                  href={project.githubUrl?.trim()}
                  target="_blank"
                  rel="noreferrer"
                >
                  {project.githubUrl?.trim()}
                </a>

                {loading ? (
                  <p>Loading repository statistics...</p>
                ) : stats ? (

                  <div className="github-repository-stats">

                    <div>
                      <span>Indexed Files</span>
                      <strong>{stats.indexedFiles}</strong>
                    </div>

                    <div>
                      <span>Code Chunks</span>
                      <strong>{stats.totalChunks}</strong>
                    </div>

                    <div>
                      <span>Embedded Chunks</span>
                      <strong>{stats.chunksWithEmbeddings}</strong>
                    </div>

                    <div>
                      <span>Index Status</span>
                      <strong>{stats.indexStatus}</strong>
                    </div>

                    <div>
                      <span>Last Indexed</span>
                      <strong>
                        {formatDate(stats.lastIndexedAt)}
                      </strong>
                    </div>

                  </div>

                ) : (
                  <p>Repository statistics unavailable.</p>
                )}

                <div className="github-repository-actions">

                  <button
                    onClick={() => handleViewFiles(project)}
                    disabled={loadingFiles === project.id}
                  >
                    {loadingFiles === project.id
                      ? 'Loading Files...'
                      : selectedProjectId === project.id
                        ? 'Close Files'
                        : 'Browse Repository Files'}
                  </button>

                  <button
                    onClick={() => handleIndex(project.id)}
                    disabled={
                      indexingProjectId !== null || loading
                    }
                  >
                    {indexingProjectId === project.id
                      ? 'Indexing...'
                      : 'Re-index Repository'}
                  </button>

                </div>

                {fileErrors[project.id] && (
                  <p className="github-error">
                    {fileErrors[project.id]}
                  </p>
                )}

                {selectedProjectId === project.id && (

                  <div className="github-file-browser">

                    <h3>Repository Files</h3>

                    {loadingFiles === project.id ? (
                      <p>Loading repository files...</p>
                    ) : files.length === 0 ? (
                      <p>No files found.</p>
                    ) : (

                      <ul className="github-file-list">
                        {files.map(file => (
                          <li key={file.path}>
                            <button
                              onClick={() =>
                                handleFileClick(file, project.id)
                              }
                            >
                              <span>
                                {file.type === 'dir' ? '📁' : '📄'}
                                {' '}{file.name}
                              </span>

                              <small>{file.path}</small>
                            </button>
                          </li>
                        ))}
                      </ul>

                    )}

                    {loadingFileContent && (
                      <p>Loading file content...</p>
                    )}

                    {fileContentError && (
                      <p className="github-error">
                        {fileContentError}
                      </p>
                    )}

                    {selectedFile?.projectId === project.id && (
                      <div className="github-file-viewer">

                        <div className="github-file-viewer-header">
                          <h4>{selectedFile.name}</h4>

                          <button
                            onClick={() => {
                              setSelectedFile(null)
                              setFileContentError('')
                            }}
                          >
                            Close
                          </button>
                        </div>

                        <pre>{selectedFile.content}</pre>

                      </div>
                    )}

                  </div>

                )}

              </div>

            )
          })}

        </div>
      )}

    </div>
  )
}

export default GitHubPage
