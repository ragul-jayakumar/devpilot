
package devpilot_backend;

import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;

import tools.jackson.databind.ObjectMapper;

@Service
public class RagService {

    private final EmbeddingService embeddingService;
    private final VectorSearchRepository vectorSearchRepository;
    private final LlmService llmService;
    private final ObjectMapper objectMapper;
    private final SourceValidationService sourceValidationService;

    public RagService(
            EmbeddingService embeddingService,
            VectorSearchRepository vectorSearchRepository,
            LlmService llmService,
            ObjectMapper objectMapper,
            SourceValidationService sourceValidationService) {

        this.embeddingService = embeddingService;
        this.vectorSearchRepository = vectorSearchRepository;
        this.llmService = llmService;
        this.objectMapper = objectMapper;
        this.sourceValidationService = sourceValidationService;
    }

    public RagResponse answerQuestion(String question) {

        // Step 1: Expand the user's question
        String expandedQuery =
                llmService.expandSearchQuery(question);

        System.out.println("ORIGINAL QUESTION: " + question);
        System.out.println("EXPANDED QUERY: " + expandedQuery);

        // Step 2: Generate embedding from the expanded query
        float[] questionEmbedding =
                embeddingService.generateEmbedding(expandedQuery);

        // Step 3: Perform vector search
        List<SearchResult> vectorResults =
                vectorSearchRepository.searchSimilarChunks(
                        questionEmbedding
                );

        // Step 4: Combine keyword and vector results
        Map<Long, SearchResult> combinedResults =
                new LinkedHashMap<>();

        // Ignore generic words
        Set<String> ignoredWords = Set.of(
                "how", "does", "from", "what",
                "when", "where", "which", "with",
                "that", "this", "into", "using",
                "your", "are", "the", "and",
                "devpilot", "github", "repository",
                "source", "files", "directories",
                "explain", "calls", "methods",
                "involved", "fetch"
        );

        // Extract keywords from the original question
        String[] keywords = question.split("[^a-zA-Z0-9_]+");

        // First, add keyword search results
        for (String rawKeyword : keywords) {

            String keyword = rawKeyword.toLowerCase();

            if (keyword.equals("recursively")) {
                keyword = "recursive";
            }

            if (keyword.length() < 4
                    || ignoredWords.contains(keyword)) {
                continue;
            }

            List<SearchResult> keywordResults =
                    vectorSearchRepository.searchByKeyword(keyword);

            for (SearchResult result : keywordResults) {

                combinedResults.putIfAbsent(
                        result.chunk().getId(),
                        result
                );
            }
        }

        // Next, add the top 5 vector results
        for (SearchResult result : vectorResults.stream()
                .limit(5)
                .toList()) {

            combinedResults.putIfAbsent(
                    result.chunk().getId(),
                    result
            );
        }

        // Keep a maximum of 8 results for the LLM
        List<SearchResult> searchResults =
                combinedResults.values()
                        .stream()
                        .limit(8)
                        .toList();

        System.out.println(
                "TOTAL COMBINED RESULTS: " + searchResults.size()
        );

        // Step 5: Display retrieved chunks for debugging
        System.out.println(
                "\n========== RAG RETRIEVAL RESULTS =========="
        );

        for (SearchResult result : searchResults) {

            CodeChunk chunk = result.chunk();

            System.out.println(
                    "FILE: " + chunk.getFile().getPath()
            );

            System.out.println(
                    "LINES: " + chunk.getStartLine()
                            + "-" + chunk.getEndLine()
            );

            System.out.println(
                    "DISTANCE: " + result.distance()
            );

            System.out.println(
                    "------------------------------------------"
            );
        }

        System.out.println(
                "==========================================\n"
        );

        // Step 6: Build the LLM prompt
        StringBuilder prompt = new StringBuilder();

        prompt.append("""
        You are DevPilot, an AI assistant that helps developers
        understand their codebases.

        Answer using only the provided code context.

        If the context does not contain the answer,
        clearly say that you could not find the answer.

        Do not invent classes, methods, or file paths.

        Return your response as valid JSON using this structure:

        {
          "answer": "Your explanation here",
          "sources": [
            {
              "filePath": "exact file path from the context",
              "startLine": 1,
              "endLine": 50
            }
          ]
        }

        Source selection rules:
        - Include only files that directly support your answer.
        - Use only file paths and line ranges present in the context.
        - Do not include unrelated files.
        - If no source supports the answer, return an empty sources array.
        - Return JSON only. Do not include Markdown code fences.
        - Every source MUST include both startLine and endLine.
        - Never omit endLine.
        - Use the smallest continuous line range that covers
          the relevant implementation.
        - When explaining a method, cite the lines containing
          its actual implementation.
        - When explaining recursion, include the lines containing
          the recursive method declaration, API call, and
          recursive self-invocation.
        - Do not cite only the first line of a method.
        - Do not cite a file merely because it participates
          in the overall workflow.

        CODE CONTEXT:
        """);

        for (SearchResult result : searchResults) {

            CodeChunk chunk = result.chunk();

            prompt.append("\nFile: ")
                    .append(chunk.getFile().getPath());

            prompt.append("\nLines: ")
                    .append(chunk.getStartLine())
                    .append("-")
                    .append(chunk.getEndLine());

            prompt.append("\nCode:\n")
                    .append(chunk.getContent())
                    .append("\n--------------------\n");
        }

        prompt.append("\nUSER QUESTION:\n")
                .append(question);

        // Step 7: Generate AI answer
        String llmResponse =
                llmService.generateJsonResponse(prompt.toString());

        System.out.println("\n========== RAW LLM RESPONSE ==========");
        System.out.println(llmResponse);
        System.out.println("======================================\n");

        // Step 8: Parse AI response
        LlmRagResponse parsedResponse;

        try {
            parsedResponse = objectMapper.readValue(
                    llmResponse,
                    LlmRagResponse.class
            );
        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to parse AI response as JSON", e
            );
        }

        // Step 9: Validate sources
        List<RagResponse.SourceReference> validSources =
                sourceValidationService.validateSources(
                        parsedResponse.sources(),
                        searchResults
                );

        // Step 10: Return answer and sources
        return new RagResponse(
                parsedResponse.answer(),
                validSources
        );
    }
}
