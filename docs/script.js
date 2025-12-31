// Configuration
const API_BASE_URL = 'https://projectruntime.onrender.com';
let currentSection = 'idea-generator';
let generatedPortfolioHTML = '';
let currentTasks = {
    planning: [],
    development: [],
    testing: [],
    documentation: []
};
// Store generated code for Explain
let currentGeneratedCode = '';
let currentCodeLanguage = '';

// DOM Elements
const sections = document.querySelectorAll('.content-section');
const navButtons = document.querySelectorAll('.nav-btn');
const apiStatus = document.getElementById('apiStatus');
const projectDomain = document.getElementById('projectDomain');
const generateIdeasBtn = document.getElementById('generateIdeas');
const ideasContainer = document.getElementById('ideasContainer');
const ideaLoading = document.getElementById('ideaLoading');
const projectType = document.getElementById('projectType');
const generatePlanBtn = document.getElementById('generatePlan');
const planLoading = document.getElementById('planLoading');
const ganttChart = document.getElementById('ganttChart');
const codeLanguage = document.getElementById('codeLanguage');
const codePrompt = document.getElementById('codePrompt');
const generateCodeBtn = document.getElementById('generateCode');
const codeLoading = document.getElementById('codeLoading');
const codeContent = document.getElementById('codeContent');
const codeLanguageLabel = document.getElementById('codeLanguageLabel');
const copyCodeBtn = document.getElementById('copyCode');
const skillDomain = document.getElementById('skillDomain');
const skillInterest = document.getElementById('skillInterest');
const getSkillsBtn = document.getElementById('getSkills');
const skillLoading = document.getElementById('skillLoading');
const skillsContainer = document.getElementById('skillsContainer');
const portfolioForm = document.getElementById('portfolioForm');
const generatePortfolioBtn = document.getElementById('generatePortfolio');
const downloadPortfolioBtn = document.getElementById('downloadPortfolio');
const portfolioLoading = document.getElementById('portfolioLoading');
const portfolioPreview = document.getElementById('portfolioPreview');
// Elements for Code Explanation
const explainCodeBtn = document.getElementById('explainCode');
const improveCodeBtn = document.getElementById('improveCode');
const codeExplanationSection = document.getElementById('codeExplanation');
const explanationContent = document.getElementById('explanationContent');

// Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// API Status Check - FIXED: Proper async/await with error handling
async function checkAPIStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
            },
            // Add timeout to prevent hanging
            signal: AbortSignal.timeout(5000)
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.status === 'healthy') {
                apiStatus.querySelector('.status-dot').style.background = '#4cc9f0';
                apiStatus.querySelector('span').textContent = 'API Connected';
                apiStatus.classList.add('connected');
                return true;
            }
        }
        throw new Error('API not healthy');
    } catch (error) {
        console.log('API connection failed:', error.message);
        // Try root endpoint as fallback
        try {
            const fallbackResponse = await fetch(`${API_BASE_URL}/`, {
                signal: AbortSignal.timeout(3000)
            });
            if (fallbackResponse.ok) {
                apiStatus.querySelector('.status-dot').style.background = '#4cc9f0';
                apiStatus.querySelector('span').textContent = 'API Connected';
                apiStatus.classList.add('connected');
                return true;
            }
        } catch (fallbackError) {
            console.log('Fallback API check failed:', fallbackError.message);
        }
        
        // Update to disconnected state
        apiStatus.querySelector('.status-dot').style.background = '#f94144';
        apiStatus.querySelector('span').textContent = 'API Disconnected';
        apiStatus.classList.remove('connected');
        return false;
    }
}

// Initialize App - FIXED: Proper initialization order
async function initApp() {
    console.log('Initializing Smart Project Assistant...');
    
    // First update API status to show we're trying
    apiStatus.querySelector('.status-dot').style.background = '#f8961e';
    apiStatus.querySelector('span').textContent = 'Checking API...';
    
    // Setup event listeners immediately so UI is responsive
    setupEventListeners();
    
    // Initialize task board
    initTaskBoard();
    
    // Show initial section
    showSection('idea-generator');
    
    // Load sample data
    await loadSampleData();
    
    // Check API status - do this last to not block UI
    const isConnected = await checkAPIStatus();
    
    if (isConnected) {
        console.log('API connected successfully');
        showToast('Connected to API successfully', 'success');
    } else {
        console.log('API connection failed, running in offline mode');
        showToast('Running in offline mode - using default data', 'warning');
    }
    
    console.log('App initialized successfully');
}

