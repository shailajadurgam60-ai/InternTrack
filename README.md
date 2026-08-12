# InternTrack

## Live Demo

🚀 **[Open InternTrack](https://interntrack-uzse.onrender.com/)**

The live demo provides an interactive dashboard for managing internship and job applications.

### API Documentation

📚 **[Open Swagger API Docs](https://interntrack-uzse.onrender.com/docs)**

A full-stack internship and job application tracker built with Python, FastAPI, SQLAlchemy, SQLite, HTML, CSS, and JavaScript.

InternTrack helps users manage internship and job applications, track their application status, search and filter opportunities, and view application statistics through a simple web dashboard.

## Features

- Create, view, update, and delete job applications
- Track application status
- Search applications by company
- Filter applications by status
- View application statistics
- Request validation using Pydantic
- RESTful API built with FastAPI
- SQLite database with SQLAlchemy ORM
- Interactive API documentation with Swagger UI
- Automated API testing with Pytest
- Lightweight web dashboard using HTML, CSS, and JavaScript

## Tech Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- SQLite
- Uvicorn

### Frontend
- HTML5
- CSS3
- JavaScript

### Testing
- Pytest
- FastAPI TestClient
- HTTPX

## Architecture

```text
                    InternTrack
                         |
              +----------+----------+
              |                     |
           Frontend              REST API
        HTML/CSS/JS              FastAPI
              |                     |
              |              +------v------+
              +------------->| SQLAlchemy |
                             +------+------+
                                    |
                             +------v------+
                             |   SQLite    |
                             +-------------+

                         Pytest
                            |
                            v
                     Automated API Tests
