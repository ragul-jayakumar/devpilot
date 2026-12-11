package devpilot_backend;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RepositoryRepository
        extends JpaRepository<Repository, Long> {

    Optional<Repository> findByProjectId(Long projectId);

    void deleteByProjectId(Long projectId);
}