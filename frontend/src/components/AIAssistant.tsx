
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

type Source = {
  filePath: string
  startLine: number
  endLine: number
}


type AIAssistantProps = {
  projects: Project[]
}

function AIAssistant({ projects }: AIAssistantProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<number | ''>(
    projects.length > 0 ? projects[0].id : ''
  )

  useEffect(() => {
  if (projects.length > 0 && selectedProjectId === '') {
    setSelectedProjectId(projects[0].id)
  }
}, [projects, selectedProjectId])

  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState<Source[]>([])
  const [isAsking, setIsAsking] = useState(false)
  const [error, setError] = useState('')

  const handleAsk = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!selectedProjectId) {
      setError('Please select a project first.')
      return
    }

    if (!question.trim()) {
      setError('Please enter a question.')
      return
    }

    setIsAsking(true)
    setError('')
    setAnswer('')
    setSources([])

    try {
      const response = await fetch('http://localhost:8080/api/rag/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: selectedProjectId,
          question: question.trim(),
        }),
      })

     const responseText = await response.text()

let data: {
  answer?: string
  sources?: Source[]
  message?: string
  error?: string
}

try {
  data = JSON.parse(responseText)
} catch {
  throw new Error(
    responseText || 'The backend returned an invalid response.'
  )
}

if (!response.ok) {
  throw new Error(
    data.message ||
    data.error ||
    'Failed to get an answer from the AI assistant.'
  )
}

setAnswer(data.answer ?? 'The AI did not return an answer.')
setSources(data.sources ?? [])
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setIsAsking(false)
    }
  }

  return (
    <div className="ai-assistant">
      <h1>AI Code Assistant</h1>

      <p>
        Ask questions about your project's indexed GitHub codebase.
      </p>

      {projects.length === 0 ? (
        <p>Please create a project before using the AI assistant.</p>
      ) : (
        <>
          <div className="ai-project-selector">
            <label htmlFor="ai-project">Select Project</label>

            <select
              id="ai-project"
              value={selectedProjectId}
              onChange={(event) =>
                setSelectedProjectId(Number(event.target.value))
              }
            >
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleAsk} className="ai-chat-form">
            <label htmlFor="ai-question">Your Question</label>

            <textarea
              id="ai-question"
              value={question}
              onChange={event => setQuestion(event.target.value)}
              placeholder="Example: How does DevPilot generate embeddings?"
              rows={4}
              disabled={isAsking}
            />

            <button type="submit" disabled={isAsking}>
              {isAsking ? 'Thinking...' : 'Ask AI'}
            </button>
          </form>

          {error && (
            <p className="error">{error}</p>
          )}

          {answer && (
            <div className="ai-answer">
              <h3>AI Answer</h3>
              <p className="ai-answer-text">{answer}</p>
            </div>
          )}

          {sources.length > 0 && (
            <div className="ai-sources">
              <h3>Source References</h3>

              {sources.map((source, index) => (
                <div className="ai-source-item" key={`${source.filePath}-${index}`}>
                  <p>
                    <strong>File:</strong> {source.filePath}
                  </p>
                  <p>
                    <strong>Lines:</strong> {source.startLine}–{source.endLine}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default AIAssistant
