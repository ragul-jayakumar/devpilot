
package devpilot_backend;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class DashboardStatsService {

    private final ProjectService projectService;
    private final RepositoryRepository repositoryRepository;
    private final JdbcTemplate jdbcTemplate;

    public DashboardStatsService(
            ProjectService projectService,
            RepositoryRepository repositoryRepository,
            JdbcTemplate jdbcTemplate) {

        this.projectService = projectService;
        this.repositoryRepository = repositoryRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public DashboardStatsResponse getStats(Long projectId) {

        // Verify that the requested project exists.
        projectService.getProjectById(projectId);

        // Find the GitHub repository connected to this project.
        var repositoryOptional =
                repositoryRepository.findByProjectId(projectId);

        // Return zero statistics if no repository is connected.
        if (repositoryOptional.isEmpty()) {
            return new DashboardStatsResponse(
                    projectId,
                    null,
                    0,
                    0,
                    0,
                    "NOT_CONNECTED",
                    null
            );
        }

        Repository repository = repositoryOptional.get();

        // Count indexed files, chunks, and chunks with embeddings.
        String sql = """
                SELECT
                    COUNT(DISTINCT rf.id) AS indexed_files,
                    COUNT(DISTINCT cc.id) AS total_chunks,
                    COUNT(DISTINCT cc.id)
                        FILTER (WHERE cc.embedding IS NOT NULL)
                        AS chunks_with_embeddings
                FROM repository_file rf
                LEFT JOIN code_chunk cc ON cc.file_id = rf.id
                WHERE rf.repository_id = ?
                """;

        return jdbcTemplate.queryForObject(
                sql,
                (rs, rowNum) -> new DashboardStatsResponse(
                        projectId,
                        repository.getId(),
                        rs.getLong("indexed_files"),
                        rs.getLong("total_chunks"),
                        rs.getLong("chunks_with_embeddings"),
                        repository.getIndexStatus(),
                        repository.getLastIndexedAt()
                ),
                repository.getId()
        );
    }
}
