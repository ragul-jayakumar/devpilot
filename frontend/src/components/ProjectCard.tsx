import { useState } from 'react'

type Project = {
  id: number
  name: string
  description: string
  status: string
  issueCount: number
  technologies: string
  githubUrl: string | null
}

type GitHubRepository = {
  name: string
  fullName: string
  description: string | null
  htmlUrl: string
  defaultBranch: string
  language: string | null
  stars: number
  forks: number
  openIssues: number
}

type GitHubFile = {
  name: string
  path: string
  type: string
  download_url: string | null
}

type ProjectCardProps = {
  project: Project
  onDelete: (id: number) => Promise<void>
  onUpdate: (project: Project) => Promise<void>
  onViewDetails?: (project: Project) => void
}

function ProjectCard({
  project,
  onDelete,
  onUpdate,
  onViewDetails,
}: ProjectCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const [name, setName] = useState(project.name)
  const [description, setDescription] = useState(project.description)
  const [status, setStatus] = useState(project.status)
  const [issueCount, setIssueCount] = useState(project.issueCount)
  const [technologies, setTechnologies] = useState(project.technologies)
  const [githubUrl, setGithubUrl] = useState(project.githubUrl ?? '')

  const [githubRepository, setGithubRepository] =
    useState<GitHubRepository | null>(null)
  const [isLoadingGitHub, setIsLoadingGitHub] = useState(false)
  const [githubError, setGithubError] = useState('')

  const [githubFiles, setGithubFiles] = useState<GitHubFile[]>([])
  const [isLoadingFiles, setIsLoadingFiles] = useState(false)
  const [filesError, setFilesError] = useState('')

  const [selectedFileContent, setSelectedFileContent] = useState('')
  const [selectedFileName, setSelectedFileName] = useState('')
  const [isLoadingFileContent, setIsLoadingFileContent] = useState(false)
  const [fileContentError, setFileContentError] = useState('')

  const getErrorMessage = (data: unknown) => {
    if (typeof data === 'string') return data

    if (
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof data.message === 'string'
    ) {
      return data.message
    }

    return 'The request could not be completed.'
  }

  const handleGitHubInsights = async () => {
    setIsLoadingGitHub(true)
    setGithubError('')
    setGithubRepository(null)

    try {
      const response = await fetch(
        `http://localhost:8080/api/projects/${project.id}/github`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(getErrorMessage(data))
      }

      setGithubRepository(data)
    } catch (error) {
      setGithubError(
        error instanceof Error
          ? error.message
          : 'Unable to load GitHub information.'
      )
    } finally {
      setIsLoadingGitHub(false)
    }
  }

  const handleViewFiles = async () => {
    const repositoryUrl = project.githubUrl?.trim()

    if (!repositoryUrl) {
      setFilesError('This project does not have a GitHub URL.')
      return
    }

    try {
      const parsedUrl = new URL(repositoryUrl)

      if (
        parsedUrl.hostname !== 'github.com' &&
        parsedUrl.hostname !== 'www.github.com'
      ) {
        throw new Error('Please provide a valid GitHub repository URL.')
      }

      const segments = parsedUrl.pathname
        .split('/')
        .filter(Boolean)

      if (segments.length < 2) {
        throw new Error('The GitHub URL must include an owner and repository.')
      }

      const owner = segments[0]
      const repo = segments[1].replace(/\.git$/, '')

      setIsLoadingFiles(true)
      setFilesError('')
      setGithubFiles([])
      setSelectedFileName('')
      setSelectedFileContent('')
      setFileContentError('')

      const response = await fetch(
        `http://localhost:8080/api/github/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/files`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(getErrorMessage(data))
      }

      setGithubFiles(data)
    } catch (error) {
      setFilesError(
        error instanceof Error
          ? error.message
          : 'Unable to load repository files.'
      )
    } finally {
      setIsLoadingFiles(false)
    }
  }

  const handleFileClick = async (file: GitHubFile) => {
    if (!file.download_url) {
      setFileContentError('File content is not available.')
      return
    }

    setIsLoadingFileContent(true)
    setFileContentError('')
    setSelectedFileName(file.name)
    setSelectedFileContent('')

    try {
      const response = await fetch(
        `http://localhost:8080/api/github/file?url=${encodeURIComponent(
          file.download_url
        )}`
      )

      const data = await response.text()

      if (!response.ok) {
        throw new Error(data || 'Unable to load file content.')
      }

      setSelectedFileContent(data)
    } catch (error) {
      setFileContentError(
        error instanceof Error
          ? error.message
          : 'Unable to load file content.'
      )
    } finally {
      setIsLoadingFileContent(false)
    }
  }

  const handleUpdate = async () => {
    if (!name.trim()) {
      alert('Project name cannot be empty.')
      return
    }

    const updatedProject: Project = {
      id: project.id,
      name: name.trim(),
      description: description.trim(),
      status,
      issueCount,
      technologies: technologies.trim(),
      githubUrl: githubUrl.trim() || null,
    }

    try {
      setIsSaving(true)
      await onUpdate(updatedProject)
      setIsEditing(false)
    } catch {
      alert('Unable to update the project.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancelEdit = () => {
    setName(project.name)
    setDescription(project.description)
    setStatus(project.status)
    setIssueCount(project.issueCount)
    setTechnologies(project.technologies)
    setGithubUrl(project.githubUrl ?? '')
    setIsEditing(false)
  }

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      await onDelete(project.id)
      setShowDeleteModal(false)
    } catch {
      alert('Unable to delete the project.')
    } finally {
      setIsDeleting(false)
    }
  }

  const statusClass =
    project.status === 'Completed'
      ? 'completed'
      : project.status === 'In Progress'
        ? 'in-progress'
        : 'default'

  return (
    <>
      <article className="project-card">
        <div className="project-card-header">
          <div className="project-card-identity">
            <div className="project-card-symbol">
              {project.name.charAt(0).toUpperCase()}
            </div>

            <div className="project-card-title">
              <h3>{project.name}</h3>
              <span>Project #{project.id}</span>
            </div>
          </div>

          <span className={`project-card-status ${statusClass}`}>
            {project.status}
          </span>
        </div>

        <p className="project-card-description">
          {project.description || 'No description available.'}
        </p>

        <div className="project-card-metadata">
          <div>
            <span className="project-metadata-label">ISSUES</span>
            <strong>{project.issueCount || 0}</strong>
          </div>

          <div>
            <span className="project-metadata-label">GITHUB</span>
            <strong className={project.githubUrl ? 'connected' : ''}>
              {project.githubUrl ? 'Connected' : 'Not connected'}
            </strong>
          </div>
        </div>

        {project.technologies && (
          <div className="project-card-technologies">
            <span className="project-metadata-label">TECHNOLOGIES</span>
            <p>{project.technologies}</p>
          </div>
        )}

        {!isEditing && (
          <div className="project-card-actions">
            <button
  className="project-action-primary"
  onClick={() => onViewDetails?.(project)}
>
  View Details
</button>

            <button
              className="project-action-secondary"
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>

            <button
              className="project-action-danger"
              onClick={() => setShowDeleteModal(true)}
              disabled={isDeleting}
            >
              Delete
            </button>
          </div>
        )}

        {isEditing && (
          <div className="project-edit-form">
            <div className="project-panel-heading">
              <h4>Edit Project</h4>
              <p>Update your project information.</p>
            </div>

            <label>
              Project Name
              <input
                type="text"
                value={name}
                onChange={event => setName(event.target.value)}
              />
            </label>

            <label>
              Description
              <textarea
                value={description}
                onChange={event => setDescription(event.target.value)}
                rows={3}
              />
            </label>

            <label>
              Status
              <select
                value={status}
                onChange={event => setStatus(event.target.value)}
              >
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </label>

            <label>
              Issue Count
              <input
                type="number"
                min="0"
                value={issueCount}
                onChange={event =>
                  setIssueCount(Math.max(0, Number(event.target.value)))
                }
              />
            </label>

            <label>
              Technologies
              <input
                type="text"
                value={technologies}
                onChange={event => setTechnologies(event.target.value)}
                placeholder="React, Spring Boot, PostgreSQL"
              />
            </label>

            <label>
              GitHub Repository URL
              <input
                type="url"
                value={githubUrl}
                onChange={event => setGithubUrl(event.target.value)}
                placeholder="https://github.com/username/repository"
              />
            </label>

            <div className="project-edit-actions">
              <button
                className="project-action-primary"
                onClick={handleUpdate}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                className="project-action-secondary"
                onClick={handleCancelEdit}
                disabled={isSaving}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {isOpen && !isEditing && (
          <div className="project-details project-information-panel">
            <div className="project-panel-heading">
              <h4>Project Overview</h4>
              <p>Basic information about this project.</p>
            </div>

            <div className="project-detail-row">
              <span>Project ID</span>
              <strong>{project.id}</strong>
            </div>

            <div className="project-detail-row">
              <span>Status</span>
              <strong>{project.status}</strong>
            </div>

            <div className="project-detail-row">
              <span>Technologies</span>
              <strong>{project.technologies || 'Not specified'}</strong>
            </div>

            <div className="project-detail-row">
              <span>Open Issues</span>
              <strong>{project.issueCount || 0}</strong>
            </div>

            <div className="project-detail-row">
              <span>GitHub Repository</span>
              {project.githubUrl ? (
                <a
                  href={project.githubUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Repository ↗
                </a>
              ) : (
                <strong>Not connected</strong>
              )}
            </div>

            {project.githubUrl && (
              <div className="project-github-actions">
                <button
                  className="project-action-secondary"
                  onClick={handleGitHubInsights}
                  disabled={isLoadingGitHub}
                >
                  {isLoadingGitHub
                    ? 'Loading Insights...'
                    : '⌘ GitHub Insights'}
                </button>

                <button
                  className="project-action-secondary"
                  onClick={handleViewFiles}
                  disabled={isLoadingFiles}
                >
                  {isLoadingFiles
                    ? 'Loading Files...'
                    : '▤ Browse Repository'}
                </button>
              </div>
            )}

            {githubError && (
              <p className="project-inline-error">{githubError}</p>
            )}

            {githubRepository && (
              <div className="github-insights">
                <div className="project-panel-heading">
                  <h4>GitHub Insights</h4>
                  <button
                    className="project-panel-close"
                    onClick={() => setGithubRepository(null)}
                  >
                    Close
                  </button>
                </div>

                <p className="github-repository-name">
                  {githubRepository.fullName}
                </p>

                {githubRepository.description && (
                  <p className="github-repository-description">
                    {githubRepository.description}
                  </p>
                )}

                <div className="github-insights-grid">
                  <div>
                    <span>Language</span>
                    <strong>{githubRepository.language ?? 'Unknown'}</strong>
                  </div>

                  <div>
                    <span>Stars</span>
                    <strong>{githubRepository.stars}</strong>
                  </div>

                  <div>
                    <span>Forks</span>
                    <strong>{githubRepository.forks}</strong>
                  </div>

                  <div>
                    <span>Open Issues</span>
                    <strong>{githubRepository.openIssues}</strong>
                  </div>

                  <div>
                    <span>Default Branch</span>
                    <strong>{githubRepository.defaultBranch}</strong>
                  </div>
                </div>

                <a
                  href={githubRepository.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open on GitHub ↗
                </a>
              </div>
            )}

            {filesError && (
              <p className="project-inline-error">{filesError}</p>
            )}

            {githubFiles.length > 0 && (
              <div className="github-files">
                <div className="project-panel-heading">
                  <div>
                    <h4>Repository Files</h4>
                    <p>{githubFiles.length} files returned</p>
                  </div>

                  <button
                    className="project-panel-close"
                    onClick={() => {
                      setGithubFiles([])
                      setSelectedFileName('')
                      setSelectedFileContent('')
                      setFileContentError('')
                    }}
                  >
                    Close
                  </button>
                </div>

                <ul className="github-file-list">
                  {githubFiles.map(file => (
                    <li key={file.path}>
                      <button
                        type="button"
                        className={`github-file-item ${
                          selectedFileName === file.name ? 'selected' : ''
                        }`}
                        onClick={() => handleFileClick(file)}
                      >
                        <span className="github-file-name">
                          <span>{file.type === 'dir' ? '📁' : '📄'}</span>
                          {file.name}
                        </span>

                        <span className="file-path">{file.path}</span>
                      </button>
                    </li>
                  ))}
                </ul>

                {isLoadingFileContent && (
                  <p className="project-file-loading">
                    Loading file content...
                  </p>
                )}

                {fileContentError && (
                  <p className="project-inline-error">
                    {fileContentError}
                  </p>
                )}

                {selectedFileName && selectedFileContent && (
                  <div className="file-viewer">
                    <div className="file-viewer-header">
                      <h4>{selectedFileName}</h4>

                      <button
                        className="project-panel-close"
                        onClick={() => {
                          setSelectedFileName('')
                          setSelectedFileContent('')
                          setFileContentError('')
                        }}
                      >
                        Close
                      </button>
                    </div>

                    <pre>{selectedFileContent}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </article>

      {showDeleteModal && (
        <div
          className="delete-modal-overlay"
          onClick={() => {
            if (!isDeleting) setShowDeleteModal(false)
          }}
        >
          <div
            className="delete-modal"
            onClick={event => event.stopPropagation()}
          >
            <div className="delete-modal-icon">!</div>

            <h3>Delete Project?</h3>

            <p>
              Are you sure you want to delete{' '}
              <strong>{project.name}</strong>? This action cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                className="project-action-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                className="project-action-danger"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ProjectCard