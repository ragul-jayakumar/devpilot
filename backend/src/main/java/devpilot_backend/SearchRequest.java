
package devpilot_backend;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SearchRequest(
        @NotNull Long projectId,
        @NotBlank String question
) {
}
