package devpilot_backend;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Column;

@Entity
public class CodeChunk {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "file_id")
    private RepositoryFile file;

    private int chunkIndex;

    @Column(columnDefinition = "TEXT")
    private String content;

    private int startLine;

    private int endLine;

    public CodeChunk() {
    }

    // Getters

    public Long getId() {
        return id;
    }

    public RepositoryFile getFile() {
        return file;
    }

    public int getChunkIndex() {
        return chunkIndex;
    }

    public String getContent() {
        return content;
    }

    public int getStartLine() {
        return startLine;
    }

    public int getEndLine() {
        return endLine;
    }

    // Setters

    public void setFile(RepositoryFile file) {
        this.file = file;
    }

    public void setChunkIndex(int chunkIndex) {
        this.chunkIndex = chunkIndex;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public void setStartLine(int startLine) {
        this.startLine = startLine;
    }

    public void setEndLine(int endLine) {
        this.endLine = endLine;
    }

    public void setId(long id) {
        this.id = id;
    }
}