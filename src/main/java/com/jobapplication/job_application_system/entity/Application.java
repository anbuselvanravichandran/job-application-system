package com.jobapplication.job_application_system.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

@Entity
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Full name is required")
    @Pattern(
            regexp = "[A-Za-z ]+",
            message = "Full name must contain alphabets and spaces only"
    )
    private String applicantName;

    @NotNull(message = "Age is required")
    @Min(value = 18, message = "Age must be at least 18")
    @Max(value = 60, message = "Age must not exceed 60")
    private Integer age;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    private String email;

    @NotBlank(message = "Phone number is required")
    @Pattern(
            regexp = "[6-9][0-9]{9}",
            message = "Phone number must contain exactly 10 digits and start with 6-9"
    )
    private String phone;

    @NotBlank(message = "Gender is required")
    private String gender;

    @NotBlank(message = "College is required")
    private String college;

    @NotBlank(message = "Degree is required")
    private String degree;

    @NotBlank(message = "Department is required")
    private String department;

    @NotNull(message = "10th percentage is required")
    @DecimalMin(value = "60.0", message = "10th percentage must be at least 60")
    @DecimalMax(value = "100.0", message = "10th percentage must not exceed 100")
    private Double tenthPercentage;

    @NotNull(message = "12th percentage is required")
    @DecimalMin(value = "60.0", message = "12th percentage must be at least 60")
    @DecimalMax(value = "100.0", message = "12th percentage must not exceed 100")
    private Double twelfthPercentage;

    @NotNull(message = "CGPA is required")
    @DecimalMin(value = "6.0", message = "CGPA must be at least 6")
    @DecimalMax(value = "10.0", message = "CGPA must not exceed 10")
    private Double cgpa;

    @NotNull(message = "Graduation year is required")
    @Min(value = 1990, message = "Graduation year must be at least 1990")
    @Max(value = 2027, message = "Graduation year must not exceed 2027")
    private Integer graduationYear;

    @NotBlank(message = "Technical skills are required")
    private String skills;

    private String resume;

    private String about;

    private Long jobId;

    public Application() {
    }

    public Long getId() {
        return id;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public void setApplicantName(String applicantName) {
        this.applicantName = applicantName;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getCollege() {
        return college;
    }

    public void setCollege(String college) {
        this.college = college;
    }

    public String getDegree() {
        return degree;
    }

    public void setDegree(String degree) {
        this.degree = degree;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Double getTenthPercentage() {
        return tenthPercentage;
    }

    public void setTenthPercentage(Double tenthPercentage) {
        this.tenthPercentage = tenthPercentage;
    }

    public Double getTwelfthPercentage() {
        return twelfthPercentage;
    }

    public void setTwelfthPercentage(Double twelfthPercentage) {
        this.twelfthPercentage = twelfthPercentage;
    }

    public Double getCgpa() {
        return cgpa;
    }

    public void setCgpa(Double cgpa) {
        this.cgpa = cgpa;
    }

    public Integer getGraduationYear() {
        return graduationYear;
    }

    public void setGraduationYear(Integer graduationYear) {
        this.graduationYear = graduationYear;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public String getResume() {
        return resume;
    }

    public void setResume(String resume) {
        this.resume = resume;
    }

    public String getAbout() {
        return about;
    }

    public void setAbout(String about) {
        this.about = about;
    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }
}