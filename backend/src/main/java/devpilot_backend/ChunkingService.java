package devpilot_backend;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class ChunkingService {

    private static final int CHUNK_SIZE = 50;
    private static final int OVERLAP = 10;

    public List<CodeChunk> createChunks(
            RepositoryFile file,
            String content
    ) {
        List<CodeChunk> chunks = new ArrayList<>();

        String[] lines = content.split("\\R");

        int startLine = 0;
        int chunkIndex = 0;

        while (startLine < lines.length) {

            int endLine = Math.min(
                    startLine + CHUNK_SIZE,
                    lines.length
            );

            StringBuilder chunkContent = new StringBuilder();

            for (int i = startLine; i < endLine; i++) {
                chunkContent.append(lines[i]).append("\n");
            }

            CodeChunk chunk = new CodeChunk();

            chunk.setFile(file);
            chunk.setChunkIndex(chunkIndex);
            chunk.setContent(chunkContent.toString());
            chunk.setStartLine(startLine + 1);
            chunk.setEndLine(endLine);

            chunks.add(chunk);

            chunkIndex++;

            if (endLine == lines.length) {
    break;
}

startLine = endLine - OVERLAP;
        }

        return chunks;
    }
}