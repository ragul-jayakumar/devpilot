
import { useEffect, useMemo, useState } from 'react'

type Project = {
  id: number
  name: string
}

type Issue = {
  id: number
  title: string
  description: string
  status: string
  priority: string
  project: Project
  createdAt: string
}

type IssueForm = {
  title: string
  description: string
  status: string
  priority: string
  projectId: string
}

const emptyForm: IssueForm = {
  title: '',
  description: '',
  status: 'Open',
  priority: 'Medium',
  projectId: '',
}

type IssuesPageProps = {
  onProjectsChanged: () => void
}

function IssuesPage({ onProjectsChanged }: IssuesPageProps) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [form, setForm] = useState<IssueForm>(emptyForm)
  const [editingIssueId, setEditingIssueId] = useState<number | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [projectFilter, setProjectFilter] = useState('All')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    setError('')

    try {
      const [issueResponse, projectResponse] = await Promise.all([
        fetch('http://localhost:8080/api/issues'),
        fetch('http://localhost:8080/api/projects'),
      ])

      if (!issueResponse.ok || !projectResponse.ok) {
        throw new Error('Unable to load issues and projects.')
      }

      const issueData = await issueResponse.json()
      const projectData = await projectResponse.json()

      setIssues(issueData)
      setProjects(projectData)
    } catch {
      setError('Unable to load issues. Check whether the backend is running.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingIssueId(null)
    setIsFormOpen(false)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.projectId && editingIssueId === null) {
      setError('Please select a project.')
      return
    }

    setIsSaving(true)
    setError('')

    const issueData = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
    }

    try {
      const url = editingIssueId !== null
        ? `http://localhost:8080/api/issues/${editingIssueId}`
        : `http://localhost:8080/api/issues/project/${form.projectId}`

      const response = await fetch(url, {
        method: editingIssueId !== null ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(issueData),
      })

      if (!response.ok) {
        throw new Error('Unable to save the issue.')
      }

      const savedIssue: Issue = await response.json()

      if (editingIssueId !== null) {
  setIssues(previous =>
    previous.map(issue =>
      issue.id === savedIssue.id ? savedIssue : issue
    )
  )
} else {
  setIssues(previous => [...previous, savedIssue])

  // Refresh project counts after creating an issue
  onProjectsChanged()
}

      resetForm()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = (issue: Issue) => {
    setForm({
      title: issue.title,
      description: issue.description || '',
      status: issue.status,
      priority: issue.priority,
      projectId: String(issue.project.id),
    })

    setEditingIssueId(issue.id)
    setIsFormOpen(true)
    setError('')
  }

  const handleDelete = async (issueId: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this issue?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `http://localhost:8080/api/issues/${issueId}`,
        { method: 'DELETE' }
      )

      if (!response.ok) {
        throw new Error('Unable to delete the issue.')
      }

      setIssues(previous =>
        previous.filter(issue => issue.id !== issueId)
      )

      // Refresh project counts after deleting an issue
onProjectsChanged()
    } catch {
      setError('Failed to delete the issue. Please try again.')
    }
  }

  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      const matchesSearch =
        issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (issue.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        issue.project.name.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus =
        statusFilter === 'All' || issue.status === statusFilter

      const matchesPriority =
        priorityFilter === 'All' || issue.priority === priorityFilter

        const matchesProject =
  projectFilter === 'All' ||
  String(issue.project.id) === projectFilter

      return matchesSearch && matchesStatus && matchesPriority && matchesProject
    })
 }, [issues, searchTerm, statusFilter, priorityFilter, projectFilter])

  const openCount = issues.filter(issue => issue.status === 'Open').length
  const progressCount = issues.filter(issue => issue.status === 'In Progress').length
  const resolvedCount = issues.filter(issue => issue.status === 'Resolved').length

  return (
    <div className="issues-page">

      <div className="issues-page-header">
        <div>
          <div className="issues-eyebrow">WORKSPACE / ISSUES</div>
          <h1>Issue Management</h1>
          <p>Track, organize, and resolve problems across your projects.</p>
        </div>

        <button
          className="issues-create-button"
          onClick={() => {
            resetForm()
            setIsFormOpen(true)
            setError('')
          }}
        >
          + Create Issue
        </button>
      </div>

      <div className="issues-summary">
        <div className="issues-summary-card">
          <span className="issues-summary-label">Total Issues</span>
          <strong>{issues.length}</strong>
          <span className="issues-summary-icon">▤</span>
        </div>

        <div className="issues-summary-card">
          <span className="issues-summary-label">Open</span>
          <strong>{openCount}</strong>
          <span className="issues-summary-icon">○</span>
        </div>

        <div className="issues-summary-card">
          <span className="issues-summary-label">In Progress</span>
          <strong>{progressCount}</strong>
          <span className="issues-summary-icon">◷</span>
        </div>

        <div className="issues-summary-card">
          <span className="issues-summary-label">Resolved</span>
          <strong>{resolvedCount}</strong>
          <span className="issues-summary-icon">✓</span>
        </div>
      </div>

      {isFormOpen && (
        <section className="issues-form-section">
          <div className="issues-section-heading">
            <div>
              <h2>{editingIssueId !== null ? 'Edit Issue' : 'Create New Issue'}</h2>
              <p>Enter the details of the issue below.</p>
            </div>

            <button
              className="issues-close-button"
              onClick={resetForm}
              type="button"
            >
              ✕
            </button>
          </div>

          <form className="issues-form" onSubmit={handleSubmit}>
            <input
              name="title"
              placeholder="Issue title"
              value={form.title}
              onChange={handleFormChange}
              required
            />

            <select
              name="projectId"
              value={form.projectId}
              onChange={handleFormChange}
              required
              disabled={editingIssueId !== null}
            >
              <option value="">Select project</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <textarea
              name="description"
              placeholder="Describe the issue..."
              value={form.description}
              onChange={handleFormChange}
              rows={3}
            />

            <div className="issues-form-row">
              <select
                name="status"
                value={form.status}
                onChange={handleFormChange}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

              <select
                name="priority"
                value={form.priority}
                onChange={handleFormChange}
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>
            </div>

            {error && <p className="issues-error">{error}</p>}

            <div className="issues-form-actions">
              <button
                type="button"
                className="issues-cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="issues-save-button"
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving...'
                  : editingIssueId !== null
                    ? 'Save Changes'
                    : 'Create Issue'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="issues-list-section">
        <div className="issues-section-heading">
          <div>
            <h2>All Issues</h2>
            <p>Review and manage your project issues.</p>
          </div>

          <span className="issues-result-count">
            {filteredIssues.length} issues
          </span>
        </div>

        <div className="issues-filters">
          <input
            type="text"
            placeholder="Search issues or projects..."
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={priorityFilter}
            onChange={event => setPriorityFilter(event.target.value)}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
  value={projectFilter}
  onChange={event => setProjectFilter(event.target.value)}
>
  <option value="All">All Projects</option>
  {projects.map(project => (
    <option key={project.id} value={project.id}>
      {project.name}
    </option>
  ))}
</select>
        </div>

        {error && !isFormOpen && (
          <p className="issues-error">{error}</p>
        )}

        {isLoading ? (
          <p className="issues-loading">Loading issues...</p>
        ) : filteredIssues.length === 0 ? (
          <div className="issues-empty-state">
            <div className="issues-empty-icon">▤</div>
            <h3>No issues found</h3>
            <p>Create an issue or change your search and filters.</p>
          </div>
        ) : (
          <div className="issues-table-wrapper">
            <table className="issues-table">
              <thead>
                <tr>
                  <th>Issue</th>
                  <th>Project</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredIssues.map(issue => (
                  <tr key={issue.id}>
                    <td>
                      <div className="issues-title-cell">
                        <strong>{issue.title}</strong>
                        <span>{issue.description || 'No description provided'}</span>
                      </div>
                    </td>

                    <td>{issue.project.name}</td>

                    <td>
                      <span className={`issue-priority priority-${issue.priority.toLowerCase()}`}>
                        {issue.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`issue-status status-${issue.status.toLowerCase().replace(' ', '-')}`}>
                        {issue.status}
                      </span>
                    </td>

                    <td>
                      {issue.createdAt
                        ? new Date(issue.createdAt).toLocaleDateString()
                        : '—'}
                    </td>

                    <td>
                      <div className="issues-row-actions">
                        <button
                          onClick={() => handleEdit(issue)}
                          title="Edit issue"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(issue.id)}
                          title="Delete issue"
                          className="issues-delete-action"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default IssuesPage
