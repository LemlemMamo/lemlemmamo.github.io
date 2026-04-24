let projects = JSON.parse(localStorage.getItem('projects')) || [];

// Toggle add project form
function toggleAddProjectForm() {
    const form = document.getElementById('projectForm');
    form.classList.toggle('hidden');
    if (!form.classList.contains('hidden')) {
        document.getElementById('projectTitle').focus();
    }
}

// Handle image preview
document.getElementById('projectImage').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const preview = document.getElementById('imagePreview');
            preview.src = event.target.result;
            preview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
});

// Handle file info display
document.getElementById('projectFile').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const fileInfo = document.getElementById('fileInfo');
        const fileSize = (file.size / 1024).toFixed(2);
        fileInfo.textContent = `✓ ${file.name} (${fileSize} KB)`;
    }
});

// Handle form submission
document.getElementById('projectForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const title = document.getElementById('projectTitle').value;
    const desc = document.getElementById('projectDesc').value;
    const imageInput = document.getElementById('projectImage');
    const fileInput = document.getElementById('projectFile');

    // Create project object
    const project = {
        id: Date.now(),
        title: title,
        desc: desc,
        image: null,
        file: null,
        fileName: null
    };

    // Handle image
    if (imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(event) {
            project.image = event.target.result;
            
            // Handle file
            if (fileInput.files[0]) {
                const fileReader = new FileReader();
                fileReader.onload = function(fileEvent) {
                    project.file = fileEvent.target.result;
                    project.fileName = fileInput.files[0].name;
                    saveAndRender(project);
                };
                fileReader.readAsArrayBuffer(fileInput.files[0]);
            } else {
                saveAndRender(project);
            }
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else if (fileInput.files[0]) {
        const fileReader = new FileReader();
        fileReader.onload = function(event) {
            project.file = event.target.result;
            project.fileName = fileInput.files[0].name;
            saveAndRender(project);
        };
        fileReader.readAsArrayBuffer(fileInput.files[0]);
    } else {
        saveAndRender(project);
    }
});

// Save project and render
function saveAndRender(project) {
    projects.push(project);
    localStorage.setItem('projects', JSON.stringify(projects));
    renderProjects();
    
    // Reset form
    document.getElementById('projectForm').reset();
    document.getElementById('imagePreview').classList.add('hidden');
    document.getElementById('fileInfo').textContent = '';
    toggleAddProjectForm();
}

// Render projects
function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    grid.innerHTML = '';

    projects.forEach(project => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.innerHTML = `
            ${project.image ? `<img src="${project.image}" alt="${project.title}" class="project-image">` : '<div class="project-image" style="display:flex;align-items:center;justify-content:center;color:#666;">No Image</div>'}
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-desc">${project.desc}</p>
                <div class="project-footer">
                    ${project.file ? `<a href="#" class="download-btn" onclick="downloadFile(${project.id})">Download File</a>` : '<span></span>'}
                    <button class="delete-btn" onclick="deleteProject(${project.id})">Delete</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Download file
function downloadFile(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (project && project.file) {
        const blob = new Blob([new Uint8Array(project.file)]);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = project.fileName;
        a.click();
        window.URL.revokeObjectURL(url);
    }
}

// Delete project
function deleteProject(projectId) {
    if (confirm('Are you sure you want to delete this project?')) {
        projects = projects.filter(p => p.id !== projectId);
        localStorage.setItem('projects', JSON.stringify(projects));
        renderProjects();
    }
}

// Initial render
renderProjects();
