import os
import json
import httpx
import asyncio
from typing import Dict, Any, List
from dotenv import load_dotenv

load_dotenv()

class AIService:
    def __init__(self):
        self.api_key = os.getenv("OPENROUTER_API_KEY")
        self.base_url = "https://openrouter.ai/api/v1"
        self.client = None
        self.headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://projectruntime.onrender.com",
            "X-Title": "Smart Project Assistant"
            
        }

        
    async def initialize(self):
        """Initialize async client"""
        self.client = httpx.AsyncClient(
        headers=self.headers,
        timeout=60.0
    )
    
    async def close(self):
        """Close the client"""
        if self.client:
            await self.client.aclose()
    
    async def generate_project_ideas(self, domain: str) -> Dict[str, Any]:
        """Generate project ideas for a specific domain"""
        if not self.api_key:
            return {"ideas": self._get_default_ideas(domain)}
        
        prompt = f"""You are a project advisor for college students. Generate 5 trending project ideas for the {domain} domain.

For each idea, provide this exact JSON format:
{{
  "title": "Project Title",
  "difficulty": "Beginner/Intermediate/Advanced",
  "description": "4-5 sentence description",
  "skills": ["Skill1", "Skill2", "Skill3"]
}}

Return ONLY a JSON array with 5 items. No additional text."""

        try:
            response = await self._call_openrouter(prompt, temperature=0.7)
            
            if response:
                # Try to parse JSON
                try:
                    # Find JSON array in response
                    import re
                    json_match = re.search(r'\[.*\]', response, re.DOTALL)
                    if json_match:
                        json_str = json_match.group()
                        ideas = json.loads(json_str)
                        return {"ideas": ideas}
                except json.JSONDecodeError:
                    # If JSON parsing fails, try to extract structured data
                    ideas = self._extract_ideas_from_text(response, domain)
                    return {"ideas": ideas}
            
            # If API call fails or returns empty
            return {"ideas": self._get_default_ideas(domain)}
            
        except Exception as e:
            print(f"Error generating ideas: {e}")
            return {"ideas": self._get_default_ideas(domain)}
    
    async def generate_project_plan(self, project_type: str) -> Dict[str, Any]:
        """Generate project plan with milestones and Gantt data"""
        if not self.api_key:
            return self._default_project_plan(project_type)
        
        prompt = f"""Create a detailed project plan for a college student working on a {project_type} project.

Return a JSON object with this exact structure:
{{
  "milestones": [
    {{
      "id": 1,
      "name": "Milestone Name",
      "description": "What needs to be done",
      "duration_weeks": 2,
      "depends_on": []
    }}
  ],
  "gantt_data": [
    {{
      "task": "Task Name",
      "start_week": 0,
      "end_week": 2,
      "stage": "planning/development/testing/documentation"
    }}
  ]
}}

Include 5-7 milestones and 4-6 Gantt tasks. Return ONLY the JSON object."""

        try:
            response = await self._call_openrouter(prompt, temperature=0.7)
            
            if response:
                try:
                    # Find JSON object in response
                    import re
                    json_match = re.search(r'\{.*\}', response, re.DOTALL)
                    if json_match:
                        json_str = json_match.group()
                        plan = json.loads(json_str)
                        return plan
                except json.JSONDecodeError:
                    pass
            
            return self._default_project_plan(project_type)
            
        except Exception as e:
            print(f"Error generating plan: {e}")
            return self._default_project_plan(project_type)
    
    async def generate_code(self, language: str, prompt: str) -> Dict[str, Any]:
        """
        Unified AI handler for:
        - Code generation
        - Code explanation
        """
        
        if not self.api_key:
            return {
                "code": "AI API key not configured.",
                "language": language
            }
        
        # Detect if this is an explanation request
        prompt_lower = prompt.lower()
        
        if "explain" in prompt_lower or "what does this code do" in prompt_lower:
            # This is an explanation request
            system_message = f"You are a programming tutor. Explain {language} code clearly and simply for a student."
            user_prompt = prompt
        else:
            # Default: Code generation
            system_message = f"You are an expert {language} programmer. Generate clean, correct code."
            user_prompt = f"""
Generate complete {language} code for the following task.

Rules:
- Return ONLY code
- No explanations
- Well formatted
- Runnable

TASK:
{prompt}
"""
        
        try:
            response = await self._call_openrouter(
                user_prompt,
                system_message=system_message,
                temperature=0.4
            )
            
            return {
                "code": response.strip() if response else "AI returned no output.",
                "language": language
            }
            
        except Exception as e:
            print(f"AI error: {e}")
            return {
                "code": "Error generating AI response.",
                "language": language
            }
    
    async def generate_skill_recommendations(self, domain: str, interest: str = "") -> Dict[str, Any]:
        """Generate skill recommendations for a domain"""
        if not self.api_key:
            return self._default_skills(domain)
        
        interest_text = f" with specific interest in {interest}" if interest else ""
        prompt = f"""As a learning advisor, provide skill recommendations for a student interested in {domain}{interest_text}.

Return a JSON object with this exact structure:
{{
  "mini_tasks": ["Task 1", "Task 2", "Task 3", "Task 4", "Task 5"],
  "exercises": ["Exercise 1 description", "Exercise 2 description"],
  "concepts": ["Concept 1", "Concept 2", "Concept 3"],
  "resources": ["Resource 1 URL or name", "Resource 2 URL or name"]
}}

Return ONLY the JSON object."""

        try:
            response = await self._call_openrouter(prompt, temperature=0.7)
            
            if response:
                try:
                    import re
                    json_match = re.search(r'\{.*\}', response, re.DOTALL)
                    if json_match:
                        json_str = json_match.group()
                        skills = json.loads(json_str)
                        return skills
                except json.JSONDecodeError:
                    pass
            
            return self._default_skills(domain)
            
        except Exception as e:
            print(f"Error generating skills: {e}")
            return self._default_skills(domain)
    
    async def generate_portfolio(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate portfolio HTML from user data"""
        
        return self._default_portfolio(user_data)
        
        prompt = f"""Create a modern, dark-themed portfolio HTML page for a student with this information:
{json.dumps(user_data, indent=2)}

Requirements:
1. Dark theme with accent colors (#4361ee, #7209b7)
2. Smooth scrolling navigation
3. Hover animations on buttons and cards
4. Section fade-in animations with CSS
5. Fully responsive design
6. Include all provided information in appropriate sections
7. Clean, professional design suitable for tech students
8. Use Font Awesome icons
9. Include Google Fonts (Poppins)

Return ONLY the complete HTML code. No markdown, no explanations."""

        try:
            response = await self._call_openrouter(prompt, temperature=0.3)
            
            if response:
                # Clean the response
                html = response.strip()
                # Remove markdown code blocks if present
                if html.startswith('```html'):
                    html = html[7:]
                elif html.startswith('```'):
                    html = html[3:]
                
                if html.endswith('```'):
                    html = html[:-3]
                
                return {
                    "html": html,
                    "filename": f"portfolio_{user_data.get('name', 'student').replace(' ', '_')}.html"
                }
            else:
                return self._default_portfolio(user_data)
            
        except Exception as e:
            print(f"Error generating portfolio: {e}")
            return self._default_portfolio(user_data)
    
    async def _call_openrouter(
        self,
        prompt: str,
        system_message: str = None,
        temperature: float = 0.7
    ) -> str:
        """Make API call to OpenRouter"""

        if not self.client:
            await self.initialize()

        messages = []

        if system_message:
            messages.append({
                "role": "system",
                "content": system_message
            })

        messages.append({
            "role": "user",
            "content": prompt
        })

        try:
            response = await self.client.post(
                f"{self.base_url}/chat/completions",
                json={
                    "model": "meta-llama/llama-3.1-8b-instruct",
                    "messages": messages,
                    "temperature": temperature,
                    "max_tokens": 2000
                }
            )

            response.raise_for_status()

            result = response.json()
            return result["choices"][0]["message"]["content"]

        except httpx.HTTPError as e:
            print(f"HTTP error in OpenRouter API call: {e}")
            if e.response is not None:
                print("Response status:", e.response.status_code)
            return None

        except Exception as e:
            print(f"Unexpected error in OpenRouter API call: {e}")
            return None
    
    def _extract_ideas_from_text(self, text: str, domain: str) -> List[Dict]:
        """Extract ideas from text response"""
        ideas = []
        lines = text.strip().split('\n')
        
        for i in range(min(5, len(lines))):
            if lines[i].strip():
                ideas.append({
                    "title": f"{domain} Project {i+1}",
                    "difficulty": ["Beginner", "Intermediate", "Advanced"][i % 3],
                    "description": lines[i].strip() if len(lines[i].strip()) > 10 else f"A {domain} project focusing on practical skills.",
                    "skills": ["Problem Solving", domain, "Programming"]
                })
        
        if not ideas:
            ideas = self._get_default_ideas(domain)
        
        return ideas
    
    def _get_default_ideas(self, domain: str) -> List[Dict]:
        """Default project ideas if API fails"""
        default_ideas = {
            "AI & Machine Learning": [
                {"title": "Smart Chatbot Assistant", "difficulty": "Beginner", "description": "Create an AI chatbot that answers student queries using natural language processing.", "skills": ["Python", "NLP", "Flask"]},
                {"title": "Image Recognition System", "difficulty": "Intermediate", "description": "Build a machine learning model that classifies images into different categories.", "skills": ["Python", "TensorFlow", "Computer Vision"]},
                {"title": "Predictive Analytics Dashboard", "difficulty": "Advanced", "description": "Develop a system that predicts student performance using historical data.", "skills": ["Python", "Scikit-learn", "Data Visualization"]}
            ],
            "Web Development": [
                {"title": "Student Collaboration Platform", "difficulty": "Beginner", "description": "Build a web app where students can share resources and collaborate on projects.", "skills": ["HTML/CSS", "JavaScript", "Firebase"]},
                {"title": "Course Management System", "difficulty": "Intermediate", "description": "Create a platform for managing courses, assignments, and grades.", "skills": ["React", "Node.js", "MongoDB"]},
                {"title": "Real-time Code Editor", "difficulty": "Advanced", "description": "Develop a collaborative code editor with real-time updates.", "skills": ["WebSockets", "React", "Express.js"]}
            ],
            "Data Science": [
                {"title": "Academic Performance Analyzer", "difficulty": "Beginner", "description": "Analyze student data to identify trends and patterns in academic performance.", "skills": ["Python", "Pandas", "Matplotlib"]},
                {"title": "Course Recommendation Engine", "difficulty": "Intermediate", "description": "Build a system that recommends courses based on student interests and performance.", "skills": ["Python", "Machine Learning", "Data Processing"]},
                {"title": "Campus Resource Optimizer", "difficulty": "Advanced", "description": "Optimize campus resource allocation using data analysis and predictions.", "skills": ["Python", "Time Series", "Optimization"]}
            ],
            "Mobile Apps": [
                {"title": "Campus Navigation App", "difficulty": "Beginner", "description": "Create a mobile app that helps students navigate around campus.", "skills": ["React Native", "JavaScript", "Maps API"]},
                {"title": "Study Group Finder", "difficulty": "Intermediate", "description": "Build an app that helps students find and join study groups.", "skills": ["Flutter", "Firebase", "UI Design"]},
                {"title": "Lecture Notes Organizer", "difficulty": "Advanced", "description": "Develop an app that organizes and syncs lecture notes across devices.", "skills": ["Kotlin/Swift", "Cloud Storage", "OCR"]}
            ]
        }
        
        return default_ideas.get(domain, [
            {"title": f"{domain} Project 1", "difficulty": "Beginner", "description": f"Explore {domain} concepts through a hands-on project.", "skills": ["Programming", "Problem Solving"]},
            {"title": f"{domain} Project 2", "difficulty": "Intermediate", "description": f"Implement advanced {domain} techniques in a practical application.", "skills": ["System Design", domain]},
            {"title": f"{domain} Project 3", "difficulty": "Advanced", "description": f"Create a comprehensive {domain} solution with multiple components.", "skills": ["Architecture", "Testing", domain]}
        ])
    
    def _default_project_plan(self, project_type: str) -> Dict[str, Any]:
        """Default project plan if API fails"""
        return {
            "milestones": [
                {"id": 1, "name": "Project Scope Definition", "description": "Define goals, objectives, and requirements", "duration_weeks": 1, "depends_on": []},
                {"id": 2, "name": "Research & Planning", "description": "Research technologies and create detailed plan", "duration_weeks": 1, "depends_on": [1]},
                {"id": 3, "name": "Design Phase", "description": "Create system architecture and UI/UX design", "duration_weeks": 2, "depends_on": [2]},
                {"id": 4, "name": "Core Development", "description": "Implement main features and functionality", "duration_weeks": 3, "depends_on": [3]},
                {"id": 5, "name": "Testing & Debugging", "description": "Test all features and fix issues", "duration_weeks": 2, "depends_on": [4]},
                {"id": 6, "name": "Documentation", "description": "Write user manual and technical documentation", "duration_weeks": 1, "depends_on": [5]},
                {"id": 7, "name": "Deployment & Presentation", "description": "Deploy project and prepare presentation", "duration_weeks": 1, "depends_on": [6]}
            ],
            "gantt_data": [
                {"task": "Planning Phase", "start_week": 0, "end_week": 2, "stage": "planning"},
                {"task": "Design Phase", "start_week": 2, "end_week": 4, "stage": "planning"},
                {"task": "Development Sprint 1", "start_week": 4, "end_week": 6, "stage": "development"},
                {"task": "Development Sprint 2", "start_week": 6, "end_week": 8, "stage": "development"},
                {"task": "Testing Phase", "start_week": 8, "end_week": 10, "stage": "testing"},
                {"task": "Documentation", "start_week": 10, "end_week": 11, "stage": "documentation"}
            ]
        }
    
    def _default_skills(self, domain: str) -> Dict[str, Any]:
        """Default skill recommendations if API fails"""
        return {
            "mini_tasks": [
                "Complete a beginner tutorial on the topic",
                "Build a simple 'Hello World' application",
                "Practice with online coding challenges",
                "Clone and run an existing project",
                "Debug a sample code with errors"
            ],
            "exercises": [
                f"Implement a basic {domain} algorithm",
                f"Create a small {domain} application from scratch",
                "Optimize an existing code for better performance",
                "Add new features to a sample project"
            ],
            "concepts": [
                "Basic programming principles",
                f"{domain} fundamentals and core concepts",
                "Data structures and algorithms",
                "Problem-solving techniques",
                "Debugging and testing strategies"
            ],
            "resources": [
                "FreeCodeCamp.org - Free coding tutorials",
                "Coursera - Free courses from universities",
                "YouTube - Programming tutorials",
                "GitHub - Open source projects",
                "Stack Overflow - Community Q&A"
            ]
        }
    
    def _default_portfolio(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate modern gaming-style portfolio HTML"""

        # ---------- Tech Stack ----------
        tech_html = ""
        for tech in user_data.get("tech_stack", []):
            tech_html += f"""
            <div class="tech-card reveal">{tech}</div>
            """

        # ---------- Projects ----------
        projects_html = ""
        for i, project in enumerate(user_data.get("projects", [])):
            name = project.get("name", f"Project {i+1}")
            desc = project.get("description", "No description available.")
            link = project.get("link", "")

            button = ""
            if link:
                button = f"<a href='{link}' target='_blank' class='btn neon'>View Project</a>"

            projects_html += f"""
            <div class="project-card reveal">
                <h3>{name}</h3>
                <p>{desc}</p>
                {button}
            </div>
            """

        if not projects_html:
            projects_html = "<p class='muted'>No projects added yet.</p>"

        # ---------- HTML ----------
        html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{user_data.get("name", "Gaming Portfolio")}</title>

<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700&family=Poppins:wght@300;400;500&display=swap" rel="stylesheet">

<style>
* {{
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}}

body {{
    background: radial-gradient(circle at top, #0a0f1e, #020617);
    color: #e5e7eb;
    font-family: 'Poppins', sans-serif;
}}

section {{
    padding: 100px 10%;
}}

h1, h2 {{
    font-family: 'Orbitron', sans-serif;
    letter-spacing: 1px;
}}

.hero {{
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
}}

.hero h1 {{
    font-size: 3.8rem;
    background: linear-gradient(90deg, #3b82f6, #22d3ee);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}}

.hero p {{
    max-width: 600px;
    margin-top: 15px;
    opacity: 0.85;
}}

.btn {{
    display: inline-block;
    margin-top: 30px;
    padding: 14px 36px;
    border-radius: 40px;
    text-decoration: none;
    color: white;
    font-weight: 500;
    transition: 0.3s;
}}

.btn.neon {{
    background: linear-gradient(90deg, #2563eb, #22d3ee);
    box-shadow: 0 0 15px rgba(59,130,246,0.4);
}}

.btn.neon:hover {{
    transform: translateY(-5px);
    box-shadow: 0 0 30px rgba(59,130,246,0.8);
}}

.reveal {{
    opacity: 0;
    transform: translateY(40px);
    transition: 0.9s ease;
}}

.reveal.show {{
    opacity: 1;
    transform: translateY(0);
}}

.tech-grid {{
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 25px;
    margin-top: 40px;
}}

.tech-card {{
    padding: 18px;
    text-align: center;
    border-radius: 16px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(59,130,246,0.3);
    backdrop-filter: blur(10px);
    transition: 0.35s;
}}

.tech-card:hover {{
    transform: scale(1.1);
    box-shadow: 0 0 25px rgba(59,130,246,0.6);
}}

.projects {{
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 40px;
    margin-top: 50px;
}}

.project-card {{
    padding: 30px;
    border-radius: 22px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(59,130,246,0.25);
    backdrop-filter: blur(12px);
    transition: 0.35s;
}}

.project-card:hover {{
    transform: translateY(-12px);
    box-shadow: 0 0 35px rgba(59,130,246,0.7);
}}

.project-card h3 {{
    margin-bottom: 12px;
    color: #60a5fa;
}}

footer {{
    text-align: center;
    padding: 50px;
    opacity: 0.6;
}}

.muted {{
    opacity: 0.6;
}}
</style>
</head>

<body>

<section class="hero reveal">
    <h1>{user_data.get("name", "Gaming Portfolio")}</h1>
    <p>{user_data.get("description", "")}</p>
    <p>{user_data.get("college", "")} • Semester {user_data.get("semester", "")}</p>
    <a href="#projects" class="btn neon">Enter Projects</a>
</section>

<section class="reveal">
    <h2>Tech Arsenal</h2>
    <div class="tech-grid">
        {tech_html}
    </div>
</section>

<section id="projects" class="reveal">
    <h2>Projects</h2>
    <div class="projects">
        {projects_html}
    </div>
</section>

<footer>
    <p>© {user_data.get("name", "")}</p>
</footer>

<script>
const observer = new IntersectionObserver(entries => {{
    entries.forEach(entry => {{
        if(entry.isIntersecting) {{
            entry.target.classList.add("show");
        }}
    }});
}}, {{ threshold: 0.15 }});

document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
</script>

</body>
</html>"""

        return {
            "html": html,
            "filename": f"portfolio_{user_data.get('name', 'student').replace(' ', '_')}.html"
        }