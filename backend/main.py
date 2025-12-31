from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import json
from ai_service import AIService
import uvicorn

app = FastAPI(title="Smart Project Assistant API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI service
ai_service = AIService()

# Request Models
class ProjectIdeaRequest(BaseModel):
    domain: str

class ProjectPlanRequest(BaseModel):
    project_type: str

class CodeGenerationRequest(BaseModel):
    language: str
    prompt: str

class SkillRecommendationRequest(BaseModel):
    domain: str
    interest: Optional[str] = ""

class PortfolioRequest(BaseModel):
    name: str
    email: str
    contact: Optional[str] = ""
    college: str
    semester: str
    description: str
    tech_stack: List[str]
    projects: List[Dict[str, str]]
    github: Optional[str] = ""
    linkedin: Optional[str] = ""

# Health Check
@app.get("/")
async def root():
    return {"message": "Smart Project Assistant API", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Project Idea Generation
@app.post("/api/generate-ideas")
async def generate_ideas(request: ProjectIdeaRequest):
    try:
        ideas = await ai_service.generate_project_ideas(request.domain)
        return JSONResponse(content=ideas)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate ideas: {str(e)}")

# Project Planning
@app.post("/api/generate-plan")
async def generate_plan(request: ProjectPlanRequest):
    try:
        plan = await ai_service.generate_project_plan(request.project_type)
        return JSONResponse(content=plan)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate plan: {str(e)}")

# Code Generation
@app.post("/api/generate-code")
async def generate_code(request: CodeGenerationRequest):
    try:
        code = await ai_service.generate_code(request.language, request.prompt)
        return JSONResponse(content=code)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate code: {str(e)}")

# Skill Recommendations
@app.post("/api/get-skills")
async def get_skills(request: SkillRecommendationRequest):
    try:
        skills = await ai_service.generate_skill_recommendations(request.domain, request.interest)
        return JSONResponse(content=skills)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get skills: {str(e)}")

# Portfolio Generation
@app.post("/api/generate-portfolio")
async def generate_portfolio(request: PortfolioRequest):
    try:
        user_data = request.dict()
        portfolio = await ai_service.generate_portfolio(user_data)
        return JSONResponse(content=portfolio)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate portfolio: {str(e)}")

# Sample data endpoints for frontend
@app.get("/api/sample-domains")
async def get_sample_domains():
    return {
        "domains": [
            "AI & Machine Learning",
            "Web Development",
            "Mobile Apps",
            "Data Science",
            "IoT",
            "Cybersecurity",
            "Game Development",
            "Cloud Computing"
        ]
    }

@app.get("/api/sample-languages")
async def get_sample_languages():
    return {
        "languages": [
            "Python",
            "JavaScript",
            "HTML/CSS",
            "Java",
            "C++",
            "C",
            "PHP",
            "Ruby",
            "Go",
            "Swift"
        ]
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)