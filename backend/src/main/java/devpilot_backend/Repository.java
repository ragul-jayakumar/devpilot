package devpilot_backend;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Repository {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "project_id")
    private Project project;

    private String owner;

    private String name;

    private String url;

    private String defaultBranch;

    private LocalDateTime lastIndexedAt;

    private String indexStatus;

    public Repository() {
    }

    public Long getId() {
        return id;
    }

    public Project getProject() {
        return project;
    }

    public String getOwner() {
        return owner;
    }

    public String getName() {
        return name;
    }

    public String getUrl() {
        return url;
    }

    public String getDefaultBranch() {
        return defaultBranch;
    }

    public LocalDateTime getLastIndexedAt() {
        return lastIndexedAt;
    }

    public String getIndexStatus() {
        return indexStatus;
    }

    public void setProject(Project project) {
        this.project = project;
    }

    public void setOwner(String owner) {
        this.owner = owner;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public void setDefaultBranch(String defaultBranch) {
        this.defaultBranch = defaultBranch;
    }

    public void setLastIndexedAt(LocalDateTime lastIndexedAt) {
        this.lastIndexedAt = lastIndexedAt;
    }

    public void setIndexStatus(String indexStatus) {
        this.indexStatus = indexStatus;
    }
}