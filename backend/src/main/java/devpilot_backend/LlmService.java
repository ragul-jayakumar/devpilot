
package devpilot_backend;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class LlmService {

    private final RestClient restClient;
    private final String chatModel;

    public LlmService(
            @Value("${ollama.base-url}") String ollamaBaseUrl,
            @Value("${ollama.chat-model}") String chatModel) {

        this.chatModel = chatModel;

        this.restClient = RestClient.builder()
                .baseUrl(ollamaBaseUrl)
                .build();
    }

    public String generateResponse(String prompt) {

        LlmRequest request = new LlmRequest(
                chatModel,
                prompt,
                false
        );

        LlmResponse response = restClient.post()
                .uri("/api/generate")
                .body(request)
                .retrieve()
                .body(LlmResponse.class);

        if (response == null || response.response() == null) {
            throw new RuntimeException("Failed to generate AI response");
        }

        return response.response();
    }

    public String generateJsonResponse(String prompt) {

        LlmJsonRequest request = new LlmJsonRequest(
                chatModel,
                prompt,
                false,
                "json"
        );

        LlmResponse response = restClient.post()
                .uri("/api/generate")
                .body(request)
                .retrieve()
                .body(LlmResponse.class);

        if (response == null || response.response() == null) {
            throw new RuntimeException("Failed to generate AI response");
        }

        return response.response();
    }

    public String expandSearchQuery(String question) {

        String prompt = """
                You are a search query expansion assistant for a
                codebase retrieval system.

                Your task is to rewrite the user's question into a
                search-friendly query for finding relevant source code.

                STRICT RULES:

                - Preserve the original meaning of the question.
                - Include technical concepts and relevant keywords
                  already present or clearly implied by the question.
                - Do not invent class names, method names,
                  variable names, API names, or file paths.
                - Do not assume which libraries or frameworks
                  the codebase uses.
                - Do not introduce specific implementation details
                  that are not mentioned in the question.
                - Keep the query concise and focused.
                - Do not answer the question.
                - Do not explain anything.
                - Return only the expanded search query.

                User question:
                """ + question;

        return generateResponse(prompt).trim();
    }

    private record LlmRequest(
            String model,
            String prompt,
            boolean stream
    ) {}

    private record LlmJsonRequest(
            String model,
            String prompt,
            boolean stream,
            String format
    ) {}

    private record LlmResponse(String response) {}
}
