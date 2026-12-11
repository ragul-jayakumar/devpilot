
package devpilot_backend;

import java.time.LocalDateTime;

public record DashboardStatsResponse(
        Long projectId,
        Long repositoryId,
        long indexedFiles,
        long totalChunks,
        long chunksWithEmbeddings,
        String indexStatus,
        LocalDateTime lastIndexedAt
) {
}
