package devpilot_backend;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectController {

    private final ProjectService projectService;
    private final GitHubService gitHubService;

    public ProjectController(
            ProjectService projectService,
            GitHubService gitHubService) {

        this.projectService = projectService;
        this.gitHubService = gitHubService;
    }

    @GetMapping("/api/projects")
    public List<Project> getProjects() {
        return projectService.getProjects();
    }

    @PostMapping("/api/projects")
    public Project createProject(@Valid @RequestBody Project project) {
        return projectService.createProject(project);
    }

    @GetMapping("/api/projects/{id}")
    public Project getProjectById(@PathVariable Long id) {
        return projectService.getProjectById(id);
    }

    @PutMapping("/api/projects/{id}")
    public Project updateProject(
            @PathVariable Long id,
            @Valid @RequestBody Project project) {

        return projectService.updateProject(id, project);
    }

    @DeleteMapping("/api/projects/{id}")
    public void deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
    }

    @GetMapping("/api/github/{owner}/{repository}")
    public GitHubRepository getGitHubRepository(
            @PathVariable String owner,
            @PathVariable String repository) {

        return gitHubService.getRepository(owner, repository);
    }

    @GetMapping("/api/projects/{id}/github")
    public GitHubRepository getProjectGitHubRepository(
            @PathVariable Long id) {

        Project project = projectService.getProjectById(id);

        if (project.getGithubUrl() == null ||
                project.getGithubUrl().isBlank()) {

            throw new IllegalArgumentException(
                    "Project does not have a GitHub URL");
        }

        return gitHubService.getRepositoryFromUrl(
                project.getGithubUrl());
    }

    @GetMapping("/api/github/{owner}/{repository}/files")
    public List<GitHubFile> getGitHubRepositoryFiles(
            @PathVariable String owner,
            @PathVariable String repository) {

        return gitHubService.getRepositoryFiles(owner, repository);
    }

    @GetMapping("/api/github/file")
    public String getGitHubFileContent(
            @RequestParam String url) {

        return gitHubService.getFileContent(url);
    }
}