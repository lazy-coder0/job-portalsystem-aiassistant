# 💼 Job Portal Assistant AI

An intelligent, AI-powered job search and career management platform that helps job seekers find opportunities, build resumes, prepare for interviews, and track applications.

## ✨ Features

### 🤖 AI Career Assistant
- Powered by Google Gemini AI
- Personalized career guidance
- Resume optimization tips
- Interview preparation strategies
- Salary negotiation advice
- Career path recommendations

### 📄 AI Resume Builder
- Professional ATS-friendly resume generation
- Customizable sections and templates
- AI-powered content suggestions
- One-click resume creation

### 🔍 Smart Job Search
- AI-generated job recommendations
- Advanced filtering options (location, experience, salary, company size)
- Real-time job matching
- Save and track favorite positions

### 🎯 Interview Preparation
- Technical interview questions
- Behavioral interview practice (STAR method)
- HR round preparation
- Leadership and management questions
- Pro tips for interview success

### 📊 Application Tracking
- Track all job applications in one place
- Status management (Pending, Interview, Rejected)
- Application statistics dashboard
- Timeline view of application history

### 🎓 Skill Development
- Trending tech skills 2025
- Learning path recommendations
- AI-powered skill gap analysis
- Industry insights

### 💰 Salary Insights
- Market rate comparisons
- Negotiation strategies
- Total compensation analysis
- Industry salary trends

### 🔔 Smart Notifications
- Interview reminders
- Application status updates
- New job matches
- Career tips and advice

### 🌓 Dark Mode
- Eye-friendly dark theme
- Persistent theme preference
- Smooth theme transitions

## 🚀 Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **AI**: Google Gemini API (gemini-2.5-flash)
- **Icons**: Font Awesome 6.4.0
- **Storage**: localStorage for data persistence
- **Design**: Modern gradient UI with glassmorphism effects

## 📦 Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/job-portal-ai.git
cd job-portal-ai
```

2. Add your Gemini API key in `JS/config.js`:
```javascript
AI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE'
```

3. Open `index.html` in your browser or use a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js (http-server)
npx http-server

# Using VS Code Live Server
# Right-click on index.html and select "Open with Live Server"
```

## 🎨 UI Highlights

- **Animated Background**: Floating gradient shapes with smooth animations
- **Side Navigation Drawer**: Professional slide-in menu with profile and stats
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Modern Gradients**: Purple-blue color scheme with depth effects
- **Smooth Animations**: Hover effects, transitions, and micro-interactions
- **Accessibility**: High contrast, readable fonts, and intuitive navigation

## 📱 Sections

1. **AI Assistant** - Chat with AI for career guidance
2. **Resume Builder** - Create professional resumes
3. **Job Search** - Find and apply to jobs
4. **Interview Prep** - Practice interview questions
5. **Skills Development** - Learn trending skills
6. **Salary Insights** - Salary data and negotiation tips
7. **My Applications** - Track all applications

## 🔐 API Configuration

Get your free Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

Update `JS/config.js`:
```javascript
window.JOB_PORTAL_CONFIG = {
  AI_API_KEY: 'YOUR_API_KEY',
  AI_PROVIDER: 'gemini',
  GEMINI_API_URL: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
};
```

## 📊 Data Persistence

All user data is stored locally using `localStorage`:
- Job applications
- Notifications
- Theme preference
- Chat history (optional)

## 🌐 Deployment

### Deploy to Netlify:
1. Push code to GitHub
2. Go to [Netlify](https://netlify.com)
3. Click "New site from Git"
4. Select your repository
5. Deploy!

### Deploy to Vercel:
1. Push code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import your repository
4. Deploy!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Author

Built with ❤️ by [Your Name]

## 🙏 Acknowledgments

- Google Gemini AI for powering the intelligent features
- Font Awesome for beautiful icons
- The open-source community

## 📞 Support

For support, email your-email@example.com or open an issue on GitHub.

---

⭐ Star this repo if you find it helpful!
