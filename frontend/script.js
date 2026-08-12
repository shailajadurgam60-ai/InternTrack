async function loadApplications() {
    const company = document.getElementById("companySearch").value;
    const status = document.getElementById("statusFilter").value;

    const params = new URLSearchParams();

    if (company) {
        params.append("company", company);
    }

    if (status) {
        params.append("status", status);
    }

    const response = await fetch(`/applications?${params.toString()}`);
    const applications = await response.json();

    const table = document.getElementById("applicationTable");

    table.innerHTML = "";

    applications.forEach(application => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${application.company}</td>
            <td>${application.role}</td>
            <td>${application.location || "-"}</td>
            <td>${application.status}</td>
            <td>
                <button onclick="deleteApplication(${application.id})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });
}


async function loadStatistics() {
    const response = await fetch("/statistics");
    const stats = await response.json();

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
        company: document.getElementById("company").value,
        role: document.getElementById("role").value,
        location: document.getElementById("location").value,
        status: document.getElementById("status").value,
        applied_date:
            document.getElementById("appliedDate").value || null,
        job_url:
            document.getElementById("jobUrl").value || null,
        notes:
            document.getElementById("notes").value || null
    };

    const response = await fetch("/applications", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(application)
    });

    if (response.ok) {
        closeForm();
        clearForm();

        await loadApplications();
        await loadStatistics();
    } else {
        const error = await response.json();

        alert(
            error.detail || "Failed to create application"
        );
    }
}


async function deleteApplication(id) {
    const confirmed = confirm(
        "Delete this application?"
    );

    if (!confirmed) {
        return;
    }

    const response = await fetch(
        `/applications/${id}`,
        {
            method: "DELETE"
        }
    );

    if (response.ok) {
        await loadApplications();
        await loadStatistics();
    } else {
        alert("Failed to delete application");
    }
}


function openForm() {
    document.getElementById("applicationForm").style.display = "block";
}


function closeForm() {
    document.getElementById("applicationForm").style.display = "none";
}


function clearForm() {
    document.getElementById("company").value = "";
    document.getElementById("role").value = "";
    document.getElementById("location").value = "";
    document.getElementById("appliedDate").value = "";
    document.getElementById("jobUrl").value = "";
    document.getElementById("notes").value = "";
}


loadApplications();
loadStatistics();