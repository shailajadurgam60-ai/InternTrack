from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi import FastAPI, Depends,HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from .database import engine, Base, SessionLocal
from .models import Application
from .schemas import ApplicationCreate, ApplicationResponse


Base.metadata.create_all(bind=engine)

app = FastAPI(title="InternTrack API")
app.mount(
    "/static",
    StaticFiles(directory="frontend"),
    name="static"
)


@app.get("/", include_in_schema=False)
def serve_frontend():
    return FileResponse("frontend/index.html")


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()





@app.post("/applications", response_model=ApplicationResponse)
def create_application(
    application: ApplicationCreate,
    db: Session = Depends(get_db)
):
    new_application = Application(
        company=application.company,
        role=application.role,
        location=application.location,
        status=application.status,
        applied_date=application.applied_date,
        job_url=application.job_url,
        notes=application.notes
    )

    db.add(new_application)
    db.commit()
    db.refresh(new_application)

    return new_application
@app.get("/applications", response_model=list[ApplicationResponse])
def get_applications(
    status: str | None = None,
    company: str | None = None,
    role: str | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Application)

    if status:
        query = query.filter(Application.status == status)

    if company:
        query = query.filter(Application.company.ilike(f"%{company}%"))

    if role:
        query = query.filter(Application.role.ilike(f"%{role}%"))

    return query.all()
@app.get("/applications/{application_id}", response_model=ApplicationResponse)
def get_application(
    application_id: int,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if application is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    return application
@app.put("/applications/{application_id}", response_model=ApplicationResponse)
def update_application(
    application_id: int,
    application: ApplicationCreate,
    db: Session = Depends(get_db)
):
    existing_application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if existing_application is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    existing_application.company = application.company
    existing_application.role = application.role
    existing_application.location = application.location
    existing_application.status = application.status
    existing_application.applied_date = application.applied_date
    existing_application.job_url = application.job_url
    existing_application.notes = application.notes

    db.commit()
    db.refresh(existing_application)

    return existing_application
@app.delete("/applications/{application_id}")
def delete_application(
    application_id: int,
    db: Session = Depends(get_db)
):
    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if application is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    db.delete(application)
    db.commit()

    return {
        "message": "Application deleted successfully"
    }
@app.get("/statistics")
def get_statistics(db: Session = Depends(get_db)):
    total = db.query(func.count(Application.id)).scalar()

    applied = db.query(Application).filter(
        Application.status == "Applied"
    ).count()

    assessment = db.query(Application).filter(
        Application.status == "Assessment"
    ).count()

    interview = db.query(Application).filter(
        Application.status == "Interview"
    ).count()

    rejected = db.query(Application).filter(
        Application.status == "Rejected"
    ).count()

    offers = db.query(Application).filter(
        Application.status == "Offer"
    ).count()

    return {
        "total_applications": total,
        "applied": applied,
        "assessment": assessment,
        "interview": interview,
        "rejected": rejected,
        "offers": offers
    }