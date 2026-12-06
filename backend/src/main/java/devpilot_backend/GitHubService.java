package devpilot_backend;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;


@Service
public class GitHubService {

    private final RestClient restClient;

    public GitHubService() {
    String githubToken = System.getenv("GITHUB_TOKEN");

    RestClient.Builder builder = RestClient.builder()
            .baseUrl("https://api.github.com");

    if (githubToken != null && !githubToken.isBlank()) {
        builder.defaultHeader(
                "Authorization",
                "Bearer " + githubToken
        );
    }

    this.restClient = builder.build();
}

    // public GitHubRepository getRepository(String owner, String repository) {

    //     return restClient
    //             .get()
    //             .uri("/repos/{owner}/{repository}", owner, repository)
    //             .retrieve()
    //             .body(GitHubRepository.class);
    // }

    public GitHubRepository getRepository(
        String owner,
        String repository) {

    System.out.println("Testing GitHub RestClient...");

    return restClient
            .get()
            .uri("/repos/{owner}/{repository}", owner, repository)
            .header("User-Agent", "DevPilot")
            .retrieve()
            .body(GitHubRepository.class);
}

    public GitHubRepository getRepositoryFromUrl(String githubUrl) {

    String cleanedUrl = githubUrl.trim();

    if (!cleanedUrl.startsWith("https://github.com/")) {
        throw new IllegalArgumentException(
                "Invalid GitHub URL");
    }

    String path = cleanedUrl
            .replace("https://github.com/", "")
            .replaceAll("/$", "");

    String[] parts = path.split("/");

    if (parts.length != 2 ||
            parts[0].isBlank() ||
            parts[1].isBlank()) {

        throw new IllegalArgumentException(
                "Invalid GitHub repository URL");
    }

    String owner = parts[0];
    String repository = parts[1];

    return getRepository(owner, repository);
}

public List<GitHubFile> getRepositoryFiles(
        String owner,
        String repository) {

    List<GitHubFile> files = new ArrayList<>();

    getRepositoryFilesRecursive(
            owner,
            repository,
            "",
            files);

    return files;
}

private void getRepositoryFilesRecursive(
        String owner,
        String repository,
        String path,
        List<GitHubFile> files) {

    GitHubFile[] contents = restClient
            .get()
            .uri(uriBuilder -> uriBuilder
                    .path("/repos/{owner}/{repository}/contents/{path}")
                    .build(owner, repository, path))
            .retrieve()
            .body(GitHubFile[].class);

    if (contents == null) {
        return;
    }

    for (GitHubFile file : contents) {

        if ("file".equals(file.getType())
        && isSupportedFile(file.getPath())) {

    files.add(file);
}

        if ("dir".equals(file.getType())) {
            getRepositoryFilesRecursive(
                    owner,
                    repository,
                    file.getPath(),
                    files);
        }
    }
}


private boolean isSupportedFile(String path) {

    String lowerCasePath = path.toLowerCase();

    // Exclude generated and dependency directories
    if (lowerCasePath.contains("node_modules/")
            || lowerCasePath.contains("target/")
            || lowerCasePath.contains("dist/")
            || lowerCasePath.contains("build/")
            || lowerCasePath.contains(".git/")) {
        return false;
    }

    // Exclude generated and dependency lock files
    if (lowerCasePath.endsWith("package-lock.json")
            || lowerCasePath.endsWith("yarn.lock")
            || lowerCasePath.endsWith("pnpm-lock.yaml")) {
        return false;
    }

    return lowerCasePath.endsWith(".java")
            || lowerCasePath.endsWith(".js")
            || lowerCasePath.endsWith(".jsx")
            || lowerCasePath.endsWith(".ts")
            || lowerCasePath.endsWith(".tsx")
            || lowerCasePath.endsWith(".py")
            || lowerCasePath.endsWith(".html")
            || lowerCasePath.endsWith(".css")
            || lowerCasePath.endsWith(".md")
            || lowerCasePath.endsWith(".json")
            || lowerCasePath.endsWith(".xml")
            || lowerCasePath.endsWith(".yml")
            || lowerCasePath.endsWith(".yaml");
}


public String getFileContent(String downloadUrl) {

    return RestClient.builder()
            .build()
            .get()
            .uri(downloadUrl)
            .retrieve()
            .body(String.class);
}
}