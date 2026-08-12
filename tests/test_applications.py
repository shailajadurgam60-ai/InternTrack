def create_test_application(client, company="Test Company", status="Applied"):
    response = client.post(
        "/applications",
        json={
            "company": company,
            "role": "Python Developer",
            "location": "Remote",
            "status": status,
            "applied_date": "2026-08-12",
            "job_url": "https://example.com",
            "notes": "Test application"
        }
    )

    assert response.status_code == 200
    return response.json()


def test_create_application(client):
    data = create_test_application(
        client,
        company="Girdlex",
        status="Applied"
    )

    assert data["company"] == "Girdlex"
    assert data["role"] == "Python Developer"
    assert data["status"] == "Applied"
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data


def test_get_applications(client):
    create_test_application(client)

    response = client.get("/applications")

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["company"] == "Test Company"


def test_get_single_application(client):
    application = create_test_application(client)

    application_id = application["id"]

    response = client.get(f"/applications/{application_id}")

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == application_id
    assert data["company"] == "Test Company"


def test_get_nonexistent_application(client):
    response = client.get("/applications/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Application not found"


def test_update_application(client):
    application = create_test_application(client)

    application_id = application["id"]

    response = client.put(
        f"/applications/{application_id}",
        json={
            "company": "Updated Company",
            "role": "Python SDE",
            "location": "Hyderabad",
            "status": "Interview",
            "applied_date": "2026-08-12",
            "job_url": "https://example.com",
            "notes": "Interview scheduled"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["company"] == "Updated Company"
    assert data["role"] == "Python SDE"
    assert data["status"] == "Interview"


def test_delete_application(client):
    application = create_test_application(client)

    application_id = application["id"]

    response = client.delete(
        f"/applications/{application_id}"
    )

    assert response.status_code == 200

    assert response.json()["message"] == (
        "Application deleted successfully"
    )

    response = client.get(
        f"/applications/{application_id}"
    )

    assert response.status_code == 404
def test_invalid_status(client):
    response = client.post(
        "/applications",
        json={
            "company": "Invalid Company",
            "role": "Python Developer",
            "location": "Remote",
            "status": "banana",
            "applied_date": "2026-08-12",
            "job_url": "https://example.com",
            "notes": "Invalid status test"
        }
    )

    assert response.status_code == 422
def test_filter_by_status(client):
    create_test_application(
        client,
        company="Company A",
        status="Applied"
    )

    create_test_application(
        client,
        company="Company B",
        status="Interview"
    )

    create_test_application(
        client,
        company="Company C",
        status="Interview"
    )

    response = client.get(
        "/applications?status=Interview"
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2

    for application in data:
        assert application["status"] == "Interview"
def test_filter_by_company(client):
    create_test_application(
        client,
        company="Google",
        status="Applied"
    )

    create_test_application(
        client,
        company="Microsoft",
        status="Applied"
    )

    response = client.get(
        "/applications?company=google"
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["company"] == "Google"
def test_statistics(client):
    create_test_application(
        client,
        company="Company A",
        status="Applied"
    )

    create_test_application(
        client,
        company="Company B",
        status="Interview"
    )

    create_test_application(
        client,
        company="Company C",
        status="Interview"
    )

    create_test_application(
        client,
        company="Company D",
        status="Rejected"
    )

    response = client.get("/statistics")

    assert response.status_code == 200

    data = response.json()

    assert data["total_applications"] == 4
    assert data["applied"] == 1
    assert data["assessment"] == 0
    assert data["interview"] == 2
    assert data["rejected"] == 1
    assert data["offers"] == 0