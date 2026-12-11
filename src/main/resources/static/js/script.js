(() => {
    "use strict";

    const API_URL = "";

    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];

    const form = document.getElementById("applicationForm");
    const submitBtn = document.getElementById("submitBtn");
    const buttonText = document.getElementById("buttonText");
    const loader = document.getElementById("loader");
    const resumeInput = document.getElementById("resume");
    const uploadBox = document.getElementById("uploadBox");
    const uploadText = document.getElementById("uploadText");
    const uploadSubtext = document.getElementById("uploadSubtext");
    const successModal = document.getElementById("successModal");
    const successCloseBtn = document.getElementById("successCloseBtn");

    const dropdownDefaults = {
        gender: "Select Gender",
        college: "Select your college",
        degree: "Select Degree",
        department: "Select Department",
        graduationYear: "Select Year"
    };

    function $(id) {
        return document.getElementById(id);
    }

    function setError(id, message) {
        const field = $(id);
        const error = $(id + "Error");
        if (field) field.classList.add("invalid");
        if (error) error.textContent = message || "";
    }

    function clearError(id) {
        const field = $(id);
        const error = $(id + "Error");
        if (field) field.classList.remove("invalid");
        if (error) error.textContent = "";
    }

    function clearAllErrors() {
        [
            "name", "age", "email", "phone", "gender", "college",
            "degree", "department", "tenth", "twelfth",
            "cgpa", "graduationYear", "skills", "resume"
        ].forEach(clearError);

        if (uploadBox) uploadBox.classList.remove("invalid");
    }

    // ---------------- CUSTOM DROPDOWNS ----------------

    function closeAllDropdowns(except = null) {
        document.querySelectorAll(".custom-select.open").forEach(dropdown => {
            if (dropdown !== except) {
                dropdown.classList.remove("open");
                const selected = dropdown.querySelector(".select-selected");
                if (selected) selected.setAttribute("aria-expanded", "false");
            }
        });
    }

    function openDropdown(dropdown) {
        closeAllDropdowns(dropdown);
        dropdown.classList.add("open");
        const selected = dropdown.querySelector(".select-selected");
        if (selected) selected.setAttribute("aria-expanded", "true");
    }

    document.querySelectorAll(".custom-select").forEach(dropdown => {
        const selected = dropdown.querySelector(".select-selected");
        const options = dropdown.querySelectorAll(".select-option");
        const name = dropdown.dataset.name;
        const hiddenInput = $(name);

        selected.addEventListener("click", event => {
            event.stopPropagation();
            dropdown.classList.contains("open")
                ? closeAllDropdowns()
                : openDropdown(dropdown);
        });

        selected.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                dropdown.classList.contains("open")
                    ? closeAllDropdowns()
                    : openDropdown(dropdown);
            }

            if (event.key === "Escape") {
                closeAllDropdowns();
            }
        });

        options.forEach(option => {
            option.addEventListener("click", event => {
                event.stopPropagation();

                const value = option.dataset.value;
                hiddenInput.value = value;

                selected.querySelector("span:first-child").textContent =
                    option.textContent.trim();

                dropdown.classList.remove("open");
                selected.setAttribute("aria-expanded", "false");

                clearError(name);
            });
        });
    });

    document.addEventListener("click", () => closeAllDropdowns());

    // ---------------- INPUT RESTRICTIONS ----------------

    const nameInput = $("name");
    const phoneInput = $("phone");
    const cgpaInput = $("cgpa");

    nameInput.addEventListener("input", () => {
        // Requirement: alphabets and spaces only.
        nameInput.value = nameInput.value
            .replace(/[^A-Za-z ]/g, "")
            .replace(/\s{2,}/g, " ")
            .replace(/^\s+/, "");

        clearError("name");
    });

    phoneInput.addEventListener("input", () => {
        // Requirement: exactly digits, maximum 10.
        phoneInput.value = phoneInput.value
            .replace(/\D/g, "")
            .slice(0, 10);

        clearError("phone");
    });

    cgpaInput.addEventListener("input", () => {
        // Allow values such as 6, 6.5, 8.47, 10.
        let value = cgpaInput.value.replace(/[^0-9.]/g, "");
        const firstDot = value.indexOf(".");

        if (firstDot !== -1) {
            value =
                value.slice(0, firstDot + 1) +
                value.slice(firstDot + 1).replace(/\./g, "");
        }

        cgpaInput.value = value;
        clearError("cgpa");
    });

    ["age", "email", "tenth", "twelfth", "skills"].forEach(id => {
        const field = $(id);
        if (!field) return;
        field.addEventListener("input", () => clearError(id));
    });

    // ---------------- RESUME UPLOAD ----------------

    function resetUploadText() {
        uploadText.textContent = "Upload your resume";
        uploadSubtext.textContent = "PDF, DOC or DOCX • Maximum 5MB";
        uploadBox.classList.remove("invalid", "dragover");
    }

    function validateResumeFile(file, showMessage = true) {
        if (!file) {
            if (showMessage) setError("resume", "Please select your resume.");
            uploadBox.classList.add("invalid");
            return false;
        }

        const lowerName = file.name.toLowerCase();
        const validExtension = ALLOWED_EXTENSIONS.some(ext => lowerName.endsWith(ext));

        if (!validExtension) {
            if (showMessage) {
                setError("resume", "Only PDF, DOC and DOCX files are allowed.");
            }
            uploadBox.classList.add("invalid");
            return false;
        }

        if (file.size > MAX_FILE_SIZE) {
            if (showMessage) {
                setError("resume", "Resume file size must not exceed 5 MB.");
            }
            uploadBox.classList.add("invalid");
            return false;
        }

        clearError("resume");
        uploadBox.classList.remove("invalid");

        uploadText.textContent = file.name;
        uploadSubtext.textContent =
            `${(file.size / (1024 * 1024)).toFixed(2)} MB • ${file.type || "Resume file"}`;

        return true;
    }

    resumeInput.addEventListener("change", () => {
        const file = resumeInput.files[0];
        if (!validateResumeFile(file)) {
            resumeInput.value = "";
            resetUploadText();
        }
    });

    ["dragenter", "dragover"].forEach(eventName => {
        uploadBox.addEventListener(eventName, event => {
            event.preventDefault();
            uploadBox.classList.add("dragover");
        });
    });

    ["dragleave", "drop"].forEach(eventName => {
        uploadBox.addEventListener(eventName, event => {
            event.preventDefault();
            uploadBox.classList.remove("dragover");
        });
    });

    uploadBox.addEventListener("drop", event => {
        const file = event.dataTransfer.files[0];
        if (!file) return;

        try {
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(file);
            resumeInput.files = dataTransfer.files;
        } catch (_) {
            // Browser fallback: user can use the normal file picker.
        }

        if (!validateResumeFile(file)) {
            resumeInput.value = "";
            resetUploadText();
        }
    });

    // ---------------- VALIDATION ----------------

    function validateForm() {
        clearAllErrors();

        const name = nameInput.value.trim();
        const age = $("age").value.trim();
        const email = $("email").value.trim();
        const phone = phoneInput.value.trim();

        const gender = $("gender").value.trim();
        const college = $("college").value.trim();
        const degree = $("degree").value.trim();
        const department = $("department").value.trim();

        const tenth = $("tenth").value.trim();
        const twelfth = $("twelfth").value.trim();
        const cgpa = cgpaInput.value.trim();
        const graduationYear = $("graduationYear").value.trim();
        const skills = $("skills").value.trim();

        const resumeFile = resumeInput.files[0];

        // NAME
        if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name)) {
            setError("name", "Name should contain alphabets and spaces only.");
            nameInput.focus();
            return false;
        }

        // AGE
        const ageNumber = Number(age);
        if (
            age === "" ||
            !Number.isInteger(ageNumber) ||
            ageNumber < 18 ||
            ageNumber > 60
        ) {
            setError("age", "Age must be between 18 and 60.");
            $("age").focus();
            return false;
        }

        // EMAIL
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            setError("email", "Please enter a valid email address.");
            $("email").focus();
            return false;
        }

        // PHONE
        if (!/^[6-9][0-9]{9}$/.test(phone)) {
            setError("phone", "Enter a valid 10-digit Indian mobile number.");
            phoneInput.focus();
            return false;
        }

        if (/^(\d)\1{9}$/.test(phone)) {
            setError("phone", "Repeated numbers such as 9999999999 are not allowed.");
            phoneInput.focus();
            return false;
        }

        // DROPDOWNS
        if (!gender) {
            setError("gender", "Please select your gender.");
            return false;
        }

        if (!college) {
            setError("college", "Please select your college.");
            return false;
        }

        if (!degree) {
            setError("degree", "Please select your degree.");
            return false;
        }

        if (!department) {
            setError("department", "Please select your department.");
            return false;
        }

        if (!graduationYear) {
            setError("graduationYear", "Please select your graduation year.");
            return false;
        }

        // PERCENTAGES
        const tenthNumber = Number(tenth);
        if (
            tenth === "" ||
            Number.isNaN(tenthNumber) ||
            tenthNumber < 60 ||
            tenthNumber > 100
        ) {
            setError("tenth", "10th percentage must be between 60 and 100.");
            $("tenth").focus();
            return false;
        }

        const twelfthNumber = Number(twelfth);
        if (
            twelfth === "" ||
            Number.isNaN(twelfthNumber) ||
            twelfthNumber < 60 ||
            twelfthNumber > 100
        ) {
            setError("twelfth", "12th percentage must be between 60 and 100.");
            $("twelfth").focus();
            return false;
        }

        // CGPA
        const cgpaNumber = Number(cgpa);
        if (
            cgpa === "" ||
            Number.isNaN(cgpaNumber) ||
            cgpaNumber < 6 ||
            cgpaNumber > 10
        ) {
            setError("cgpa", "CGPA must be between 6 and 10.");
            cgpaInput.focus();
            return false;
        }

        // GRADUATION YEAR
        const graduationYearNumber = Number(graduationYear);
        if (
            graduationYearNumber < 1990 ||
            graduationYearNumber > 2027
        ) {
            setError("graduationYear", "Graduation year must be between 1990 and 2027.");
            return false;
        }

        // SKILLS
        if (!skills) {
            setError("skills", "Please enter your technical skills.");
            $("skills").focus();
            return false;
        }

        // RESUME
        if (!validateResumeFile(resumeFile, true)) {
            return false;
        }

        return true;
    }

    // ---------------- POPUP ----------------

    function showSuccessPopup() {
        successModal.classList.add("show");
        successModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        successCloseBtn.focus();
    }

    function closeSuccessPopupAndReset() {
        successModal.classList.remove("show");
        successModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";

        form.reset();

        document.querySelectorAll(".custom-select").forEach(dropdown => {
            const name = dropdown.dataset.name;
            const hidden = $(name);
            const selectedText = dropdown.querySelector(".select-selected span:first-child");

            if (hidden) hidden.value = "";
            if (selectedText) selectedText.textContent = dropdownDefaults[name];
            dropdown.classList.remove("open");
        });

        clearAllErrors();
        resumeInput.value = "";
        resetUploadText();

        submitBtn.disabled = false;
        buttonText.textContent = "Submit Application";
        loader.classList.remove("show");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    successCloseBtn.addEventListener("click", event => {
        event.preventDefault();
        closeSuccessPopupAndReset();
    });

    successModal.addEventListener("click", event => {
        if (event.target === successModal) {
            // Intentionally do nothing.
            // Requirement: popup must remain until OK is clicked.
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && successModal.classList.contains("show")) {
            event.preventDefault();
        }
    });

    // ---------------- SUBMIT ----------------

    form.addEventListener("submit", async event => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        const application = {
            applicantName: nameInput.value.trim(),
            age: Number($("age").value),
            email: $("email").value.trim(),
            phone: phoneInput.value.trim(),
            gender: $("gender").value,
            college: $("college").value,
            degree: $("degree").value,
            department: $("department").value,
            tenthPercentage: Number($("tenth").value),
            twelfthPercentage: Number($("twelfth").value),
            cgpa: Number(cgpaInput.value),
            graduationYear: Number($("graduationYear").value),
            skills: $("skills").value.trim(),
            about: $("about").value.trim(),
            jobId: 1
        };

        const formData = new FormData();

        // Spring @RequestPart("application") expects JSON.
        formData.append(
            "application",
            new Blob([JSON.stringify(application)], {
                type: "application/json"
            })
        );

        formData.append("resume", resumeInput.files[0]);

        submitBtn.disabled = true;
        buttonText.textContent = "Submitting...";
        loader.classList.add("show");

        try {
            const response = await fetch(`${API_URL}/api/applications`, {
                method: "POST",
                body: formData
            });

            const responseText = await response.text();

            if (!response.ok) {
                throw new Error(responseText || `Server returned ${response.status}`);
            }

            showSuccessPopup();

        } catch (error) {
            console.error("Application submission error:", error);

            submitBtn.disabled = false;
            buttonText.textContent = "Submit Application";
            loader.classList.remove("show");

            alert(
                error.message && !error.message.includes("<")
                    ? error.message
                    : "Failed to submit application. Please try again."
            );
        }
    });
})();
