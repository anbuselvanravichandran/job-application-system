(() => {

    "use strict";


    // ==========================================
    // ELEMENTS
    // ==========================================

    const applicationsTableBody =
        document.getElementById("applicationsTableBody");

    const refreshApplications =
        document.getElementById("refreshApplications");


    const messagePopup =
        document.getElementById("messagePopup");

    const messageIcon =
        document.getElementById("messageIcon");

    const messageTitle =
        document.getElementById("messageTitle");

    const messageText =
        document.getElementById("messageText");

    const messageOkButton =
        document.getElementById("messageOkButton");


    // ==========================================
    // HTML ESCAPE
    // ==========================================

    function escapeHtml(value) {

        return String(value ?? "")

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#039;");
    }


    // ==========================================
    // SHOW MESSAGE
    // ==========================================

    function showMessage(
        title,
        text,
        success = true
    ) {

        messageIcon.textContent =
            success ? "✓" : "!";

        messageTitle.textContent =
            title;

        messageText.textContent =
            text;

        messagePopup.classList.add("show");

        messagePopup.setAttribute(
            "aria-hidden",
            "false"
        );
    }


    // ==========================================
    // CLOSE MESSAGE
    // ==========================================

    function closeMessage() {

        messagePopup.classList.remove("show");

        messagePopup.setAttribute(
            "aria-hidden",
            "true"
        );
    }


    messageOkButton.addEventListener(
        "click",
        closeMessage
    );


    // ==========================================
    // LOAD APPLICATIONS
    // ==========================================

    async function loadApplications() {

        try {

            const response =
                await fetch("/api/applications");


            if (!response.ok) {

                throw new Error(
                    "Failed to load applications"
                );
            }


            const applications =
                await response.json();


            // ==================================
            // UPDATE STATISTICS
            // ==================================

            document.getElementById(
                "totalApplications"
            ).textContent =
                applications.length;


            document.getElementById(
                "totalResumes"
            ).textContent =
                applications.filter(
                    application =>
                        application.resume
                ).length;


            // ==================================
            // EMPTY STATE
            // ==================================

            if (!applications.length) {

                applicationsTableBody.innerHTML = `

                    <tr>

                        <td
                            colspan="10"
                            class="empty">

                            No applications yet.

                        </td>

                    </tr>

                `;

                return;
            }


            // ==================================
            // APPLICATION TABLE
            // ==================================

            applicationsTableBody.innerHTML =
                applications.map(
                    application => `

                    <tr>

                        <td>
                            ${escapeHtml(
                                application.id ?? "-"
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                application.applicantName ?? "-"
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                application.email ?? "-"
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                application.phone ?? "-"
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                application.college ?? "-"
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                application.department ?? "-"
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                application.cgpa ?? "-"
                            )}
                        </td>


                        <td>
                            ${escapeHtml(
                                application.graduationYear ?? "-"
                            )}
                        </td>


                        <td>

                            ${
                                application.resume

                                ?

                                `<a
                                    class="resume-link"
                                    href="/api/applications/resume/${encodeURIComponent(application.resume)}"
                                    target="_blank"
                                    rel="noopener">

                                    📄 View Resume

                                </a>`

                                :

                                "Not uploaded"
                            }

                        </td>


                        <td>

                            <button
                                class="danger-button"
                                type="button"
                                data-delete-id="${escapeHtml(application.id)}">

                                🗑 Delete

                            </button>

                        </td>

                    </tr>

                `
                ).join("");


            // ==================================
            // DELETE BUTTONS
            // ==================================

            applicationsTableBody

                .querySelectorAll(
                    "[data-delete-id]"
                )

                .forEach(button => {

                    button.addEventListener(
                        "click",
                        () =>
                            deleteApplication(
                                button.dataset.deleteId
                            )
                    );

                });


        } catch (error) {

            console.error(error);


            applicationsTableBody.innerHTML = `

                <tr>

                    <td
                        colspan="10"
                        class="empty">

                        Could not load applications.

                    </td>

                </tr>

            `;
        }
    }


    // ==========================================
    // DELETE APPLICATION
    // ==========================================

    async function deleteApplication(id) {

        const confirmed =
            confirm(
                "Are you sure you want to delete this application?"
            );


        if (!confirmed) {

            return;
        }


        try {

            const response =
                await fetch(
                    `/api/applications/${encodeURIComponent(id)}`,
                    {
                        method: "DELETE"
                    }
                );


            if (!response.ok) {

                throw new Error(
                    "Failed to delete application"
                );
            }


            showMessage(
                "Deleted",
                "Application deleted successfully."
            );


            await loadApplications();


        } catch (error) {

            console.error(error);


            showMessage(
                "Error",
                "Could not delete application.",
                false
            );
        }
    }


    // ==========================================
    // REFRESH BUTTON
    // ==========================================

    refreshApplications.addEventListener(
        "click",
        loadApplications
    );


    // ==========================================
    // INITIAL LOAD
    // ==========================================

    loadApplications();

})();