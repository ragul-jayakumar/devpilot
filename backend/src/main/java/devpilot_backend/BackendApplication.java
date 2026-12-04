package devpilot_backend;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    @Bean
    CommandLineRunner seedProjects(ProjectRepository projectRepository) {
        return args -> {

            if (projectRepository.count() == 0) {

                projectRepository.save(
                    new Project(
                        "DevPilot",
                        "AI-powered developer productivity platform",
                        "In Progress",
                        12,
                        "React, TypeScript, Spring Boot",
                        null
                    )
                );

                projectRepository.save(
                    new Project(
                        "E-Commerce App",
                        "Responsive online shopping application",
                        "Completed",
                        5,
                        "HTML, CSS, JavaScript",
                        null
                    )
                );

                projectRepository.save(
                    new Project(
                        "Sudoku App",
                        "Interactive Sudoku game",
                        "Completed",
                        2,
                        "HTML, CSS, JavaScript",
                        null
                    )
                );

                projectRepository.save(
                    new Project(
                        "Expense Tracker",
                        "Application for tracking personal expenses",
                        "In Progress",
                        8,
                        "React, TypeScript, Spring Boot",
                        null
                    )
                );
            }
        };
    }
}