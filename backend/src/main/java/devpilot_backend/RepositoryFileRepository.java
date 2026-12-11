package devpilot_backend;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface RepositoryFileRepository
        extends JpaRepository<RepositoryFile, Long> {

    List<RepositoryFile> findByRepositoryId(Long repositoryId);

    Optional<RepositoryFile> findByRepository_IdAndPath(
            Long repositoryId, String path);

    void deleteByRepositoryId(Long repositoryId);
}