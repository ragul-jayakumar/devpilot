
package devpilot_backend;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long> {

    List<Issue> findByProject_Id(Long projectId);

    long countByStatus(String status);

    long countByProject_Id(Long projectId);
}
