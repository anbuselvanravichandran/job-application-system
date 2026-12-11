package com.jobapplication.job_application_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobapplication.job_application_system.entity.Application;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
}