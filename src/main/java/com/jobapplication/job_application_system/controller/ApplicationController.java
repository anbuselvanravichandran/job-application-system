package com.jobapplication.job_application_system.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.jobapplication.job_application_system.entity.Application;
import com.jobapplication.job_application_system.service.ApplicationService;
import com.jobapplication.job_application_system.service.StorageService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;
    private final StorageService storageService;

    public ApplicationController(
            ApplicationService applicationService,
            StorageService storageService) {

        this.applicationService = applicationService;
        this.storageService = storageService;
    }

    // Get all applications
    @GetMapping
    public ResponseEntity<List<Application>> getAllApplications() {

        return ResponseEntity.ok(
                applicationService.findAll()
        );
    }

    // Get application by ID
    @GetMapping("/{id}")
    public ResponseEntity<Application> getApplicationById(
            @PathVariable Long id) {

        return applicationService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Create application with resume
    @PostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> createApplication(

            @RequestPart("application")
            @Valid Application application,

            BindingResult bindingResult,

            @RequestPart("resume")
            MultipartFile resume) {

        // Bean validation
        if (bindingResult.hasErrors()) {

            String errorMessage = bindingResult
                    .getFieldErrors()
                    .stream()
                    .map(error ->
                            error.getField()
                            + ": "
                            + error.getDefaultMessage()
                    )
                    .findFirst()
                    .orElse("Invalid application data");

            return ResponseEntity
                    .badRequest()
                    .body(errorMessage);
        }

        // Additional validation
        String validationError =
                validateAdditionalRules(application);

        if (validationError != null) {

            return ResponseEntity
                    .badRequest()
                    .body(validationError);
        }

        String storedFilename = null;

        try {

            // Resume is mandatory
            if (resume == null || resume.isEmpty()) {

                return ResponseEntity
                        .badRequest()
                        .body("Resume file is required");
            }

            // Store resume safely
            storedFilename =
                    storageService.store(resume);

            application.setResume(storedFilename);

            // Save application
            Application savedApplication =
                    applicationService.save(application);

            return ResponseEntity.ok(savedApplication);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());

        } catch (Exception e) {

            // Delete uploaded file if database save fails
            if (storedFilename != null) {

                try {
                    storageService.delete(storedFilename);
                } catch (Exception ignored) {
                }
            }

            return ResponseEntity
                    .internalServerError()
                    .body("Unable to submit application");
        }
    }

    // Open/download resume
    @GetMapping("/resume/{fileName}")
    public ResponseEntity<Resource> downloadResume(
            @PathVariable String fileName) {

        try {

            Resource resource =
                    storageService.load(fileName);

            String contentType =
                    determineContentType(fileName);

            return ResponseEntity
                    .ok()
                    .contentType(
                            MediaType.parseMediaType(contentType)
                    )
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\""
                                    + fileName
                                    + "\""
                    )
                    .body(resource);

        } catch (Exception e) {

            return ResponseEntity
                    .notFound()
                    .build();
        }
    }

    // Delete application
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(
            @PathVariable Long id) {

        return applicationService
                .findById(id)
                .map(application -> {

                    // Delete resume from storage
                    if (application.getResume() != null
                            && !application.getResume().isBlank()) {

                        try {
                            storageService.delete(
                                    application.getResume()
                            );
                        } catch (Exception ignored) {
                        }
                    }

                    // Delete database record
                    applicationService.delete(id);

                    return ResponseEntity
                            .noContent()
                            .<Void>build();
                })
                .orElse(
                        ResponseEntity
                                .notFound()
                                .build()
                );
    }

    // Additional application validation
    private String validateAdditionalRules(
            Application application) {

        String phone = application.getPhone();

        // Reject repeated numbers
        if (phone != null
                && phone.matches("(\\d)\\1{9}")) {

            return "Phone number cannot contain the same digit repeated 10 times";
        }

        // Gender
        if (!List.of(
                "Male",
                "Female",
                "Other"
        ).contains(application.getGender())) {

            return "Invalid gender";
        }

        // Degree
        if (!List.of(
                "B.E",
                "B.Tech",
                "B.Sc",
                "BCA",
                "MCA",
                "M.Tech"
        ).contains(application.getDegree())) {

            return "Invalid degree";
        }

        // Department
        if (!List.of(
                "Computer Science Engineering",
                "Information Technology",
                "Electronics and Communication",
                "Electrical Engineering",
                "Mechanical Engineering",
                "Civil Engineering"
        ).contains(application.getDepartment())) {

            return "Invalid department";
        }

        return null;
    }

    // Determine resume content type
    private String determineContentType(
            String fileName) {

        String lowerFileName =
                fileName.toLowerCase();

        if (lowerFileName.endsWith(".pdf")) {

            return "application/pdf";
        }

        if (lowerFileName.endsWith(".doc")) {

            return "application/msword";
        }

        if (lowerFileName.endsWith(".docx")) {

            return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        }

        return "application/octet-stream";
    }
}