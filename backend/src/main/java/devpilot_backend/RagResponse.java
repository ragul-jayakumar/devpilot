
package devpilot_backend;

import java.util.List;

public record RagResponse(
        String answer,
        List<SourceReference> sources
) {
    public record SourceReference(
            String filePath,
            Integer startLine,
            Integer endLine
    ) {}
}
