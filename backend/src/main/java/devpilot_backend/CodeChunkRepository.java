
package devpilot_backend;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

public interface CodeChunkRepository extends JpaRepository<CodeChunk, Long> {

    List<CodeChunk> findByFileId(Long fileId);

    @Transactional
    void deleteByFileId(Long fileId);
}
