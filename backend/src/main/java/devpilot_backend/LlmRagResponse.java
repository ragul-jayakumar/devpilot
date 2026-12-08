package devpilot_backend;

import java.util.List;

public record LlmRagResponse(
        String answer,
        List<RagResponse.SourceReference> sources
) {}