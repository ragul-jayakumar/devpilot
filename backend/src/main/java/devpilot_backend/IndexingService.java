
package devpilot_backend;

import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.Set;

@Service
public class IndexingService {

    private final ProjectService projectService;
    private final GitHubService gitHubService;
    private final RepositoryRepository repositoryRepository;
    private final RepositoryFileRepository repositoryFileRepository;
    private final CodeChunkRepository codeChunkRepository;
    private final ChunkingService chunkingService;
    private final EmbeddingService embeddingService;

    public IndexingService(
            ProjectService projectService,
            GitHubService gitHubService,
            RepositoryRepository repositoryRepository,
            RepositoryFileRepository repositoryFileRepository,
            CodeChunkRepository codeChunkRepository,
            ChunkingService chunkingService,
            EmbeddingService embeddingService) {

        this.projectService = projectService;
        this.gitHubService = gitHubService;
        this.repositoryRepository = repositoryRepository;
        this.repositoryFileRepository = repositoryFileRepository;
        this.codeChunkRepository = codeChunkRepository;
        this.chunkingService = chunkingService;
        this.embeddingService = embeddingService;
    }

    public Repository indexRepository(Long projectId) {

        // 1. Find the DevPilot project
        Project project = projectService.getProjectById(projectId);

        // 2. Get its GitHub URL
        String githubUrl = project.getGithubUrl();

        if (githubUrl == null || githubUrl.isBlank()) {
            throw new IllegalArgumentException(
                    "Project does not have a GitHub URL");
        }

        // 3. Retrieve GitHub repository information
        GitHubRepository githubRepository =
                gitHubService.getRepositoryFromUrl(githubUrl);

        // 4. Extract owner and repository name
        String[] parts = githubRepository.getFullName().split("/");

        String owner = parts[0];
        String name = parts[1];

        // 5. Find existing repository or create a new one
        Repository repository = repositoryRepository
                .findByProjectId(projectId)
                .orElse(new Repository());

        // 6. Set repository information
        repository.setProject(project);
        repository.setOwner(owner);
        repository.setName(name);
        repository.setUrl(githubRepository.getHtmlUrl());
        repository.setDefaultBranch(
                githubRepository.getDefaultBranch());

        repository.setIndexStatus("PENDING");

        // 7. Save repository metadata
        repository = repositoryRepository.save(repository);

        // 8. Fetch files from GitHub
        var files = gitHubService.getRepositoryFiles(owner, name);

        // 9. Process each file
        for (GitHubFile githubFile : files) {

            var existingFile = repositoryFileRepository
                    .findByRepository_IdAndPath(
                            repository.getId(),
                            githubFile.getPath());

            // Check whether the file already exists
            if (existingFile.isPresent()) {

                RepositoryFile savedFile = existingFile.get();

                // Compare GitHub SHA with stored SHA
                if (java.util.Objects.equals(
                        githubFile.getSha(),
                        savedFile.getSha())) {

                    var existingChunks =
                            codeChunkRepository.findByFileId(
                                    savedFile.getId());

                    // Skip unchanged files with existing chunks
                   if (!existingChunks.isEmpty()) {

    System.out.println(
            "UNCHANGED FILE - CHECKING EMBEDDINGS: "
                    + githubFile.getPath());

    embeddingService.generateMissingEmbeddings(
            savedFile.getId()
    );

    System.out.println(
            "UNCHANGED FILE - SKIPPING: "
                    + githubFile.getPath());

    continue;
}

                    System.out.println(
                            "CHUNKS MISSING - REPROCESSING: "
                                    + githubFile.getPath());
                }

                System.out.println(
                        "MODIFIED FILE: " + githubFile.getPath());

                // Delete chunks from the previous version
                codeChunkRepository.deleteByFileId(
                        savedFile.getId());

                System.out.println("OLD CHUNKS DELETED");

            } else {

                System.out.println(
                        "NEW FILE: " + githubFile.getPath());
            }

            // 10. Fetch actual source code
            String content = gitHubService.getFileContent(
                    githubFile.getDownloadUrl());

            System.out.println(
                    "CONTENT FETCHED: " + githubFile.getPath());

            // 11. Save new or modified file
            RepositoryFile repositoryFile = existingFile.orElse(
                    new RepositoryFile());

            repositoryFile.setRepository(repository);
            repositoryFile.setName(githubFile.getName());
            repositoryFile.setPath(githubFile.getPath());
            repositoryFile.setSha(githubFile.getSha());

            repositoryFile =
                    repositoryFileRepository.save(repositoryFile);

            // 12. Split source code into chunks
            var chunks = chunkingService.createChunks(
                    repositoryFile,
                    content);

            System.out.println(
                    "CHUNKS CREATED: " + chunks.size());

            // 13. Save chunks and generate their database IDs
            var savedChunks = codeChunkRepository.saveAll(chunks);

            System.out.println(
                    "CHUNKS SAVED: " + githubFile.getPath());

            // 14. Generate and save embeddings for each chunk
            for (CodeChunk chunk : savedChunks) {

                embeddingService.generateAndSave(
                        chunk.getId(),
                        chunk.getContent());

                System.out.println(
                        "EMBEDDING SAVED FOR CHUNK: "
                                + chunk.getId());
            }
        }

        // Collect paths of currently supported GitHub files
Set<String> currentPaths = new HashSet<>();

for (GitHubFile githubFile : files) {
    currentPaths.add(githubFile.getPath());
}

// Find previously indexed files
var existingFiles =
        repositoryFileRepository.findByRepositoryId(
                repository.getId()
        );

// Remove files that are no longer present or supported
for (RepositoryFile existingFile : existingFiles) {

    if (!currentPaths.contains(existingFile.getPath())) {

        System.out.println(
                "STALE FILE - DELETING: "
                        + existingFile.getPath()
        );

        // Delete child chunks first
        codeChunkRepository.deleteByFileId(
                existingFile.getId()
        );

        // Then delete the parent file record
        repositoryFileRepository.delete(existingFile);
    }
}

        // 15. Update indexing status
       repository.setIndexStatus("FILES_FETCHED");
repository.setLastIndexedAt(java.time.LocalDateTime.now());

return repositoryRepository.save(repository);
    }
}
