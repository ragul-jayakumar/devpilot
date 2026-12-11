
package devpilot_backend;

import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/dashboard")
public class DashboardStatsController {

    private final DashboardStatsService dashboardStatsService;

    public DashboardStatsController(
            DashboardStatsService dashboardStatsService) {
        this.dashboardStatsService = dashboardStatsService;
    }

    @GetMapping("/stats/{projectId}")
    public DashboardStatsResponse getStats(
            @PathVariable Long projectId) {

        return dashboardStatsService.getStats(projectId);
    }
}
