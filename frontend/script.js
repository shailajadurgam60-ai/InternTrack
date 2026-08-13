let currentApplicationId = null;
let allApplications = [];


async function loadApplications() {

    const company =
        document.getElementById("companySearch").value.trim();

    const status =
        document.getElementById("statusFilter").value;


    const params = new URLSearchParams();


    if (company) {
        params.append("company", company);
    }


    if (status) {
        params.append("status", status);
    }


    const response =
        await fetch(`/applications?${params.toString()}`);


    if (!response.ok) {
        alert("Failed to load applications");
        return;
    }


    const applications =
        await response.json();


    const table =
        document.getElementById("applicationTable");


    table.innerHTML = "";


    applications.forEach(application => {

        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>${escapeHtml(application.company)}</td>

            <td>${escapeHtml(application.role)}</td>

            <td>${escapeHtml(application.location || "-")}</td>

            <td>${escapeHtml(application.status)}</td>

            <td>

                <button
                    onclick="openApplication(${application.id})"
                >
                    Open
                </button>

                <button
                    onclick="deleteApplication(${application.id})"
                >
                    Delete
                </button>

            </td>
        `;


        table.appendChild(row);

    });
}



async function loadAllApplicationsForSuggestions() {

    const response = await fetch("/applications");

    if (!response.ok) {
        return;
    }

    allApplications = await response.json();

    // Always keep suggestions hidden initially
    const suggestions =
        document.getElementById("companySuggestions");

    suggestions.innerHTML = "";
    suggestions.style.display = "none";
}



function showCompanySuggestions() {

    const input =
        document
            .getElementById("companySearch")
            .value
            .trim()
            .toLowerCase();


    const suggestions =
        document.getElementById(
            "companySuggestions"
        );


    suggestions.innerHTML = "";


    if (!input) {
        suggestions.style.display = "none";
        return;
    }


    const companies = [
        ...new Set(
            allApplications
                .map(application => application.company)
                .filter(company =>
                    company.toLowerCase().includes(input)
                )
        )
    ];


    if (companies.length === 0) {
        suggestions.style.display = "none";
        return;
    }


    companies.forEach(company => {

        const item =
            document.createElement("div");


        item.className =
            "suggestion-item";


        item.textContent =
            company;


        item.onclick = () => {

            document.getElementById(
                "companySearch"
            ).value = company;


            suggestions.innerHTML = "";
            suggestions.style.display = "none";


            loadApplications();

        };


        suggestions.appendChild(item);

    });


    suggestions.style.display = "block";

}



async function loadStatistics() {

    const response =
        await fetch("/statistics");


    if (!response.ok) {
        return;
    }


    const stats =
        await response.json();


    document.getElementById("total").textContent =
        stats.total_applications;


    document.getElementById("applied").textContent =
        stats.applied;


    document.getElementById("assessment").textContent =
        stats.assessment;


    document.getElementById("interview").textContent =
        stats.interview;


    document.getElementById("offers").textContent =
        stats.offers;

}



async function addApplication() {

    const application = {

        company:
            document.getElementById("company").value.trim(),

        role:
            document.getElementById("role").value.trim(),

        location:
            document.getElementById("location").value.trim(),

        status:
            document.getElementById("status").value,

        applied_date:
            document.getElementById("appliedDate").value || null,

        job_url:
            document.getElementById("jobUrl").value || null,

        notes:
            document.getElementById("notes").value || null
    };


    if (!application.company || !application.role) {

        alert(
            "Company and role are required."
        );

        return;
    }


    const response =
        await fetch("/applications", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body:
                JSON.stringify(application)
        });


    if (response.ok) {

        closeForm();

        clearForm();

        await refreshDashboard();

    } else {

        const error =
            await response.json();


        alert(
            error.detail ||
            "Failed to create application"
        );

    }

}



async function openApplication(id) {

    const response =
        await fetch(
            `/applications/${id}`
        );


    if (!response.ok) {

        alert(
            "Failed to load application"
        );

        return;
    }


    const application =
        await response.json();


    currentApplicationId =
        application.id;


    document.getElementById(
        "detailCompany"
    ).textContent =
        application.company;


    document.getElementById(
        "detailRole"
    ).textContent =
        application.role;


    document.getElementById(
        "detailLocation"
    ).textContent =
        application.location || "-";


    document.getElementById(
        "detailStatus"
    ).textContent =
        application.status;


    document.getElementById(
        "detailDate"
    ).textContent =
        application.applied_date || "-";


    const jobUrl =
        document.getElementById(
            "detailJobUrl"
        );


    if (application.job_url) {

        jobUrl.href =
            application.job_url;

        jobUrl.style.display =
            "inline";

    } else {

        jobUrl.removeAttribute("href");

        jobUrl.style.display =
            "none";
    }


    document.getElementById(
        "detailNotes"
    ).value =
        application.notes || "";


    document.getElementById(
        "applicationDetails"
    ).style.display =
        "block";


    window.scrollTo({
        top:
            document.getElementById(
                "applicationDetails"
            ).offsetTop - 20,

        behavior: "smooth"
    });

}



async function saveNotes() {

    if (!currentApplicationId) {
        return;
    }


    const response =
        await fetch(
            `/applications/${currentApplicationId}`
        );


    if (!response.ok) {

        alert(
            "Failed to load application"
        );

        return;
    }


    const application =
        await response.json();


    application.notes =
        document.getElementById(
            "detailNotes"
        ).value;


    const updateResponse =
        await fetch(
            `/applications/${currentApplicationId}`,
            {

                method: "PUT",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify({
                        company:
                            application.company,

                        role:
                            application.role,

                        location:
                            application.location,

                        status:
                            application.status,

                        applied_date:
                            application.applied_date,

                        job_url:
                            application.job_url,

                        notes:
                            application.notes
                    })
            }
        );


    if (updateResponse.ok) {

        alert(
            "Notes saved successfully."
        );


        await refreshDashboard();

        await openApplication(
            currentApplicationId
        );

    } else {

        const error =
            await updateResponse.json();


        alert(
            error.detail ||
            "Failed to save notes"
        );

    }

}



function closeDetails() {

    document.getElementById(
        "applicationDetails"
    ).style.display =
        "none";


    currentApplicationId =
        null;

}



async function deleteApplication(id) {

    const confirmed =
        confirm(
            "Delete this application?"
        );


    if (!confirmed) {
        return;
    }


    const response =
        await fetch(
            `/applications/${id}`,
            {
                method: "DELETE"
            }
        );


    if (response.ok) {

        closeDetails();

        await refreshDashboard();

    } else {

        alert(
            "Failed to delete application"
        );

    }

}



function openForm() {

    document.getElementById(
        "applicationForm"
    ).style.display =
        "block";

}



function closeForm() {

    document.getElementById(
        "applicationForm"
    ).style.display =
        "none";

}



function clearForm() {

    document.getElementById(
        "company"
    ).value = "";


    document.getElementById(
        "role"
    ).value = "";


    document.getElementById(
        "location"
    ).value = "";


    document.getElementById(
        "appliedDate"
    ).value = "";


    document.getElementById(
        "jobUrl"
    ).value = "";


    document.getElementById(
        "notes"
    ).value = "";

}



async function refreshDashboard() {

    await loadApplications();

    await loadStatistics();

    await loadAllApplicationsForSuggestions();

}



function escapeHtml(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value;

    return div.innerHTML;

}



document.addEventListener(
    "click",
    function(event) {

        const searchContainer =
            document.querySelector(
                ".search-container"
            );


        const suggestions =
            document.getElementById(
                "companySuggestions"
            );


        if (
            !searchContainer.contains(
                event.target
            )
        ) {

            suggestions.style.display =
                "none";

        }

    }
);

function clearApplicationTable() {
    document.getElementById("applicationTable").innerHTML = "";
}

loadStatistics();
loadAllApplicationsForSuggestions();
clearApplicationTable();