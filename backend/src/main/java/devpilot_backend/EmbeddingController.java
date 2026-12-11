
package devpilot_backend;

import java.util.List;

import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/embeddings")
public class EmbeddingController {

    private final EmbeddingService embeddingService;
    private final EmbeddingRepository embeddingRepository;

    private final VectorSearchRepository vectorSearchRepository;


    public EmbeddingController(
            EmbeddingService embeddingService,
            EmbeddingRepository embeddingRepository,
            VectorSearchRepository vectorSearchRepository) {

        this.embeddingService = embeddingService;
        this.embeddingRepository = embeddingRepository;
        this.vectorSearchRepository = vectorSearchRepository;
    }

@PostMapping("/{chunkId}")
public String generateAndSave(
        @PathVariable Long chunkId) {

    // 1. Retrieve actual source code
    String content =
            embeddingRepository.getChunkContent(chunkId);

    // 2. Generate embedding from that source code
    float[] embedding =
            embeddingService.generateEmbedding(content);

    // 3. Save embedding against the same chunk
    embeddingRepository.saveEmbedding(chunkId, embedding);

    return "Embedding generated and saved. Dimensions: "
            + embedding.length;
}


@GetMapping("/search/{chunkId}")
public List<SearchResult> searchSimilarChunks(
        @PathVariable Long chunkId) {

    String content =
            embeddingRepository.getChunkContent(chunkId);

    float[] queryEmbedding =
            embeddingService.generateEmbedding(content);

    return vectorSearchRepository.searchSimilarChunks(queryEmbedding);
}



@PostMapping("/search")
public List<SearchResult> searchByQuestion(
        @RequestBody SearchRequest request) {

    String question = request.question();

    float[] queryEmbedding =
            embeddingService.generateEmbedding(question);

    return vectorSearchRepository.searchSimilarChunks(queryEmbedding);
}


@GetMapping("/keyword-search")
public List<SearchResult> searchByKeyword(
        @RequestParam String keyword) {

    return vectorSearchRepository.searchByKeyword(keyword);
}

}
