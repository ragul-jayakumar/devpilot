
package devpilot_backend;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final RepositoryRepository repositoryRepository;
    private final RepositoryFileRepository repositoryFileRepository;
    private final CodeChunkRepository codeChunkRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            RepositoryRepository repositoryRepository,
            RepositoryFileRepository repositoryFileRepository,
            CodeChunkRepository codeChunkRepository) {

        this.projectRepository = projectRepository;
        this.repositoryRepository = repositoryRepository;
        this.repositoryFileRepository = repositoryFileRepository;
        this.codeChunkRepository = codeChunkRepository;
    }

    public List<Project> getProjects() {
        return projectRepository.findAll();
    }

    public Project createProject(Project project) {
        return projectRepository.save(project);
    }

    public Project getProjectById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() ->
                        new ProjectNotFoundException("Project not found"));
    }

    public Project updateProject(Long id, Project project) {

        Project existingProject = getProjectById(id);

        existingProject.setName(project.getName());
        existingProject.setDescription(project.getDescription());
        existingProject.setStatus(project.getStatus());
        existingProject.setIssueCount(project.getIssueCount());
        existingProject.setTechnologies(project.getTechnologies());
        existingProject.setGithubUrl(project.getGithubUrl());

        return projectRepository.save(existingProject);
    }

    @Transactional
    public void deleteProject(Long id) {

        // Step 1: Verify the project exists
        Project existingProject = getProjectById(id);

        // Step 2: Find the connected repository
        repositoryRepository.findByProjectId(id)
                .ifPresent(repository -> {

                    Long repositoryId = repository.getId();

                    // Step 3: Find all files belonging to this repository
                    List<RepositoryFile> files =
                            repositoryFileRepository.findByRepositoryId(
                                    repositoryId
                            );

                    // Step 4: Delete chunks belonging to each file
                    for (RepositoryFile file : files) {
                        codeChunkRepository.deleteByFileId(file.getId());
                    }

                    // Step 5: Delete repository files
                    repositoryFileRepository.deleteByRepositoryId(
                            repositoryId
                    );

                    // Step 6: Delete the repository
                    repositoryRepository.delete(repository);
                });

        // Step 7: Delete the project
        projectRepository.delete(existingProject);
    }
}
