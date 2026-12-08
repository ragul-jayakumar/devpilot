
package devpilot_backend;

import com.pgvector.PGvector;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class EmbeddingRepository {

    private final JdbcTemplate jdbcTemplate;

    public EmbeddingRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void saveEmbedding(Long chunkId, float[] embedding) {

        if (embedding.length != 768) {
            throw new IllegalArgumentException(
                "Embedding must contain exactly 768 dimensions"
            );
        }

        String sql = """
            UPDATE code_chunk
            SET embedding = ?
            WHERE id = ?
            """;

        jdbcTemplate.update(
            sql,
            new PGvector(embedding),
            chunkId
        );
    }

    public String getChunkContent(Long chunkId) {

    String sql = """
        SELECT content
        FROM code_chunk
        WHERE id = ?
        """;

    return jdbcTemplate.queryForObject(
            sql,
            String.class,
            chunkId
    );
}

public java.util.List<Long> findChunksWithoutEmbeddings(Long fileId) {

    String sql = """
        SELECT id
        FROM code_chunk
        WHERE file_id = ?
        AND embedding IS NULL
        """;

    return jdbcTemplate.queryForList(
            sql,
            Long.class,
            fileId
    );
}
}
