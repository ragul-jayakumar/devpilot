
package devpilot_backend;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.pgvector.PGvector;

@Repository
public class VectorSearchRepository {

    private final JdbcTemplate jdbcTemplate;

    public VectorSearchRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // Existing vector search method
    // Retained for embedding/debug testing
    public List<SearchResult> searchSimilarChunks(
            float[] queryEmbedding) {

        String sql = """
            SELECT
                c.id,
                c.file_id,
                c.chunk_index,
                c.content,
                c.start_line,
                c.end_line,
                rf.name AS file_name,
                rf.path AS file_path,
                c.embedding <=> ? AS distance
            FROM code_chunk c
            JOIN repository_file rf
                ON c.file_id = rf.id
            WHERE c.embedding IS NOT NULL
            ORDER BY distance
            LIMIT 10
            """;

        return jdbcTemplate.query(
                sql,
                this::mapVectorResult,
                new PGvector(queryEmbedding)
        );
    }

    // New project-specific vector search
    public List<SearchResult> searchSimilarChunks(
            float[] queryEmbedding,
            Long repositoryId) {

        String sql = """
            SELECT
                c.id,
                c.file_id,
                c.chunk_index,
                c.content,
                c.start_line,
                c.end_line,
                rf.name AS file_name,
                rf.path AS file_path,
                c.embedding <=> ? AS distance
            FROM code_chunk c
            JOIN repository_file rf
                ON c.file_id = rf.id
            WHERE c.embedding IS NOT NULL
              AND rf.repository_id = ?
            ORDER BY distance
            LIMIT 10
            """;

        return jdbcTemplate.query(
                sql,
                this::mapVectorResult,
                new PGvector(queryEmbedding),
                repositoryId
        );
    }

    // Existing keyword search method
    public List<SearchResult> searchByKeyword(String keyword) {

        String sql = """
            SELECT
                c.id,
                c.file_id,
                c.chunk_index,
                c.content,
                c.start_line,
                c.end_line,
                rf.name AS file_name,
                rf.path AS file_path
            FROM code_chunk c
            JOIN repository_file rf
                ON c.file_id = rf.id
            WHERE
                c.content ILIKE ?
                OR rf.name ILIKE ?
                OR rf.path ILIKE ?
            ORDER BY
                CASE
                    WHEN rf.name ILIKE ? THEN 1
                    WHEN rf.path ILIKE ? THEN 2
                    ELSE 3
                END,
                c.start_line
            LIMIT 20
            """;

        String pattern = "%" + keyword + "%";

        return jdbcTemplate.query(
                sql,
                this::mapKeywordResult,
                pattern,
                pattern,
                pattern,
                pattern,
                pattern
        );
    }

    // New project-specific keyword search
    public List<SearchResult> searchByKeyword(
            String keyword,
            Long repositoryId) {

        String sql = """
            SELECT
                c.id,
                c.file_id,
                c.chunk_index,
                c.content,
                c.start_line,
                c.end_line,
                rf.name AS file_name,
                rf.path AS file_path
            FROM code_chunk c
            JOIN repository_file rf
                ON c.file_id = rf.id
            WHERE rf.repository_id = ?
              AND (
                    c.content ILIKE ?
                    OR rf.name ILIKE ?
                    OR rf.path ILIKE ?
              )
            ORDER BY
                CASE
                    WHEN rf.name ILIKE ? THEN 1
                    WHEN rf.path ILIKE ? THEN 2
                    ELSE 3
                END,
                c.start_line
            LIMIT 20
            """;

        String pattern = "%" + keyword + "%";

        return jdbcTemplate.query(
                sql,
                this::mapKeywordResult,
                repositoryId,
                pattern,
                pattern,
                pattern,
                pattern,
                pattern
        );
    }

    // Maps vector search results
    private SearchResult mapVectorResult(
            ResultSet rs,
            int rowNum) throws SQLException {

        CodeChunk chunk = mapChunk(rs);

        return new SearchResult(
                chunk,
                rs.getDouble("distance")
        );
    }

    // Maps keyword search results
    private SearchResult mapKeywordResult(
            ResultSet rs,
            int rowNum) throws SQLException {

        return new SearchResult(
                mapChunk(rs),
                0.0
        );
    }

    // Shared mapping logic
    private CodeChunk mapChunk(
            ResultSet rs) throws SQLException {

        CodeChunk chunk = new CodeChunk();

        chunk.setId(rs.getLong("id"));
        chunk.setChunkIndex(rs.getInt("chunk_index"));
        chunk.setContent(rs.getString("content"));
        chunk.setStartLine(rs.getInt("start_line"));
        chunk.setEndLine(rs.getInt("end_line"));

        RepositoryFile file = new RepositoryFile();

        file.setId(rs.getLong("file_id"));
        file.setName(rs.getString("file_name"));
        file.setPath(rs.getString("file_path"));

        chunk.setFile(file);

        return chunk;
    }
}
