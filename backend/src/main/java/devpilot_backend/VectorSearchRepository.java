
package devpilot_backend;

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

    
public List<SearchResult> searchSimilarChunks(float[] queryEmbedding) {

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
        (rs, rowNum) -> {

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

            double distance = rs.getDouble("distance");

            return new SearchResult(chunk, distance);
        },
        new PGvector(queryEmbedding)
);

}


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
        WHERE c.content ILIKE ?
        ORDER BY rf.path, c.start_line
        LIMIT 20
        """;

    return jdbcTemplate.query(
            sql,
            (rs, rowNum) -> {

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

                return new SearchResult(chunk, 0.0);
            },
            "%" + keyword + "%"
    );
}


}
