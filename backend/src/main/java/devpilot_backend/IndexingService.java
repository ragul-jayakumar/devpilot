package devpilot_backend;

import org.springframework.stereotype.Service;

@Service
public class IndexingService {

    private final ProjectService projectService;
    private final GitHubService gitHubService;
    private final RepositoryRepository repositoryRepository;
    private final RepositoryFileRepository repositoryFileRepository;
    private final CodeChunkRepository codeChunkRepository;
    private final ChunkingService chunkingService;

    public IndexingService(
        ProjectService projectService,
        GitHubService gitHubService,
        RepositoryRepository repositoryRepository,
        RepositoryFileRepository repositoryFileRepository,
        CodeChunkRepository codeChunkRepository,
        ChunkingService chunkingService) {

    this.projectService = projectService;
    this.gitHubService = gitHubService;
    this.repositoryRepository = repositoryRepository;
    this.repositoryFileRepository = repositoryFileRepository;
    this.codeChunkRepository = codeChunkRepository;
    this.chunkingService = chunkingService;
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

        // 5. Check whether this repository is already registered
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

        // Metadata is saved, but source files aren't indexed yet
        repository.setIndexStatus("PENDING");

        // 7. Save in PostgreSQL
        // Save repository metadata first
repository = repositoryRepository.save(repository);

// Fetch files from GitHub
var files = gitHubService.getRepositoryFiles(owner, name);

// Save or update each file

for (GitHubFile githubFile : files) {

    var existingFile = repositoryFileRepository
            .findByRepository_IdAndPath(
                    repository.getId(),
                    githubFile.getPath());

    // Check whether the file already exists
    if (existingFile.isPresent()) {

        RepositoryFile savedFile = existingFile.get();

        // Check whether the file has changed
        if (java.util.Objects.equals(
                githubFile.getSha(),
                savedFile.getSha())) {

            System.out.println(
                    "UNCHANGED FILE - SKIPPING: "
                    + githubFile.getPath());

            continue;
        }

        System.out.println(
        "MODIFIED FILE: " + githubFile.getPath());

// Remove chunks generated from the previous version
codeChunkRepository.deleteByFileId(savedFile.getId());

System.out.println("OLD CHUNKS DELETED");

    } else {

        System.out.println(
                "NEW FILE: " + githubFile.getPath());
    }

    String content = gitHubService.getFileContent(
        githubFile.getDownloadUrl()
);

System.out.println("CONTENT FETCHED: " + githubFile.getPath());

    // Save new or modified file
    RepositoryFile repositoryFile = existingFile.orElse(
            new RepositoryFile());

    repositoryFile.setRepository(repository);
    repositoryFile.setName(githubFile.getName());
    repositoryFile.setPath(githubFile.getPath());
    repositoryFile.setSha(githubFile.getSha());

    // Save the file first to generate its database ID
repositoryFile = repositoryFileRepository.save(repositoryFile);

// Split the file content into chunks
var chunks = chunkingService.createChunks(
        repositoryFile,
        content
);

System.out.println(
        "CHUNKS CREATED: " + chunks.size()
);

// Save all chunks in PostgreSQL
codeChunkRepository.saveAll(chunks);

System.out.println(
        "CHUNKS SAVED: " + githubFile.getPath()
);
}


repository.setIndexStatus("FILES_FETCHED");

return repositoryRepository.save(repository);
    }
}