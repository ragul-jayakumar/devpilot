
package devpilot_backend;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class EmbeddingService {

    private final RestClient restClient;
    private final EmbeddingRepository embeddingRepository;
    private final String embeddingModel;

    public EmbeddingService(
            EmbeddingRepository embeddingRepository,
            @Value("${ollama.base-url}") String ollamaBaseUrl,
            @Value("${ollama.embedding-model}") String embeddingModel) {

        this.embeddingRepository = embeddingRepository;
        this.embeddingModel = embeddingModel;

        this.restClient = RestClient.builder()
                .baseUrl(ollamaBaseUrl)
                .build();
    }

    public float[] generateEmbedding(String content) {

        EmbeddingRequest request = new EmbeddingRequest(
                embeddingModel,
                content
        );

        EmbeddingResponse response = restClient.post()
                .uri("/api/embed")
                .body(request)
                .retrieve()
                .body(EmbeddingResponse.class);

        if (response == null ||
                response.embeddings() == null ||
                response.embeddings().isEmpty()) {
            throw new RuntimeException("Failed to generate embedding");
        }

        List<Double> values = response.embeddings().get(0);

        if (values.size() != 768) {
            throw new RuntimeException(
                    "Unexpected embedding dimensions: " + values.size()
            );
        }

        float[] embedding = new float[values.size()];

        for (int i = 0; i < values.size(); i++) {
            embedding[i] = values.get(i).floatValue();
        }

        return embedding;
    }

    public void generateAndSave(Long chunkId, String content) {

        float[] embedding = generateEmbedding(content);

        embeddingRepository.saveEmbedding(chunkId, embedding);
    }

    public void generateMissingEmbeddings(Long fileId) {

        var missingChunkIds =
                embeddingRepository.findChunksWithoutEmbeddings(fileId);

        System.out.println(
                "MISSING EMBEDDINGS: " + missingChunkIds.size()
        );

        for (Long chunkId : missingChunkIds) {

            String content =
                    embeddingRepository.getChunkContent(chunkId);

            generateAndSave(chunkId, content);

            System.out.println(
                    "EMBEDDING GENERATED FOR CHUNK: " + chunkId
            );
        }
    }

    private record EmbeddingRequest(
            String model,
            String input
    ) {}

    private record EmbeddingResponse(
            List<List<Double>> embeddings
    ) {}
}
