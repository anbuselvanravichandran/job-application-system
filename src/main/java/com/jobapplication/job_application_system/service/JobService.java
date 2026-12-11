package com.jobapplication.job_application_system.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.jobapplication.job_application_system.entity.Job;
import com.jobapplication.job_application_system.repository.JobRepository;

@Service
public class JobService {

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    public List<Job> findAll() {
        return jobRepository.findAll();
    }

    public Optional<Job> findById(Long id) {
        return jobRepository.findById(id);
    }

    public Job save(Job job) {
        return jobRepository.save(job);
    }

    public Job update(Long id, Job updatedJob) {
        return jobRepository.findById(id)
                .map(existingJob -> {
                    existingJob.setTitle(updatedJob.getTitle());
                    existingJob.setCompanyName(updatedJob.getCompanyName());
                    existingJob.setLocation(updatedJob.getLocation());
                    existingJob.setSalary(updatedJob.getSalary());

                    return jobRepository.save(existingJob);
                })
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + id));
    }

    public void delete(Long id) {
        jobRepository.deleteById(id);
    }
}