// Load sample data from API
async function loadSampleData() {
    try {
        // Load domains
        const domainsResponse = await fetch(`${API_BASE_URL}/api/sample-domains`);
        const domainsData = await domainsResponse.json();
        
        projectDomain.innerHTML = '<option value="">Select a domain</option>';
        domainsData.domains.forEach(domain => {
            const option = document.createElement('option');
            option.value = domain;
            option.textContent = domain;
            projectDomain.appendChild(option);
        });
        
        // Load programming languages
        const languagesResponse = await fetch(`${API_BASE_URL}/api/sample-languages`);
        const languagesData = await languagesResponse.json();
        
        codeLanguage.innerHTML = '<option value="">Select language</option>';
        languagesData.languages.forEach(lang => {
            const option = document.createElement('option');
            option.value = lang;
            option.textContent = lang;
            codeLanguage.appendChild(option);
        });
        
    } catch (error) {
        console.error('Failed to load sample data:', error);
        // Provide default data if API fails
        provideDefaultSampleData();
        showToast('Using default sample data', 'warning');
    }
}

function provideDefaultSampleData() {
    // Default domains
    const defaultDomains = [
        "AI & Machine Learning",
        "Web Development",
        "Mobile Apps",
        "Data Science",
        "IoT",
        "Cybersecurity",
        "Game Development",
        "Cloud Computing"
    ];
    
    projectDomain.innerHTML = '<option value="">Select a domain</option>';
    defaultDomains.forEach(domain => {
        const option = document.createElement('option');
        option.value = domain;
        option.textContent = domain;
        projectDomain.appendChild(option);
    });
    
    // Default languages
    const defaultLanguages = [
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
    ];
    
    codeLanguage.innerHTML = '<option value="">Select language</option>';
    defaultLanguages.forEach(lang => {
        const option = document.createElement('option');
        option.value = lang;
        option.textContent = lang;
        codeLanguage.appendChild(option);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const sectionId = button.getAttribute('data-section');
            showSection(sectionId);
            
            // Update active states
            navButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        });
    });
    
    // Project Idea Generator
    generateIdeasBtn.addEventListener('click', generateProjectIdeas);
    
    // Project Planner
    generatePlanBtn.addEventListener('click', generateProjectPlan);
    
    // Code Generator
    generateCodeBtn.addEventListener('click', generateCode);
    copyCodeBtn.addEventListener('click', copyCodeToClipboard);
    explainCodeBtn.addEventListener('click', explainGeneratedCode);
    improveCodeBtn.addEventListener('click', improveGeneratedCode);
    
    // Skill Booster
    getSkillsBtn.addEventListener('click', getSkillRecommendations);
    
    // Portfolio Generator
    portfolioForm.addEventListener('submit', generatePortfolio);
    downloadPortfolioBtn.addEventListener('click', downloadPortfolio);
    
    // Add task buttons
    document.querySelectorAll('.add-task-btn').forEach(btn => {
        btn.addEventListener('click', openTaskModal);
    });
    
    // Task modal
    document.getElementById('cancelTask').addEventListener('click', closeTaskModal);
    document.getElementById('saveTask').addEventListener('click', saveTask);
}

// Show section
function showSection(sectionId) {
    sections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
            section.classList.add('active');
        }
    });
    currentSection = sectionId;
}

// Generate Project Ideas
async function generateProjectIdeas() {
    const domain = projectDomain.value;
    
    if (!domain) {
        showToast('Please select a project domain', 'error');
        return;
    }
    
    ideaLoading.style.display = 'block';
    ideasContainer.innerHTML = '';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/generate-ideas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ domain })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayProjectIdeas(data.ideas);
        
    } catch (error) {
        console.error('Error generating ideas:', error);
        showToast('Failed to generate ideas. Please try again.', 'error');
        
        // Show placeholder on error
        ideasContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Failed to generate ideas</h3>
                <p>Please check your connection and try again</p>
            </div>
        `;
    } finally {
        ideaLoading.style.display = 'none';
    }
}

// Display project ideas
function displayProjectIdeas(ideas) {
    if (!ideas || ideas.length === 0) {
        ideasContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-lightbulb"></i>
                <h3>No ideas generated</h3>
                <p>Try selecting a different domain</p>
            </div>
        `;
        return;
    }
    
    ideasContainer.innerHTML = '';
    
    ideas.forEach(idea => {
        const ideaCard = document.createElement('div');
        ideaCard.className = 'idea-card';
        
        ideaCard.innerHTML = `
            <h3>${idea.title || 'Project Idea'}</h3>
            <span class="difficulty ${idea.difficulty?.toLowerCase() || 'beginner'}">
                ${idea.difficulty || 'Beginner'}
            </span>
            <p class="idea-description">${idea.description || 'No description available.'}</p>
            <div class="idea-skills">
                ${(idea.skills || []).map(skill => 
                    `<span class="skill-tag">${skill}</span>`
                ).join('')}
            </div>
        `;
        
        ideasContainer.appendChild(ideaCard);
    });
}

