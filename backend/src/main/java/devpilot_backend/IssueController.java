
package devpilot_backend;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "http://localhost:5173")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    // Get all issues
    @GetMapping
    public List<Issue> getAllIssues() {
        return issueService.getAllIssues();
    }

    // Get issues belonging to a project
    @GetMapping("/project/{projectId}")
    public List<Issue> getIssuesByProject(
            @PathVariable Long projectId) {

        return issueService.getIssuesByProject(projectId);
    }

    // Create an issue for a project
    @PostMapping("/project/{projectId}")
    public Issue createIssue(
            @PathVariable Long projectId,
            @Valid @RequestBody Issue issue) {

        return issueService.createIssue(issue, projectId);
    }

    // Update an issue
    @PutMapping("/{issueId}")
    public Issue updateIssue(
            @PathVariable Long issueId,
            @Valid @RequestBody Issue issue) {

        return issueService.updateIssue(issueId, issue);
    }

    // Delete an issue
    @DeleteMapping("/{issueId}")
    public void deleteIssue(@PathVariable Long issueId) {
        issueService.deleteIssue(issueId);
    }
}
