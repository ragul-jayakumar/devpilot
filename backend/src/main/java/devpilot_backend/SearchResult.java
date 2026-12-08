package devpilot_backend;

public record SearchResult(
        CodeChunk chunk,
        double distance
) {}