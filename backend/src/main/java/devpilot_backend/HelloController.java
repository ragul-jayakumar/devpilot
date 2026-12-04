package devpilot_backend;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class HelloController {

    @GetMapping("/api/hello")
    public String hello() {
        return "Hello from DevPilot Backend!";
    }





    // Testing DevPilot incremental indexing
    // Testing modified file detection - version 2
    // Testing DevPilot content fetching - version 3
    // Testing DevPilot chunk generation
}