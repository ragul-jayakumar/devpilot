package devpilot_backend;

import com.fasterxml.jackson.annotation.JsonProperty;

public class GitHubFile {

    private String name;
    private String path;
    private String type;
    @JsonProperty("download_url")
    private String downloadUrl;
    private String sha;

    public GitHubFile() {
    }

    public GitHubFile(
            String name,
            String path,
            String type,
            String downloadUrl) {

        this.name = name;
        this.path = path;
        this.type = type;
        this.downloadUrl = downloadUrl;
    }

    public String getName() {
        return name;
    }

    public String getPath() {
        return path;
    }

    public String getType() {
        return type;
    }

    public String getDownloadUrl() {
        return downloadUrl;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setPath(String path) {
        this.path = path;
    }

    public void setType(String type) {
        this.type = type;
    }

    public void setDownloadUrl(String downloadUrl) {
        this.downloadUrl = downloadUrl;
    }

    public String getSha() {
    return sha;
}

public void setSha(String sha) {
    this.sha = sha;
}
}