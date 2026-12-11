package com.jobapplication.job_application_system.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class StorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS =
            Set.of("pdf", "doc", "docx");

    private final Path uploadDirectory;

    public StorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadDirectory = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        try {
            Files.createDirectories(this.uploadDirectory);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
    }

    public String store(MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Resume file is required");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Resume file must not exceed 5 MB"
            );
        }

        String originalFilename = file.getOriginalFilename();

        if (originalFilename == null || originalFilename.isBlank()) {
            throw new IllegalArgumentException("Invalid resume filename");
        }

        String cleanedFilename =
                StringUtils.cleanPath(originalFilename);

        String extension = getExtension(cleanedFilename);

        if (!ALLOWED_EXTENSIONS.contains(extension.toLowerCase())) {
            throw new IllegalArgumentException(
                    "Only PDF, DOC and DOCX files are allowed"
            );
        }

        String safeFilename =
                UUID.randomUUID() + "_" + Paths.get(cleanedFilename).getFileName();

        Path destination =
                uploadDirectory.resolve(safeFilename).normalize();

        if (!destination.getParent().equals(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(
                    inputStream,
                    destination,
                    StandardCopyOption.REPLACE_EXISTING
            );
        }

        return safeFilename;
    }

    public Resource load(String filename) {

        try {
            Path filePath =
                    uploadDirectory.resolve(filename)
                            .normalize();

            if (!filePath.getParent().equals(uploadDirectory)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            Resource resource =
                    new UrlResource(filePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return resource;
            }

            throw new RuntimeException("Resume file not found");

        } catch (Exception e) {
            throw new RuntimeException("Could not load resume", e);
        }
    }

    public void delete(String filename) {

        if (filename == null || filename.isBlank()) {
            return;
        }

        try {
            Path filePath =
                    uploadDirectory.resolve(filename)
                            .normalize();

            if (!filePath.getParent().equals(uploadDirectory)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            Files.deleteIfExists(filePath);

        } catch (IOException e) {
            throw new RuntimeException("Could not delete resume", e);
        }
    }

    private String getExtension(String filename) {

        int lastDot = filename.lastIndexOf('.');

        if (lastDot == -1 || lastDot == filename.length() - 1) {
            return "";
        }

        return filename.substring(lastDot + 1);
    }
}