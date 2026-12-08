
package devpilot_backend;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class SourceValidationService {

    public List<RagResponse.SourceReference> validateSources(
            List<RagResponse.SourceReference> requestedSources,
            List<SearchResult> searchResults
    ) {

        if (requestedSources == null) {
            return List.of();
        }

        List<RagResponse.SourceReference> validSources =
                new ArrayList<>();

        for (RagResponse.SourceReference source : requestedSources) {

            // Check whether the citation has a valid file path
            // and starting line
            if (source.filePath() == null
                    || source.startLine() == null
                    || source.startLine() < 1) {

                continue;
            }

            // If the LLM does not provide an ending line,
            // treat it as a single-line citation
            final Integer endLine = source.endLine() != null
        ? source.endLine()
        : source.startLine();

            // Ending line cannot be before the starting line
            if (endLine < source.startLine()) {
                continue;
            }

            // Find a retrieved chunk containing the ENTIRE
            // citation range
            boolean isValid = searchResults.stream()
                    .anyMatch(result -> {

                        CodeChunk chunk = result.chunk();

                        // Check whether the file paths match
                        if (!chunk.getFile().getPath()
                                .equals(source.filePath())) {

                            return false;
                        }

                        // Check whether both citation boundaries
                        // are inside this same retrieved chunk
                        return source.startLine() >= chunk.getStartLine()
                                && endLine <= chunk.getEndLine();
                    });

            if (isValid) {

                validSources.add(
                        new RagResponse.SourceReference(
                                source.filePath(),
                                source.startLine(),
                                endLine
                        )
                );
            }
        }

        // Remove duplicate citations
        return validSources.stream()
                .distinct()
                .toList();
    }
}
