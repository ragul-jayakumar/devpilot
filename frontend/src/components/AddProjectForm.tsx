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

type ValidationErrors = {
  name?: string
  description?: string
  status?: string
  issueCount?: string
  technologies?: string
  githubUrl?: string
}

type AddProjectFormProps = {
  onProjectCreated: (project: Project) => void
}

function AddProjectForm({ onProjectCreated }: AddProjectFormProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('In Progress')
  const [issueCount, setIssueCount] = useState(0)
  const [technologies, setTechnologies] = useState('')
  const [githubUrl, setGithubUrl] = useState('')

  const [errors, setErrors] = useState<ValidationErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    setIsSubmitting(true)
    setErrors({})

    const project = {
      name,
      description,
      status,
      issueCount,
      technologies,
      githubUrl: githubUrl || null,
    }

    fetch('http://localhost:8080/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(project),
    })
      .then(async response => {
        const data = await response.json()

        if (!response.ok) {
          setErrors(data)
          setIsSubmitting(false)
          return
        }

        onProjectCreated(data)

        setErrors({})
        setIsSubmitting(false)

        setName('')
        setDescription('')
        setStatus('In Progress')
        setIssueCount(0)
        setTechnologies('')
        setGithubUrl('')
      })
      .catch(() => {
        setIsSubmitting(false)
        alert('Unable to connect to the server.')
      })
  }

  return (
    <form className="add-project-form" onSubmit={handleSubmit}>
      <h2>Add New Project</h2>

      <input
        type="text"
        placeholder="Project name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {errors.name && <p className="error">{errors.name}</p>}

      <input
        type="text"
        placeholder="Description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
      {errors.description && (
        <p className="error">{errors.description}</p>
      )}

      <select
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>
      {errors.status && <p className="error">{errors.status}</p>}

      <input
        type="number"
        min="0"
        placeholder="Issue count"
        value={issueCount}
        onChange={(event) =>
          setIssueCount(Number(event.target.value))
        }
      />
      {errors.issueCount && (
        <p className="error">{errors.issueCount}</p>
      )}

      <input
        type="text"
        placeholder="Technologies"
        value={technologies}
        onChange={(event) =>
          setTechnologies(event.target.value)
        }
      />
      {errors.technologies && (
        <p className="error">{errors.technologies}</p>
      )}

      <input
        type="url"
        placeholder="GitHub repository URL"
        value={githubUrl}
        onChange={(event) => setGithubUrl(event.target.value)}
      />
      {errors.githubUrl && (
        <p className="error">{errors.githubUrl}</p>
      )}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Adding...' : 'Add Project'}
      </button>
    </form>
  )
}

export default AddProjectForm