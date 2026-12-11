
package devpilot_backend;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class IssueService {

    private final IssueRepository issueRepository;
    private final ProjectService projectService;

    public IssueService(
            IssueRepository issueRepository,
            ProjectService projectService) {

        this.issueRepository = issueRepository;
        this.projectService = projectService;
    }

    public List<Issue> getAllIssues() {
        return issueRepository.findAll();
    }

    public List<Issue> getIssuesByProject(Long projectId) {
        return issueRepository.findByProject_Id(projectId);
    }

    public Issue createIssue(Issue issue, Long projectId) {

        Project project = projectService.getProjectById(projectId);

        issue.setProject(project);

        Issue savedIssue = issueRepository.save(issue);

        project.setIssueCount(
                (int) issueRepository.countByProject_Id(projectId)
        );

        projectService.updateProject(projectId, project);

        return savedIssue;
    }

    public Issue updateIssue(Long issueId, Issue updatedIssue) {

        Issue existingIssue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new RuntimeException("Issue not found: " + issueId)
                );

        existingIssue.setTitle(updatedIssue.getTitle());
        existingIssue.setDescription(updatedIssue.getDescription());
        existingIssue.setStatus(updatedIssue.getStatus());
        existingIssue.setPriority(updatedIssue.getPriority());

        return issueRepository.save(existingIssue);
    }

    public void deleteIssue(Long issueId) {

        Issue existingIssue = issueRepository.findById(issueId)
                .orElseThrow(() ->
                        new RuntimeException("Issue not found: " + issueId)
                );

        Long projectId = existingIssue.getProject().getId();

        issueRepository.delete(existingIssue);

        Project project = projectService.getProjectById(projectId);

        project.setIssueCount(
                (int) issueRepository.countByProject_Id(projectId)
        );

        projectService.updateProject(projectId, project);
    }
}