// Generate Project Plan
async function generateProjectPlan() {
    const type = projectType.value;
    
    if (!type) {
        showToast('Please enter a project type', 'error');
        return;
    }
    
    planLoading.style.display = 'block';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/generate-plan`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ project_type: type })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Store milestones for roadmap
        currentMilestones = data.milestones || [];
        
        // Initialize milestone status from localStorage
        loadMilestoneStatus();
        
        // Show roadmap container
        const roadmapContainer = document.getElementById('roadmapContainer');
        if (roadmapContainer) {
            roadmapContainer.style.display = 'block';
        }
        
        // Generate roadmap
        generateRoadmapVisualization(data);
        
        // Add AI-suggested tasks (existing functionality)
        if (data.milestones) {
            addAITasks(data.milestones);
        }
        
        // Generate Gantt chart (existing functionality)
        if (data.gantt_data) {
            generateGanttChart(data.gantt_data);
            generateEnhancedGanttChart(data.gantt_data);
        } else {
            generateDefaultGanttChart();
            generateDefaultEnhancedGanttChart();
        }
        
        showToast('Project plan generated successfully!');
        
    } catch (error) {
        console.error('Error generating plan:', error);
        showToast('Failed to generate plan. Using default template.', 'error');
        generateDefaultGanttChart();
        generateDefaultEnhancedGanttChart();
    } finally {
        planLoading.style.display = 'none';
    }
}

// Add AI-suggested tasks
function addAITasks(milestones) {
    milestones.forEach(milestone => {
        const stage = determineStageFromDescription(milestone.description);
        
        const task = {
            id: Date.now() + Math.random(),
            title: milestone.name,
            description: milestone.description,
            stage: stage
        };
        
        currentTasks[stage].push(task);
        addTaskToBoard(task);
    });
    
    updateTaskCounts();
}

function determineStageFromDescription(description) {
    const desc = description.toLowerCase();
    if (desc.includes('plan') || desc.includes('design') || desc.includes('requirement')) {
        return 'planning';
    } else if (desc.includes('test') || desc.includes('debug') || desc.includes('quality')) {
        return 'testing';
    } else if (desc.includes('document') || desc.includes('report') || desc.includes('write')) {
        return 'documentation';
    }
    return 'development';
}

// Initialize Task Board
function initTaskBoard() {
    // Add sample tasks
    const sampleTasks = [
        { id: 1, title: 'Define Requirements', description: 'List all project requirements', stage: 'planning' },
        { id: 2, title: 'Setup Development Environment', description: 'Install necessary tools and libraries', stage: 'development' },
        { id: 3, title: 'Unit Testing', description: 'Test individual components', stage: 'testing' },
        { id: 4, title: 'Write Project Report', description: 'Document the entire project', stage: 'documentation' }
    ];
    
    sampleTasks.forEach(task => {
        currentTasks[task.stage].push(task);
        addTaskToBoard(task);
    });
    
    updateTaskCounts();
    setupDragAndDrop();
}

// Add task to board
function addTaskToBoard(task) {
    const column = document.getElementById(`${task.stage}Tasks`);
    if (column) {
        const taskElement = document.createElement('div');
        taskElement.className = 'task-item';
        taskElement.dataset.id = task.id;
        taskElement.draggable = true;
        
        taskElement.innerHTML = `
            <h5>${task.title}</h5>
            <p>${task.description}</p>
        `;
        
        column.appendChild(taskElement);
    }
}

// Update task counts
function updateTaskCounts() {
    document.querySelectorAll('.task-column').forEach(column => {
        const stage = column.dataset.stage;
        const count = currentTasks[stage].length;
        column.querySelector('.task-count').textContent = count;
    });
}

// Setup drag and drop
function setupDragAndDrop() {
    const taskItems = document.querySelectorAll('.task-item');
    const taskLists = document.querySelectorAll('.task-list');
    
    taskItems.forEach(item => {
        item.addEventListener('dragstart', handleDragStart);
    });
    
    taskLists.forEach(list => {
        list.addEventListener('dragover', handleDragOver);
        list.addEventListener('drop', handleDrop);
    });
}

function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function handleDrop(e) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    const taskElement = document.querySelector(`[data-id="${taskId}"]`);
    const newStage = e.target.closest('.task-column').dataset.stage;
    
    if (taskElement) {
        // Remove from old stage
        const oldStage = Object.keys(currentTasks).find(stage => 
            currentTasks[stage].some(task => task.id == taskId)
        );
        
        if (oldStage) {
            currentTasks[oldStage] = currentTasks[oldStage].filter(task => task.id != taskId);
            
            // Update task stage
            const task = currentTasks[oldStage].find(t => t.id == taskId) || 
                        currentTasks[newStage].find(t => t.id == taskId);
            if (task) {
                task.stage = newStage;
                currentTasks[newStage].push(task);
            }
        }
        
        // Add to new column
        e.target.closest('.task-list').appendChild(taskElement);
        updateTaskCounts();
    }
}

// Task Modal
let currentColumnForNewTask = null;

function openTaskModal(e) {
    currentColumnForNewTask = e.target.closest('.task-column').dataset.stage;
    document.getElementById('taskModal').style.display = 'flex';
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDescription').value = '';
}

function closeTaskModal() {
    document.getElementById('taskModal').style.display = 'none';
    currentColumnForNewTask = null;
}

function saveTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    
    if (!title) {
        showToast('Please enter a task title', 'error');
        return;
    }
    
    const task = {
        id: Date.now(),
        title,
        description: description || 'No description',
        stage: currentColumnForNewTask
    };
    
    currentTasks[currentColumnForNewTask].push(task);
    addTaskToBoard(task);
    updateTaskCounts();
    setupDragAndDrop();
    
    closeTaskModal();
    showToast('Task added successfully!');
}

// Generate Gantt Chart
function generateGanttChart(ganttData) {
    if (!ganttData || ganttData.length === 0) {
        generateDefaultGanttChart();
        return;
    }
    
    const maxWeeks = Math.max(...ganttData.map(item => item.end_week || 0));
    
    let html = `
        <div class="gantt-chart">
            <div class="gantt-timeline">
                ${Array.from({ length: maxWeeks + 2 }, (_, i) => 
                    `<div class="gantt-week" style="flex: 1">Week ${i}</div>`
                ).join('')}
            </div>
    `;
    
    ganttData.forEach(item => {
        const start = item.start_week || 0;
        const end = item.end_week || start + 1;
        const duration = end - start;
        
        if (duration > 0) {
            html += `
                <div class="gantt-track">
                    <div class="gantt-label">${item.task}</div>
                    <div class="gantt-bar ${item.stage || 'planning'}" 
                         style="left: calc(150px + ${start * 100}px); width: ${duration * 100}px;">
                        ${item.task}
                    </div>
                </div>
            `;
        }
    });
    
    html += '</div>';
    ganttChart.innerHTML = html;
}

function generateDefaultGanttChart() {
    const defaultData = [
        { task: 'Planning', start_week: 0, end_week: 2, stage: 'planning' },
        { task: 'Development', start_week: 2, end_week: 6, stage: 'development' },
        { task: 'Testing', start_week: 6, end_week: 8, stage: 'testing' },
        { task: 'Documentation', start_week: 8, end_week: 9, stage: 'documentation' }
    ];
    
    generateGanttChart(defaultData);
}

// Generate Code
async function generateCode() {
    const prompt = document.getElementById('codePrompt').value;
    const language = document.getElementById('codeLanguage').value;

    if (!prompt) {
        showToast('Please enter a prompt', 'error');
        return;
    }

    try {
        // Show loading
        codeLoading.style.display = 'block';
        
        const res = await fetch(`${API_BASE_URL}/api/generate-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ language, prompt })
        });

        const data = await res.json();

        currentGeneratedCode = data.code;
        currentCodeLanguage = language;

        // Update the displayed code
        codeContent.textContent = data.code;
        codeLanguageLabel.textContent = language;
        
        // Enable buttons
        explainCodeBtn.disabled = false;
        improveCodeBtn.disabled = false;
        copyCodeBtn.disabled = false;
        
        // Hide any previous explanation
        codeExplanationSection.style.display = 'none';
        
        showToast('Code generated successfully!');

    } catch (e) {
        console.error('Error generating code:', e);
        showToast('Failed to generate code', 'error');
    } finally {
        codeLoading.style.display = 'none';
    }
}

// NEW: Explain Generated Code
async function explainGeneratedCode() {
    if (!currentGeneratedCode || !currentCodeLanguage) {
        showToast('Please generate some code first', 'error');
        return;
    }

    try {
        // Show loading state
        explainCodeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Explaining...';
        explainCodeBtn.disabled = true;
        
        // Show explanation section
        codeExplanationSection.style.display = 'block';
        explanationContent.innerHTML = `
            <div class="loading">
                <div class="spinner small"></div>
                <p>AI is analyzing the code...</p>
            </div>
        `;
        
        const response = await fetch(`${API_BASE_URL}/api/generate-code`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                language: currentCodeLanguage,
                prompt: `
Please explain the following ${currentCodeLanguage} code:

${currentGeneratedCode}

Explain:
1. What the code does
2. How it works step by step
3. The main logic and key functions
4. Any important variables or data structures
                
Please provide a clear, beginner-friendly explanation.
`
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const explanation = data.code || "No explanation available.";
        
        // Display the explanation
        explanationContent.innerHTML = `
            <div class="explanation-text">
                ${explanation.replace(/\n/g, '<br>')}
            </div>
        `;
        
        showToast('Code explained successfully!');
        
    } catch (error) {
        console.error('Error explaining code:', error);
        explanationContent.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Failed to generate explanation. Please try again.</p>
            </div>
        `;
        showToast('Failed to explain code. Please try again.', 'error');
    } finally {
        // Restore button state
        explainCodeBtn.innerHTML = '<i class="fas fa-info-circle"></i> Explain Code';
        explainCodeBtn.disabled = false;
    }
}

// Improve Generated Code
async function improveGeneratedCode() {
    if (!currentGeneratedCode || !currentCodeLanguage) {
        showToast('Please generate some code first', 'error');
        return;
    }
    
    try {
        // Show loading state
        const originalText = improveCodeBtn.innerHTML;
        improveCodeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Improving...';
        improveCodeBtn.disabled = true;
        
        const response = await fetch(`${API_BASE_URL}/api/generate-code`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                language: currentCodeLanguage,
                prompt: `Improve this code for better performance, readability, and best practices:\n\n${currentGeneratedCode}\n\n
                Requirements:
                1. Keep the same functionality
                2. Add comments explaining improvements
                3. Follow ${currentCodeLanguage} best practices
                4. Add error handling if missing
                5. Return ONLY the improved code`
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const improvedCode = data.code || currentGeneratedCode;
        
        // Update the displayed code with the improved version
        currentGeneratedCode = improvedCode;
        codeContent.textContent = improvedCode;
        
        showToast('Code improved successfully!');
        
    } catch (error) {
        console.error('Error improving code:', error);
        showToast('Failed to improve code. Please try again.', 'error');
    } finally {
        // Restore button state
        if (improveCodeBtn) {
            improveCodeBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Improve';
            improveCodeBtn.disabled = false;
        }
    }
}

// Copy code to clipboard
function copyCodeToClipboard() {
    const code = codeContent.textContent;
    
    navigator.clipboard.writeText(code).then(() => {
        showToast('Code copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy code:', err);
        showToast('Failed to copy code', 'error');
    });
}

// Get Skill Recommendations
async function getSkillRecommendations() {
    const domain = skillDomain.value;
    const interest = skillInterest.value;
    
    if (!domain) {
        showToast('Please enter a domain', 'error');
        return;
    }
    
    skillLoading.style.display = 'block';
    skillsContainer.innerHTML = '';
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/get-skills`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                domain, 
                interest: interest || '' 
            })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Store learning data
        learningTasks = data;
        
        // Show learning mode
        const learningMode = document.getElementById('learningMode');
        if (learningMode) {
            learningMode.style.display = 'block';
        }
        
        // Display both original and learning mode
        displaySkillRecommendations(data);
        generateWeeklyLearningPlan(data);
        
    } catch (error) {
        console.error('Error getting skills:', error);
        showToast('Failed to get recommendations. Please try again.', 'error');
        
        skillsContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Failed to load recommendations</h3>
                <p>Please check your connection and try again</p>
            </div>
        `;
    } finally {
        skillLoading.style.display = 'none';
    }
}

// Display skill recommendations
function displaySkillRecommendations(data) {
    if (!data) {
        skillsContainer.innerHTML = `
            <div class="placeholder">
                <i class="fas fa-graduation-cap"></i>
                <h3>No recommendations available</h3>
                <p>Try a different domain or interest</p>
            </div>
        `;
        return;
    }
    
    skillsContainer.innerHTML = '';
    
    // Mini Tasks
    if (data.mini_tasks && data.mini_tasks.length > 0) {
        const section = createSkillSection('Mini Tasks to Practice', 'fas fa-tasks', data.mini_tasks);
        skillsContainer.appendChild(section);
    }
    
    // Practice Exercises
    if (data.exercises && data.exercises.length > 0) {
        const section = createSkillSection('Practice Exercises', 'fas fa-dumbbell', data.exercises);
        skillsContainer.appendChild(section);
    }
    
    // Concepts to Master
    if (data.concepts && data.concepts.length > 0) {
        const section = createSkillSection('Key Concepts to Master', 'fas fa-brain', data.concepts);
        skillsContainer.appendChild(section);
    }
    
    // Learning Resources
    if (data.resources && data.resources.length > 0) {
        const section = createSkillSection('Learning Resources', 'fas fa-book', data.resources);
        skillsContainer.appendChild(section);
    }
}

function createSkillSection(title, icon, items) {
    const section = document.createElement('div');
    section.className = 'skill-section';
    
    let itemsHTML = '';
    items.forEach(item => {
        itemsHTML += `<div class="skill-item">${item}</div>`;
    });
    
    section.innerHTML = `
        <h3><i class="fas ${icon}"></i> ${title}</h3>
        <div class="skill-list">${itemsHTML}</div>
    `;
    
    return section;
}

// Generate Portfolio
async function generatePortfolio(e) {
    e.preventDefault();

    // Get form data
    const formData = {
        name: document.getElementById('portfolioName').value,
        email: document.getElementById('portfolioEmail').value,
        contact: document.getElementById('portfolioContact').value,
        college: document.getElementById('portfolioCollege').value,
        semester: document.getElementById('portfolioSemester').value,
        description: document.getElementById('portfolioDescription').value,
        tech_stack: document.getElementById('portfolioTechStack').value
            .split(',')
            .map(t => t.trim())
            .filter(t => t),
        projects: parseProjects(document.getElementById('portfolioProjects').value),
        github: document.getElementById('portfolioGithub').value,
        linkedin: document.getElementById('portfolioLinkedin').value
    };

    // Validate required fields
    if (
        !formData.name ||
        !formData.email ||
        !formData.college ||
        !formData.semester ||
        !formData.description ||
        formData.tech_stack.length === 0
    ) {
        showToast('Please fill all required fields', 'error');
        return;
    }

    portfolioLoading.style.display = 'block';
    portfolioPreview.innerHTML = '';

    try {
        const response = await fetch(`${API_BASE_URL}/api/generate-portfolio`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        generatedPortfolioHTML = data.html;

        // Render preview container
        portfolioPreview.innerHTML = `
            <h3>Portfolio Preview</h3>

            <iframe
                id="portfolioPreviewFrame"
                style="
                    width: 100%;
                    height: 420px;
                    border: none;
                    border-radius: 10px;
                    margin-top: 15px;
                    background: #ffffff;
                "
            ></iframe>

            <p style="margin-top: 15px; color: var(--text-secondary); font-size: 0.9rem;">
                Your portfolio has been generated! Scroll inside the preview to view it.
            </p>
        `;

        // Inject full HTML into iframe (CORRECT WAY)
        const iframe = document.getElementById('portfolioPreviewFrame');
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

        iframeDoc.open();
        const scrollFixCSS = `
    <style>
        html, body {
            height: auto !important;
            overflow-y: auto !important;
    }
    </style>
    `;

    const fixedHTML = generatedPortfolioHTML.replace(
        /<\/head>/i,
        `${scrollFixCSS}</head>`
);

    iframeDoc.write(fixedHTML);
        iframeDoc.close();

        downloadPortfolioBtn.disabled = false;
        showToast('Portfolio generated successfully!');

    } catch (error) {
        console.error('Error generating portfolio:', error);
        showToast('Failed to generate portfolio. Please try again.', 'error');
    } finally {
        portfolioLoading.style.display = 'none';
    }
}

function parseProjects(projectsText) {
    if (!projectsText.trim()) return [];
    
    const lines = projectsText.split('\n');
    return lines.filter(line => line.trim()).map(line => {
        const parts = line.split('-').map(p => p.trim());
        return {
            name: parts[0] || 'Project',
            description: parts[1] || '',
            link: parts[2] || ''
        };
    });
}

// Download Portfolio
function downloadPortfolio() {
    if (!generatedPortfolioHTML) {
        showToast('No portfolio to download', 'error');
        return;
    }
    
    const blob = new Blob([generatedPortfolioHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio_${document.getElementById('portfolioName').value.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('Portfolio downloaded!');
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// ================================================
// ENHANCED FEATURES - KEEP EXISTING BUT FIXED
// ================================================

// ===== Project Roadmap Visualizer =====
let currentMilestones = [];
let milestoneStatus = {};

function loadMilestoneStatus() {
    const saved = localStorage.getItem(`milestoneStatus_${projectType.value}`);
    if (saved) {
        milestoneStatus = JSON.parse(saved);
    } else {
        // Initialize all milestones as not started
        currentMilestones.forEach(milestone => {
            milestoneStatus[milestone.id] = 'not-started';
        });
        saveMilestoneStatus();
    }
}

function saveMilestoneStatus() {
    localStorage.setItem(`milestoneStatus_${projectType.value}`, JSON.stringify(milestoneStatus));
}

function generateRoadmapVisualization(data) {
    const timeline = document.getElementById('milestoneTimeline');
    if (!timeline) return;
    
    timeline.innerHTML = '';
    
    // Create timeline line
    const timelineLine = document.createElement('div');
    timelineLine.className = 'timeline-line';
    timeline.appendChild(timelineLine);
    
    // Create milestone items container
    const milestoneItems = document.createElement('div');
    milestoneItems.className = 'milestone-items';
    
    currentMilestones.forEach((milestone, index) => {
        const status = milestoneStatus[milestone.id] || 'not-started';
        const statusText = status.replace('-', ' ');
        
        const milestoneItem = document.createElement('div');
        milestoneItem.className = `milestone-item ${status}`;
        milestoneItem.dataset.id = milestone.id;
        
        milestoneItem.innerHTML = `
            <div class="milestone-dot"></div>
            <div class="milestone-content">
                <div class="milestone-header">
                    <span class="milestone-title">${milestone.name}</span>
                    <span class="milestone-status status-${status}">${statusText.toUpperCase()}</span>
                </div>
                <p class="milestone-description">${milestone.description}</p>
                <div class="milestone-duration">
                    <i class="fas fa-clock"></i> ${milestone.duration_weeks} week${milestone.duration_weeks > 1 ? 's' : ''}
                </div>
                <div class="milestone-actions">
                    <button class="status-btn" data-action="start" style="background: rgba(67, 97, 238, 0.1); color: var(--primary-color);">
                        <i class="fas fa-play"></i> Start
                    </button>
                    <button class="status-btn" data-action="progress" style="background: rgba(248, 150, 30, 0.1); color: var(--warning-color);">
                        <i class="fas fa-spinner"></i> In Progress
                    </button>
                    <button class="status-btn" data-action="complete" style="background: rgba(76, 201, 240, 0.1); color: var(--success-color);">
                        <i class="fas fa-check"></i> Complete
                    </button>
                </div>
            </div>
        `;
        
        // Add event listeners for status buttons
        milestoneItem.querySelectorAll('.status-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                updateMilestoneStatus(milestone.id, action);
            });
        });
        
        milestoneItems.appendChild(milestoneItem);
        
        // Animate in with delay
        setTimeout(() => {
            milestoneItem.classList.add('visible');
        }, index * 200);
    });
    
    timeline.appendChild(milestoneItems);
    
    // Add filter functionality
    setupMilestoneFilters();
}

function updateMilestoneStatus(milestoneId, action) {
    let newStatus = 'not-started';
    switch(action) {
        case 'start':
            newStatus = 'in-progress';
            break;
        case 'progress':
            newStatus = 'in-progress';
            break;
        case 'complete':
            newStatus = 'completed';
            break;
    }
    
    milestoneStatus[milestoneId] = newStatus;
    saveMilestoneStatus();
    
    // Update UI
    const milestoneItem = document.querySelector(`.milestone-item[data-id="${milestoneId}"]`);
    if (milestoneItem) {
        milestoneItem.className = `milestone-item ${newStatus}`;
        const statusSpan = milestoneItem.querySelector('.milestone-status');
        statusSpan.className = `milestone-status status-${newStatus}`;
        statusSpan.textContent = newStatus.replace('-', ' ').toUpperCase();
        
        // Add completion animation
        if (newStatus === 'completed') {
            milestoneItem.querySelector('.milestone-dot').style.animation = 'none';
            setTimeout(() => {
                milestoneItem.querySelector('.milestone-dot').style.boxShadow = '0 0 0 8px rgba(76, 201, 240, 0.3)';
            }, 100);
        }
    }
    
    showToast(`Milestone status updated!`);
}

function setupMilestoneFilters() {
    document.querySelectorAll('.status-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            document.querySelectorAll('.status-filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterStatus = btn.dataset.status;
            filterMilestones(filterStatus);
        });
    });
}

function filterMilestones(status) {
    document.querySelectorAll('.milestone-item').forEach(item => {
        if (status === 'all' || item.classList.contains(status)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

function generateEnhancedGanttChart(ganttData) {
    const container = document.getElementById('ganttChartEnhanced');
    if (!container) return;
    
    container.innerHTML = '';
    
    const maxWeeks = Math.max(...ganttData.map(item => item.end_week || 0));
    const barHeight = 40;
    const barSpacing = 20;
    
    // Create grid
    const grid = document.createElement('div');
    grid.className = 'gantt-grid';
    
    for (let i = 0; i <= maxWeeks; i++) {
        const cell = document.createElement('div');
        cell.className = 'gantt-grid-cell';
        
        const label = document.createElement('div');
        label.className = 'gantt-grid-label';
        label.textContent = `Week ${i}`;
        cell.appendChild(label);
        
        grid.appendChild(cell);
    }
    container.appendChild(grid);
    
    // Create bars container
    const barsContainer = document.createElement('div');
    barsContainer.className = 'gantt-bars-container';
    
    ganttData.forEach((item, index) => {
        const start = item.start_week || 0;
        const end = item.end_week || start + 1;
        const duration = end - start;
        
        if (duration > 0) {
            const bar = document.createElement('div');
            bar.className = 'gantt-bar-enhanced';
            bar.style.top = `${index * (barHeight + barSpacing)}px`;
            bar.style.left = `${(start / maxWeeks) * 100}%`;
            bar.style.width = `${(duration / maxWeeks) * 100}%`;
            
            // Set color based on stage
            let bgColor = '#4361ee';
            switch(item.stage) {
                case 'planning': bgColor = '#4cc9f0'; break;
                case 'development': bgColor = '#7209b7'; break;
                case 'testing': bgColor = '#f8961e'; break;
                case 'documentation': bgColor = '#38b000'; break;
            }
            
            bar.style.background = bgColor;
            bar.textContent = item.task;
            
            // Add progress indicator
            const progress = document.createElement('div');
            progress.className = 'bar-progress';
            progress.style.background = 'rgba(255, 255, 255, 0.3)';
            progress.style.width = '0%';
            bar.appendChild(progress);
            
            barsContainer.appendChild(bar);
            
            // Animate progress
            setTimeout(() => {
                progress.style.width = '100%';
            }, 500 + index * 200);
        }
    });
    
    container.appendChild(barsContainer);
}

function generateDefaultEnhancedGanttChart() {
    const defaultData = [
        { task: 'Planning', start_week: 0, end_week: 2, stage: 'planning' },
        { task: 'Development', start_week: 2, end_week: 6, stage: 'development' },
        { task: 'Testing', start_week: 6, end_week: 8, stage: 'testing' },
        { task: 'Documentation', start_week: 8, end_week: 9, stage: 'documentation' }
    ];
    
    generateEnhancedGanttChart(defaultData);
}

// ===== Skill Learning Mode =====
let currentWeek = 1;
let learningTasks = {};

function generateWeeklyLearningPlan(skillsData) {
    const weeklyPlan = document.getElementById('weeklyPlan');
    if (!weeklyPlan) return;
    
    weeklyPlan.innerHTML = '';
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    // Distribute tasks across days
    const allTasks = [
        ...(skillsData.mini_tasks || []),
        ...(skillsData.exercises || []).map(ex => `Exercise: ${ex}`),
        ...(skillsData.concepts || []).map(con => `Learn: ${con}`)
    ];
    
    // Load saved progress
    const savedProgress = localStorage.getItem(`learningProgress_${skillDomain.value}_week${currentWeek}`);
    let dayProgress = savedProgress ? JSON.parse(savedProgress) : {};
    
    days.forEach((day, dayIndex) => {
        const dayTasks = allTasks.slice(dayIndex * 2, (dayIndex + 1) * 2);
        const progress = dayProgress[day] || dayTasks.map(() => false);
        
        const dayCard = document.createElement('div');
        dayCard.className = 'day-card fade-in';
        dayCard.style.animationDelay = `${dayIndex * 0.1}s`;
        
        let checklistHTML = '';
        dayTasks.forEach((task, taskIndex) => {
            const isChecked = progress[taskIndex] || false;
            checklistHTML += `
                <div class="checklist-item ${isChecked ? 'checked' : ''}" data-task="${taskIndex}">
                    <div class="checkbox-custom ${isChecked ? 'checked' : ''}"></div>
                    <span class="checklist-text">${task}</span>
                </div>
            `;
        });
        
        dayCard.innerHTML = `
            <div class="day-header">
                <span class="day-title">${day}</span>
                <span class="day-progress">${progress.filter(Boolean).length}/${dayTasks.length} completed</span>
            </div>
            <div class="task-checklist">
                ${checklistHTML || '<p class="muted">No tasks for today</p>'}
            </div>
        `;
        
        // Add checklist functionality
        dayCard.querySelectorAll('.checklist-item').forEach((item, index) => {
            const checkbox = item.querySelector('.checkbox-custom');
            checkbox.addEventListener('click', () => {
                const isChecked = item.classList.contains('checked');
                item.classList.toggle('checked');
                checkbox.classList.toggle('checked');
                
                // Update progress
                if (!dayProgress[day]) dayProgress[day] = dayTasks.map(() => false);
                dayProgress[day][index] = !isChecked;
                
                // Update progress display
                const completed = dayProgress[day].filter(Boolean).length;
                item.closest('.day-card').querySelector('.day-progress').textContent = 
                    `${completed}/${dayTasks.length} completed`;
                
                // Save to localStorage
                localStorage.setItem(`learningProgress_${skillDomain.value}_week${currentWeek}`, 
                    JSON.stringify(dayProgress));
                
                // Show completion animation
                if (!isChecked) {
                    checkbox.style.transform = 'scale(1.2)';
                    setTimeout(() => {
                        checkbox.style.transform = 'scale(1)';
                    }, 200);
                }
            });
        });
        
        weeklyPlan.appendChild(dayCard);
    });
    
    // Update week display
    document.getElementById('currentWeek').textContent = `Week ${currentWeek}`;
    
    // Add resource links section
    if (skillsData.resources && skillsData.resources.length > 0) {
        const resourcesSection = document.createElement('div');
        resourcesSection.className = 'resource-links';
        resourcesSection.innerHTML = `
            <h4><i class="fas fa-link"></i> Learning Resources</h4>
            ${skillsData.resources.map(resource => {
                // Check if resource is a URL
                const isUrl = resource.toLowerCase().includes('http') || 
                             resource.toLowerCase().includes('.com') ||
                             resource.toLowerCase().includes('.org');
                
                if (isUrl) {
                    return `<a href="${resource}" target="_blank" class="resource-link">
                        <i class="fas fa-external-link-alt"></i> ${resource.substring(0, 30)}...
                    </a>`;
                } else {
                    return `<span class="resource-link" style="cursor: pointer; background: rgba(148, 163, 184, 0.1); color: var(--text-secondary);">
                        <i class="fas fa-book"></i> ${resource}
                    </span>`;
                }
            }).join('')}
        `;
        weeklyPlan.appendChild(resourcesSection);
    }
    
    // Setup week navigation
    setupWeekNavigation();
}

function setupWeekNavigation() {
    const prevWeekBtn = document.getElementById('prevWeek');
    const nextWeekBtn = document.getElementById('nextWeek');
    
    if (prevWeekBtn) {
        prevWeekBtn.addEventListener('click', () => {
            if (currentWeek > 1) {
                currentWeek--;
                generateWeeklyLearningPlan(learningTasks);
            }
        });
    }
    
    if (nextWeekBtn) {
        nextWeekBtn.addEventListener('click', () => {
            currentWeek++;
            generateWeeklyLearningPlan(learningTasks);
        });
    }
}