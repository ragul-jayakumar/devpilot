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
}

function ProjectCard({
  project,
  onDelete,
  onUpdate,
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

  const handleGitHubInsights = async () => {
    setIsLoadingGitHub(true)
    setGithubError('')

    try {
      const response = await fetch(
        `http://localhost:8080/api/projects/${project.id}/github`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data)
      }

      setGithubRepository(data)
    } catch (error) {
      if (error instanceof Error) {
        setGithubError(error.message)
      } else {
        setGithubError('Unable to load GitHub information.')
      }
    } finally {
      setIsLoadingGitHub(false)
    }
  }

  const handleViewFiles = async () => {
    setIsLoadingFiles(true)
    setFilesError('')

    try {
      const response = await fetch(
        `http://localhost:8080/api/github/${encodeURIComponent(
          project.githubUrl!.trim().replace('https://github.com/', '').split('/')[0]
        )}/${encodeURIComponent(
          project.githubUrl!.trim().replace('https://github.com/', '').split('/')[1]
        )}/files`
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data)
      }

      setGithubFiles(data)
    } catch (error) {
      if (error instanceof Error) {
        setFilesError(error.message)
      } else {
        setFilesError('Unable to load repository files.')
      }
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
      throw new Error(data)
    }

    setSelectedFileContent(data)
  } catch (error) {
    if (error instanceof Error) {
      setFileContentError(error.message)
    } else {
      setFileContentError('Unable to load file content.')
    }
  } finally {
    setIsLoadingFileContent(false)
  }
}

  const handleUpdate = async () => {
    const updatedProject = {
      id: project.id,
      name,
      description,
      status,
      issueCount,
      technologies,
      githubUrl: githubUrl || null,
    }

    setIsSaving(true)

    await onUpdate(updatedProject)

    setIsSaving(false)
    setIsEditing(false)
  }

  const handleDelete = async () => {
    setIsDeleting(true)

    try {
      await onDelete(project.id)
      setShowDeleteModal(false)
    } catch {
      alert('Unable to delete the project.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="project-card">
      <h3>{project.name}</h3>

      <p>{project.description}</p>

      <p className="project-status">
        Status: {project.status}
      </p>

      <p>Issues: {project.issueCount}</p>

      {isOpen && !isEditing && (
        <div className="project-details">
          <h4>Project Overview</h4>

          <p>
            <strong>Project ID:</strong> {project.id}
          </p>

          <p>
            <strong>Status:</strong> {project.status}
          </p>

          <p>
            <strong>Technologies:</strong> {project.technologies}
          </p>

          <p>
            <strong>Open Issues:</strong> {project.issueCount}
          </p>

          {project.githubUrl && (
            <p>
              <strong>GitHub:</strong>{' '}
              <a
                href={project.githubUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
              >
                View Repository
              </a>
            </p>
          )}
        </div>
      )}

      {githubRepository && !isEditing && (
        <div className="github-insights">
          <div className="github-insights-header">
            <h4>GitHub Insights</h4>

            <button
              type="button"
              onClick={() => setGithubRepository(null)}
            >
              Close
            </button>
          </div>

          <p>
            <strong>Repository:</strong>{' '}
            {githubRepository.fullName}
          </p>

          <p>
            <strong>Language:</strong>{' '}
            {githubRepository.language ?? 'Not specified'}
          </p>

          <p>
            <strong>Stars:</strong>{' '}
            {githubRepository.stars}
          </p>

          <p>
            <strong>Forks:</strong>{' '}
            {githubRepository.forks}
          </p>

          <p>
            <strong>Open Issues:</strong>{' '}
            {githubRepository.openIssues}
          </p>

          <p>
            <strong>Default Branch:</strong>{' '}
            {githubRepository.defaultBranch}
          </p>

          <a
            href={githubRepository.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on GitHub
          </a>
        </div>
      )}

      {githubFiles.length > 0 && !isEditing && (
  <div className="github-files">
    <div className="github-files-header">
      <h4>Repository Files</h4>

      <button
        type="button"
        onClick={() => setGithubFiles([])}
      >
        Close
      </button>
    </div>

    <ul>
  {githubFiles.map((file) => (
    <li key={file.path}>
  <button
    type="button"
    className="github-file-item"
    onClick={() => handleFileClick(file)}
  >
    <span>{file.name}</span>
    <span className="file-path">{file.path}</span>
  </button>
</li>
  ))}
</ul>

{isLoadingFileContent && (
  <p>Loading file content...</p>
)}

{fileContentError && (
  <p className="error">{fileContentError}</p>
)}

{selectedFileName && selectedFileContent && (
  <div className="file-viewer">
    <div className="file-viewer-header">
      <h4>{selectedFileName}</h4>

      <button
        type="button"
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

      {githubError && (
        <p className="error">{githubError}</p>
      )}

      {isEditing && (
        <div className="project-edit-form">
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <input
            type="number"
            min="0"
            value={issueCount}
            onChange={(event) =>
              setIssueCount(Number(event.target.value))
            }
          />

          <input
            type="text"
            value={technologies}
            onChange={(event) =>
              setTechnologies(event.target.value)
            }
          />

          <input
            type="url"
            placeholder="GitHub repository URL"
            value={githubUrl}
            onChange={(event) => setGithubUrl(event.target.value)}
          />

          <button
            onClick={handleUpdate}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            onClick={() => setIsEditing(false)}
            disabled={isSaving}
          >
            Cancel
          </button>
        </div>
      )}

      {!isEditing && (
        <>
          <button onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? 'Close' : 'Open Project'}
          </button>

          {project.githubUrl && (
            <button
              onClick={handleGitHubInsights}
              disabled={isLoadingGitHub}
            >
              {isLoadingGitHub
                ? 'Loading GitHub...'
                : 'GitHub Insights'}
            </button>
          )}

          {project.githubUrl && (
            <button
              onClick={handleViewFiles}
              disabled={isLoadingFiles}
            >
              {isLoadingFiles
                ? 'Loading Files...'
                : 'View Repository Files'}
            </button>
          )}

          <button onClick={() => setIsEditing(true)}>
            Edit
          </button>

          <button
            disabled={isDeleting}
            onClick={() => setShowDeleteModal(true)}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </>
      )}

      {showDeleteModal && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">
            <h3>Delete Project?</h3>

            <p>
              Are you sure you want to delete "{project.name}"?
            </p>

            <div className="delete-modal-actions">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProjectCard