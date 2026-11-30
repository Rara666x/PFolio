<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Name | Developer Portfolio</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="navbar">
    <a href="#home" class="logo">YourName<span>.</span></a>
    <button class="menu-toggle" aria-label="Toggle navigation">☰</button>
    <nav class="nav-links">
      <a href="#projects">Projects</a>
      <a href="#skills">Skills</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>

  <main>
    <section id="home" class="hero">
      <p class="eyebrow">Full-Stack Developer &amp; UI Designer</p>
      <h1>Building clean, fast web applications.</h1>
      <p class="subtitle">
        I design and engineer responsive interfaces, scalable backends, and practical digital tools.
      </p>
      <div class="cta-group">
        <a href="#projects" class="btn primary">View Projects</a>
        <a href="#contact" class="btn secondary">Get in Touch</a>
      </div>
    </section>

    <section id="projects" class="section">
      <h2>Featured Projects</h2>
      <div class="grid">
        <article class="card">
          <h3>E-Commerce Storefront</h3>
          <p>Responsive storefront with role-based admin dashboard, product management, and modal authentication.</p>
          <div class="tags">
            <span>React</span><span>PHP</span><span>Tailwind</span>
          </div>
          <div class="card-links">
            <a href="https://github.com/yourusername/project-one" target="_blank" rel="noopener">GitHub</a>
            <a href="https://your-demo-link.com" target="_blank" rel="noopener">Live Demo</a>
          </div>
        </article>

        <article class="card">
          <h3>Inventory &amp; POS System</h3>
          <p>Point-of-sale and stock tracking application built to automate daily sales reporting and alerts.</p>
          <div class="tags">
            <span>JavaScript</span><span>MySQL</span><span>CSS</span>
          </div>
          <div class="card-links">
            <a href="https://github.com/yourusername/project-two" target="_blank" rel="noopener">GitHub</a>
            <a href="https://your-demo-link.com" target="_blank" rel="noopener">Live Demo</a>
          </div>
        </article>

        <article class="card">
          <h3>Document Archive System</h3>
          <p>QR-indexed web portal with fast search filtering, analytics widgets, and user access control.</p>
          <div class="tags">
            <span>PHP</span><span>SQL</span><span>UI/UX</span>
          </div>
          <div class="card-links">
            <a href="https://github.com/yourusername/project-three" target="_blank" rel="noopener">GitHub</a>
            <a href="https://your-demo-link.com" target="_blank" rel="noopener">Live Demo</a>
          </div>
        </article>
      </div>
    </section>

    <section id="skills" class="section">
      <h2>Tech Stack</h2>
      <ul class="skills-list">
        <li>HTML5 &amp; CSS3</li>
        <li>JavaScript / TypeScript</li>
        <li>React &amp; Tailwind CSS</li>
        <li>Node.js &amp; PHP</li>
        <li>MySQL &amp; SQL</li>
        <li>Git &amp; GitHub</li>
        <li>Figma &amp; UI Design</li>
      </ul>
    </section>

    <section id="contact" class="section contact">
      <h2>Let's Work Together</h2>
      <p>Open for freelance projects, remote roles, and technical collaborations.</p>
      <div class="cta-group">
        <a href="mailto:your.email@example.com" class="btn primary">Email Me</a>
        <a href="https://github.com/yourusername" target="_blank" rel="noopener" class="btn secondary">GitHub</a>
        <a href="https://linkedin.com/in/yourusername" target="_blank" rel="noopener" class="btn secondary">LinkedIn</a>
      </div>
    </section>
  </main>

  <footer>
    <p>&copy; <span id="year"></span> Your Name. All rights reserved.</p>
  </footer>

  <script src="script.js"></script>
</body>
</html>