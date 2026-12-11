package devpilot_backend;

import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/indexing")
public class IndexingController {

    private final IndexingService indexingService;

    public IndexingController(IndexingService indexingService) {
        this.indexingService = indexingService;
    }

    @PostMapping("/{projectId}")
    public Repository indexRepository(
            @PathVariable Long projectId) {

        return indexingService.indexRepository(projectId);
    }
}