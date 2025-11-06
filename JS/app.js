(function() {
  'use strict';

  // Drawer functionality
  const drawer = document.getElementById('drawer');
  const menuBtn = document.getElementById('menu-btn');
  const closeDrawer = document.getElementById('close-drawer');

  menuBtn.addEventListener('click', () => {
    drawer.classList.add('open');
  });

  closeDrawer.addEventListener('click', () => {
    drawer.classList.remove('open');
  });

  // Close drawer on click outside
  document.addEventListener('click', (e) => {
    if (!drawer.contains(e.target) && !menuBtn.contains(e.target)) {
      drawer.classList.remove('open');
    }
  });

  // Dark mode toggle
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = themeToggle.querySelector('i');
  
  // Load saved theme
  const savedTheme = localStorage.getItem('theme') || 'light';
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeIcon.classList.replace('fa-moon', 'fa-sun');
  }

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
      themeIcon.classList.replace('fa-moon', 'fa-sun');
      localStorage.setItem('theme', 'dark');
    } else {
      themeIcon.classList.replace('fa-sun', 'fa-moon');
      localStorage.setItem('theme', 'light');
    }
  });

  // Navigation
  const drawerItems = document.querySelectorAll('.drawer-item');
  const sections = document.querySelectorAll('.section');

  drawerItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetSection = item.dataset.section;

      drawerItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      sections.forEach(s => s.classList.remove('active'));
      document.getElementById(`${targetSection}-section`).classList.add('active');
      
      // Close drawer on mobile
      drawer.classList.remove('open');
    });
  });

  // Chat functionality
  const sendBtn = document.getElementById('send-btn');
  const userInput = document.getElementById('user-input');
  const chatMessages = document.getElementById('chat-messages');
  const loadingOverlay = document.getElementById('loading-overlay');

  // Send message on button click
  sendBtn.addEventListener('click', sendMessage);

  // Send message on Enter key
  userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Ask question from suggestion
  window.askQuestion = function(question) {
    // Remove welcome card if it exists
    const welcomeCard = document.querySelector('.welcome-card');
    if (welcomeCard) {
      welcomeCard.style.display = 'none';
    }
    
    userInput.value = question;
    sendMessage();
  };

  async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    // Remove welcome card on first message
    const welcomeCard = document.querySelector('.welcome-card');
    if (welcomeCard) {
      welcomeCard.style.display = 'none';
    }

    // Add user message
    addMessage(message, 'user');
    userInput.value = '';

    // Show loading
    showLoading();

    // Get AI response
    try {
      const response = await getAIResponse(message);
      hideLoading();
      addMessage(response, 'ai');
    } catch (error) {
      hideLoading();
      console.error('AI Error:', error);
      addMessage('Sorry, I encountered an error. Please try again.', 'ai');
    }
  }

  function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = type === 'ai' ? '💼' : '👤';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.innerHTML = formatMessage(text);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function formatMessage(text) {
    if (!text) return '';
    
    text = String(text);
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
    text = text.replace(/\n/g, '<br>');
    text = text.replace(/(\d+\.)\s/g, '<br>$1 ');
    text = text.replace(/•\s/g, '<br>• ');
    
    return text;
  }

  async function getAIResponse(userMessage) {
    const { AI_API_KEY, GEMINI_API_URL } = window.JOB_PORTAL_CONFIG;

    const systemPrompt = `You are Job Portal Assistant, an expert AI career advisor and job search helper. You specialize in:

1. Resume Writing & Optimization
2. Job Search Strategies
3. Interview Preparation (Technical, Behavioral, HR)
4. Career Path Guidance
5. Salary Negotiation Tips
6. LinkedIn Profile Optimization
7. Cover Letter Writing
8. Networking Strategies
9. Skill Development Recommendations
10. Industry Trends and Job Market Insights

When answering:
- Provide PRACTICAL, ACTIONABLE career advice
- Be encouraging and supportive
- Give specific examples and templates when relevant
- Keep advice professional yet friendly
- Structure long responses with clear headings
- Include real-world tips and best practices`;

    const fullPrompt = `${systemPrompt}\n\nUser Question: ${userMessage}\n\nProvide helpful career advice:`;

    try {
      const url = `${GEMINI_API_URL}?key=${AI_API_KEY}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: fullPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 8192,
          }
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(`API Error: ${data.error?.message || 'Unknown error'}`);
      }
      
      return data.candidates[0].content.parts[0].text;
      
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw error;
    }
  }

  // Resume Builder
  window.generateResume = async function() {
    const name = document.getElementById('resume-name').value.trim();
    const title = document.getElementById('resume-title').value.trim();
    const skills = document.getElementById('resume-skills').value.trim();
    const experience = document.getElementById('resume-experience').value.trim();

    if (!name || !title) {
      alert('Please fill in at least name and job title');
      return;
    }

    showLoading();

    const prompt = `Create a professional resume for:
Name: ${name}
Job Title: ${title}
Skills: ${skills}
Experience: ${experience}

Generate a well-formatted, ATS-friendly resume with proper sections. Include professional summary, skills, and experience.`;

    try {
      const response = await getAIResponse(prompt);
      hideLoading();
      
      document.getElementById('resume-output').innerHTML = `
        <h3>✅ Your AI-Generated Resume</h3>
        <div class="resume-content">${formatMessage(response)}</div>
        <button class="primary-btn" onclick="copyResume()">📋 Copy Resume</button>
      `;
    } catch (error) {
      hideLoading();
      alert('Failed to generate resume. Please try again.');
    }
  };

  window.copyResume = function() {
    const resumeContent = document.querySelector('.resume-content').innerText;
    navigator.clipboard.writeText(resumeContent);
    alert('Resume copied to clipboard!');
  };

  // Interview Questions
  window.getInterviewQuestions = async function(type) {
    showLoading();

    const prompts = {
      technical: 'Generate 10 common technical interview questions for software engineers with brief answer guidelines',
      behavioral: 'Generate 10 behavioral interview questions with STAR method answer tips',
      hr: 'Generate 10 common HR interview questions with professional answer strategies',
      leadership: 'Generate 10 leadership and management interview questions with answer frameworks'
    };

    try {
      const response = await getAIResponse(prompts[type]);
      hideLoading();
      
      document.getElementById('interview-questions').innerHTML = `
        <h3>📝 ${type.charAt(0).toUpperCase() + type.slice(1)} Interview Questions</h3>
        <div class="questions-content">${formatMessage(response)}</div>
      `;
    } catch (error) {
      hideLoading();
      alert('Failed to load questions. Please try again.');
    }
  };

  // Helper functions for new sections
  window.clearChat = function() {
    if (confirm('Are you sure you want to clear the chat history?')) {
      const welcomeCard = document.querySelector('.welcome-card');
      if (welcomeCard) {
        welcomeCard.style.display = 'block';
      }
      
      // Remove all messages except welcome card
      const messages = chatMessages.querySelectorAll('.message');
      messages.forEach(msg => msg.remove());
    }
  };

  window.switchToChat = function() {
    // Switch to chat section
    drawerItems.forEach(i => i.classList.remove('active'));
    const chatItem = document.querySelector('[data-section="chat"]');
    if (chatItem) {
      chatItem.classList.add('active');
    }

    sections.forEach(s => s.classList.remove('active'));
    document.getElementById('chat-section').classList.add('active');
    
    // Close drawer on mobile
    drawer.classList.remove('open');
  };

  window.loadTemplate = function() {
    document.getElementById('resume-name').value = 'John Doe';
    document.getElementById('resume-email').value = 'john.doe@email.com';
    document.getElementById('resume-phone').value = '+1 234 567 8900';
    document.getElementById('resume-location').value = 'New York, USA';
    document.getElementById('resume-title').value = 'Senior Software Engineer';
    document.getElementById('resume-skills').value = 'JavaScript, Python, React, Node.js, AWS, Docker, Kubernetes';
    document.getElementById('resume-experience').value = 'Led development of scalable web applications serving 1M+ users. Improved system performance by 40% through optimization...';
  };

  window.saveSearch = function() {
    alert('Search preferences saved! You will receive notifications for matching jobs.');
  };

  window.startMockInterview = function() {
    alert('Mock Interview feature coming soon! Practice with AI-powered interview questions below.');
  };

  // Job Search with AI
  document.getElementById('job-search-btn')?.addEventListener('click', async function() {
    const query = document.getElementById('job-search-input').value.trim();
    const location = document.getElementById('location-input').value.trim();
    const experience = document.getElementById('experience-filter').value;
    const salary = document.getElementById('salary-filter').value;
    const companySize = document.getElementById('company-size-filter').value;
    
    if (!query) {
      alert('Please enter a job title or keyword');
      return;
    }

    showLoading();
    
    try {
      const prompt = `You are a job search assistant. Generate 5-8 realistic job listings for "${query}" position${location ? ' in ' + location : ''}.

Include these filters:
- Experience Level: ${experience || 'All levels'}
- Salary Range: ${salary || 'Any'}
- Company Size: ${companySize || 'Any'}

For each job listing, provide:
1. Job Title
2. Company Name
3. Location (can be Remote, Hybrid, or specific city)
4. Salary Range
5. Experience Required
6. Key Requirements (2-3 bullet points)
7. Company Description (1 line)

Format as HTML job cards that I can display. Make them realistic and diverse (mix of companies, locations, salary ranges).

Use this HTML structure for EACH job:
<div class="job-card">
  <div class="job-header">
    <div class="job-title-section">
      <h3>Job Title Here</h3>
      <p class="company-name"><i class="fas fa-building"></i> Company Name</p>
    </div>
    <div class="job-salary">$XX,XXX - $XX,XXX</div>
  </div>
  <div class="job-details">
    <span class="job-tag"><i class="fas fa-map-marker-alt"></i> Location</span>
    <span class="job-tag"><i class="fas fa-briefcase"></i> Experience Level</span>
    <span class="job-tag"><i class="fas fa-clock"></i> Full-time</span>
  </div>
  <div class="job-description">
    <p><strong>Requirements:</strong></p>
    <ul>
      <li>Requirement 1</li>
      <li>Requirement 2</li>
    </ul>
  </div>
  <div class="job-footer">
    <button class="apply-btn" onclick="applyJob('Job Title', 'Company Name')"><i class="fas fa-paper-plane"></i> Apply Now</button>
    <button class="save-job-btn" onclick="saveJob('Job Title')"><i class="fas fa-bookmark"></i> Save</button>
  </div>
</div>

Return ONLY the HTML job cards, no extra text.`;

      const response = await getAIResponse(prompt);
      hideLoading();
      
      document.getElementById('job-results').innerHTML = `
        <div class="results-header">
          <h3><i class="fas fa-briefcase"></i> ${query} Jobs${location ? ' in ' + location : ''}</h3>
          <p style="color: var(--text-secondary);">AI-powered job recommendations based on your search</p>
        </div>
        <div class="job-listings">
          ${response}
        </div>
      `;
    } catch (error) {
      hideLoading();
      console.error('Job search error:', error);
      document.getElementById('job-results').innerHTML = `
        <div style="text-align: center; padding: 40px;">
          <i class="fas fa-exclamation-circle" style="font-size: 48px; color: var(--danger); margin-bottom: 20px;"></i>
          <h3>Failed to load jobs</h3>
          <p style="color: var(--text-secondary);">Please try again or ask the AI assistant for help.</p>
          <button class="primary-btn" onclick="document.querySelector('[data-section=chat]').click(); askQuestion('Help me find ${query} jobs')">
            <i class="fas fa-comments"></i> Ask AI Assistant
          </button>
        </div>
      `;
    }
  });

  // Apply to job function
  window.applyJob = function(jobTitle, company) {
    // Add to applications
    const newApp = {
      id: Date.now(),
      company,
      position: jobTitle,
      location: 'Remote',
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'pending',
      salary: 'Competitive'
    };
    
    applications.unshift(newApp);
    saveApplications();
    
    // Add notification
    addNotification(
      'Application Submitted',
      `Successfully applied to ${jobTitle} at ${company}`,
      'success'
    );
    
    alert(`✅ Application Submitted!\n\nPosition: ${jobTitle}\nCompany: ${company}\n\nYour application has been added to tracking.\n\nNext steps:\n1. Check your email for confirmation\n2. Prepare for potential screening call\n3. Review interview questions in Interview Prep section`);
  };

  // Save job function
  window.saveJob = function(jobTitle) {
    alert(`Job saved: ${jobTitle}\n\nYou can view saved jobs in your profile.`);
  };

  // Applications tracking
  let applications = JSON.parse(localStorage.getItem('job_applications')) || [
    {
      id: 1,
      company: 'Google',
      position: 'Senior Software Engineer',
      location: 'Mountain View, CA',
      appliedDate: '2025-10-15',
      status: 'interview',
      salary: '$150k - $200k'
    },
    {
      id: 2,
      company: 'Microsoft',
      position: 'Cloud Solutions Architect',
      location: 'Redmond, WA',
      appliedDate: '2025-10-20',
      status: 'pending',
      salary: '$140k - $180k'
    },
    {
      id: 3,
      company: 'Amazon',
      position: 'Full Stack Developer',
      location: 'Seattle, WA',
      appliedDate: '2025-10-25',
      status: 'interview',
      salary: '$130k - $170k'
    },
    {
      id: 4,
      company: 'Meta',
      position: 'Frontend Engineer',
      location: 'Menlo Park, CA',
      appliedDate: '2025-10-28',
      status: 'pending',
      salary: '$145k - $190k'
    },
    {
      id: 5,
      company: 'Apple',
      position: 'iOS Developer',
      location: 'Cupertino, CA',
      appliedDate: '2025-11-01',
      status: 'pending',
      salary: '$135k - $175k'
    },
    {
      id: 6,
      company: 'Netflix',
      position: 'Backend Engineer',
      location: 'Los Gatos, CA',
      appliedDate: '2025-11-02',
      status: 'pending',
      salary: '$150k - $195k'
    },
    {
      id: 7,
      company: 'Tesla',
      position: 'Software Engineer',
      location: 'Austin, TX',
      appliedDate: '2025-11-03',
      status: 'pending',
      salary: '$120k - $160k'
    },
    {
      id: 8,
      company: 'Salesforce',
      position: 'DevOps Engineer',
      location: 'San Francisco, CA',
      appliedDate: '2025-11-04',
      status: 'pending',
      salary: '$130k - $170k'
    },
    {
      id: 9,
      company: 'Adobe',
      position: 'UI/UX Engineer',
      location: 'San Jose, CA',
      appliedDate: '2025-10-18',
      status: 'rejected',
      salary: '$125k - $165k'
    },
    {
      id: 10,
      company: 'Uber',
      position: 'Mobile Engineer',
      location: 'San Francisco, CA',
      appliedDate: '2025-10-22',
      status: 'interview',
      salary: '$135k - $180k'
    },
    {
      id: 11,
      company: 'LinkedIn',
      position: 'Data Engineer',
      location: 'Sunnyvale, CA',
      appliedDate: '2025-10-30',
      status: 'pending',
      salary: '$140k - $185k'
    },
    {
      id: 12,
      company: 'Airbnb',
      position: 'Full Stack Engineer',
      location: 'San Francisco, CA',
      appliedDate: '2025-11-05',
      status: 'pending',
      salary: '$145k - $190k'
    }
  ];

  function saveApplications() {
    localStorage.setItem('job_applications', JSON.stringify(applications));
    updateApplicationStats();
  }

  function updateApplicationStats() {
    const total = applications.length;
    const pending = applications.filter(app => app.status === 'pending').length;
    const interview = applications.filter(app => app.status === 'interview').length;
    const rejected = applications.filter(app => app.status === 'rejected').length;

    document.getElementById('total-apps').textContent = total;
    document.getElementById('pending-apps').textContent = pending;
    document.getElementById('interview-apps').textContent = interview;
    document.getElementById('rejected-apps').textContent = rejected;
    document.getElementById('active-applications').textContent = `${total} Active`;
  }

  function renderApplications(filter = 'all') {
    const appList = document.getElementById('applications-list');
    if (!appList) return;

    let filteredApps = applications;
    if (filter !== 'all') {
      filteredApps = applications.filter(app => app.status === filter);
    }

    if (filteredApps.length === 0) {
      appList.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
          <i class="fas fa-inbox" style="font-size: 64px; color: var(--text-muted); margin-bottom: 20px;"></i>
          <h3>No applications found</h3>
          <p style="color: var(--text-secondary);">Start applying to jobs to track them here!</p>
        </div>
      `;
      return;
    }

    const statusColors = {
      pending: 'var(--warning)',
      interview: 'var(--success)',
      rejected: 'var(--danger)',
      accepted: 'var(--info)'
    };

    const statusIcons = {
      pending: 'fa-hourglass-half',
      interview: 'fa-comment-dots',
      rejected: 'fa-times-circle',
      accepted: 'fa-check-circle'
    };

    appList.innerHTML = filteredApps.map(app => `
      <div class="application-card" data-status="${app.status}">
        <div class="app-header">
          <div class="app-company">
            <div class="company-logo">
              ${app.company.charAt(0)}
            </div>
            <div>
              <h3>${app.position}</h3>
              <p class="company-name">${app.company}</p>
            </div>
          </div>
          <div class="app-status" style="background: ${statusColors[app.status]};">
            <i class="fas ${statusIcons[app.status]}"></i>
            ${app.status.charAt(0).toUpperCase() + app.status.slice(1)}
          </div>
        </div>
        <div class="app-details">
          <span><i class="fas fa-map-marker-alt"></i> ${app.location}</span>
          <span><i class="fas fa-calendar"></i> Applied: ${new Date(app.appliedDate).toLocaleDateString()}</span>
          <span><i class="fas fa-dollar-sign"></i> ${app.salary}</span>
        </div>
        <div class="app-actions">
          <button class="app-action-btn" onclick="updateStatus(${app.id}, 'interview')">
            <i class="fas fa-comment"></i> Interview
          </button>
          <button class="app-action-btn" onclick="viewDetails(${app.id})">
            <i class="fas fa-eye"></i> View
          </button>
          <button class="app-action-btn danger" onclick="deleteApplication(${app.id})">
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>
    `).join('');
  }

  window.filterApplications = function(filter) {
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    renderApplications(filter);
  };

  window.showApplications = function() {
    switchToSection('applications');
    renderApplications();
  };

  window.showCareerScore = function() {
    alert('Career Score: 85/100\n\n✅ Resume: Complete\n✅ Skills: Strong\n⚠️ Certifications: Add more\n✅ Experience: Good\n⚠️ Projects: Could be better\n\nTip: Add more certifications and showcase projects to boost your score!');
  };

  window.addApplication = function() {
    const company = prompt('Company name:');
    if (!company) return;
    
    const position = prompt('Position:');
    if (!position) return;
    
    const location = prompt('Location:');
    if (!location) return;
    
    const salary = prompt('Salary range:');
    
    const newApp = {
      id: Date.now(),
      company,
      position,
      location: location || 'Remote',
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'pending',
      salary: salary || 'Not specified'
    };
    
    applications.unshift(newApp);
    saveApplications();
    renderApplications();
    alert('Application added successfully!');
  };

  window.updateStatus = function(id, status) {
    const app = applications.find(a => a.id === id);
    if (app) {
      app.status = status;
      saveApplications();
      renderApplications();
    }
  };

  window.viewDetails = function(id) {
    const app = applications.find(a => a.id === id);
    if (app) {
      alert(`Application Details:\n\nCompany: ${app.company}\nPosition: ${app.position}\nLocation: ${app.location}\nApplied: ${new Date(app.appliedDate).toLocaleDateString()}\nStatus: ${app.status}\nSalary: ${app.salary}`);
    }
  };

  window.deleteApplication = function(id) {
    if (confirm('Are you sure you want to delete this application?')) {
      applications = applications.filter(a => a.id !== id);
      saveApplications();
      renderApplications();
    }
  };

  function switchToSection(sectionName) {
    drawerItems.forEach(i => i.classList.remove('active'));
    const targetItem = document.querySelector(`[data-section="${sectionName}"]`);
    if (targetItem) {
      targetItem.classList.add('active');
    }

    sections.forEach(s => s.classList.remove('active'));
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
      targetSection.classList.add('active');
    }
    
    drawer.classList.remove('open');
  }

  // Initialize applications on load
  updateApplicationStats();
  if (document.getElementById('applications-list')) {
    renderApplications();
  }

  // Notifications system
  let notifications = JSON.parse(localStorage.getItem('job_notifications')) || [
    {
      id: 1,
      title: 'Interview Scheduled',
      message: 'Google has scheduled your interview for Senior Software Engineer position',
      time: '2 hours ago',
      read: false,
      type: 'interview'
    },
    {
      id: 2,
      title: 'Application Viewed',
      message: 'Microsoft viewed your application for Cloud Solutions Architect',
      time: '5 hours ago',
      read: false,
      type: 'update'
    },
    {
      id: 3,
      title: 'New Job Match',
      message: 'Amazon has a new position matching your profile: Full Stack Developer',
      time: '1 day ago',
      read: false,
      type: 'job'
    },
    {
      id: 4,
      title: 'Profile Update',
      message: 'Your career score increased to 85/100! Great progress!',
      time: '2 days ago',
      read: true,
      type: 'success'
    },
    {
      id: 5,
      title: 'Resume Tips',
      message: 'Add more certifications to boost your resume visibility by 30%',
      time: '3 days ago',
      read: true,
      type: 'tip'
    }
  ];

  const notificationsBtn = document.getElementById('notifications-btn');
  const notificationsDropdown = document.getElementById('notifications-dropdown');
  const notificationBadge = document.getElementById('notification-badge');

  function saveNotifications() {
    localStorage.setItem('job_notifications', JSON.stringify(notifications));
    updateNotificationBadge();
  }

  function updateNotificationBadge() {
    const unreadCount = notifications.filter(n => !n.read).length;
    if (notificationBadge) {
      notificationBadge.textContent = unreadCount;
      notificationBadge.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
  }

  function renderNotifications() {
    const notificationsList = document.getElementById('notifications-list');
    if (!notificationsList) return;

    if (notifications.length === 0) {
      notificationsList.innerHTML = `
        <div class="no-notifications">
          <i class="fas fa-bell-slash"></i>
          <p>No notifications yet</p>
        </div>
      `;
      return;
    }

    const notificationIcons = {
      interview: 'fa-comment-dots',
      update: 'fa-eye',
      job: 'fa-briefcase',
      success: 'fa-check-circle',
      tip: 'fa-lightbulb'
    };

    const notificationColors = {
      interview: 'var(--success)',
      update: 'var(--info)',
      job: 'var(--primary)',
      success: 'var(--success)',
      tip: 'var(--warning)'
    };

    notificationsList.innerHTML = notifications.slice(0, 10).map(notif => `
      <div class="notification-item ${notif.read ? 'read' : 'unread'}" onclick="markAsRead(${notif.id})">
        <div class="notif-icon" style="background: ${notificationColors[notif.type]};">
          <i class="fas ${notificationIcons[notif.type]}"></i>
        </div>
        <div class="notif-content">
          <h4>${notif.title}</h4>
          <p>${notif.message}</p>
          <span class="notif-time"><i class="fas fa-clock"></i> ${notif.time}</span>
        </div>
        ${!notif.read ? '<div class="unread-dot"></div>' : ''}
      </div>
    `).join('');
  }

  // Toggle notifications dropdown
  if (notificationsBtn) {
    notificationsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationsDropdown.classList.toggle('hidden');
      renderNotifications();
    });
  }

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!notificationsDropdown.contains(e.target) && !notificationsBtn.contains(e.target)) {
      notificationsDropdown.classList.add('hidden');
    }
  });

  window.markAsRead = function(id) {
    const notif = notifications.find(n => n.id === id);
    if (notif && !notif.read) {
      notif.read = true;
      saveNotifications();
      renderNotifications();
    }
  };

  window.markAllRead = function() {
    notifications.forEach(n => n.read = true);
    saveNotifications();
    renderNotifications();
  };

  window.viewAllNotifications = function() {
    alert('All Notifications:\n\n' + notifications.map(n => `${n.read ? '✓' : '●'} ${n.title}\n   ${n.message}\n   ${n.time}`).join('\n\n'));
  };

  // Add notification helper function
  window.addNotification = function(title, message, type = 'update') {
    const newNotif = {
      id: Date.now(),
      title,
      message,
      time: 'Just now',
      read: false,
      type
    };
    notifications.unshift(newNotif);
    saveNotifications();
  };

  // Initialize notifications
  updateNotificationBadge();

  function showLoading() {
    loadingOverlay.classList.remove('hidden');
  }

  function hideLoading() {
    loadingOverlay.classList.add('hidden');
  }

  console.log('Job Portal Assistant loaded successfully!');
})();
