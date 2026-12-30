import { connectDB, disconnectDB } from "../config/db.js";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { Project } from "../models/Project.js";
import { Skill } from "../models/Skill.js";
import { Experience } from "../models/Experience.js";
import { Education } from "../models/Education.js";
import { Service } from "../models/Service.js";
import { Blog } from "../models/Blog.js";
import { SiteSettings } from "../models/SiteSettings.js";

const skillsData = [
  { name: "HTML", category: "Frontend", proficiency: 90, icon: "Code2", description: "Semantic markup, accessibility, and modern web structure.", order: 1 },
  { name: "CSS", category: "Frontend", proficiency: 85, icon: "Palette", description: "Responsive layouts, Flexbox, Grid, animations, and Tailwind CSS.", order: 2 },
  { name: "JavaScript", category: "Languages", proficiency: 88, icon: "Braces", description: "ES6+, asynchronous programming, DOM, and modern JS patterns.", order: 3 },
  { name: "React.js", category: "Frontend", proficiency: 88, icon: "Atom", description: "Component architecture, hooks, state management, and routing.", order: 4 },
  { name: "Node.js", category: "Backend", proficiency: 84, icon: "Server", description: "Server-side JavaScript runtime for scalable REST backends.", order: 5 },
  { name: "Express.js", category: "Backend", proficiency: 84, icon: "Route", description: "REST API architecture, middleware pipelines, and authentication.", order: 6 },
  { name: "MongoDB", category: "Database", proficiency: 82, icon: "Database", description: "NoSQL schema modeling, Mongoose ODM, and aggregation pipelines.", order: 7 },
  { name: "Java", category: "Languages", proficiency: 82, icon: "Coffee", description: "Object-oriented programming and backend application development.", order: 8 },
  { name: "Spring Boot", category: "Backend", proficiency: 78, icon: "Leaf", description: "Building structured backend services and RESTful APIs in Java.", order: 9 },
  { name: "Hibernate", category: "Database", proficiency: 75, icon: "Layers", description: "ORM mapping and database persistence for Java applications.", order: 10 },
  { name: "SQL", category: "Database", proficiency: 80, icon: "Table2", description: "Relational schema design, joins, queries, and data integrity.", order: 11 },
  { name: "Git and GitHub", category: "Tools & APIs", proficiency: 86, icon: "GitBranch", description: "Version control, branching workflows, and collaborative code review.", order: 12 },
  { name: "REST APIs", category: "Tools & APIs", proficiency: 88, icon: "Webhook", description: "Designing, documenting, validating, and consuming RESTful services.", order: 13 },
];

const projectsData = [
  {
    title: "DukaanOS",
    slug: "dukaanos",
    shortDescription:
      "Full-stack retail and shop management application designed to organize business workflows in a single interface.",
    description:
      "DukaanOS is a full-stack web application built to streamline day-to-day shop operations and records management. It focuses on clean REST API integration, structured data handling, and a responsive interface usable across desktop and mobile devices. Update screenshots, GitHub repository URL, and live demo URL anytime from the Admin Dashboard.",
    category: "Full-Stack",
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "REST APIs"],
    features: [
      "Structured backend API architecture",
      "Responsive dashboard-style interface",
      "MongoDB data persistence",
    ],
    githubUrl: "",
    liveUrl: "https://www.dukaanos.online/",
    coverImage: { url: "/images/project-dukaanos.jpg", publicId: "" },
    status: "Completed",
    featured: true,
    published: true,
    order: 1,
  },
  {
    title: "ShaadiSaathi",
    slug: "shaadisaathi",
    shortDescription:
      "Full-stack web platform built around organizing wedding planning workflows and essential information cleanly.",
    description:
      "ShaadiSaathi is a full-stack web application focused on bringing wedding planning details into one organized digital experience. Engineered with modern web technologies, modular React components, and RESTful backend endpoints. Manage media, GitHub URL, and live deployment link from the Admin Dashboard.",
    category: "Full-Stack",
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "JavaScript"],
    features: [
      "Modular React frontend architecture",
      "RESTful API integration",
      "Mobile-friendly responsive design",
    ],
    githubUrl: "",
    liveUrl: "https://shaadi-saathi-2.vercel.app/",
    coverImage: { url: "/images/project-shaadisaathi.jpg", publicId: "" },
    status: "Completed",
    featured: true,
    published: true,
    order: 2,
  },
  {
    title: "TeacherOS",
    slug: "teacheros",
    shortDescription:
      "Full-stack academic management application aimed at helping educators manage their workflows efficiently.",
    description:
      "TeacherOS is a web-based management platform built to simplify day-to-day educator workflows using full-stack JavaScript technologies. Designed with clear separation between frontend presentation and backend data services. Add screenshots, feature details, and repository links through the Admin Dashboard.",
    category: "Full-Stack",
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "REST APIs"],
    features: [
      "Clean, organized workflow interface",
      "Full-stack CRUD architecture",
      "Responsive across devices",
    ],
    githubUrl: "",
    liveUrl: "",
    coverImage: { url: "/images/project-teacheros.jpg", publicId: "" },
    status: "Completed",
    featured: true,
    published: true,
    order: 4,
  },
  {
    title: "LUMÉRA",
    slug: "lumera",
    shortDescription:
      "Modern interior design showcase web application featuring curated spaces, refined aesthetics, and responsive browsing.",
    description:
      "LUMÉRA is a modern interior design web application showcasing residential and commercial design concepts with a clean visual hierarchy and smooth responsive layout across desktop and mobile devices. Update screenshots and repository links anytime from the Admin Dashboard.",
    category: "Frontend",
    technologies: ["React.js", "JavaScript", "HTML", "CSS", "REST APIs"],
    features: [
      "Modern editorial interior design layout",
      "Responsive gallery across mobile and desktop",
      "Clean, high-contrast visual presentation",
    ],
    githubUrl: "",
    liveUrl: "https://lumera-interiors.vercel.app/",
    status: "Completed",
    featured: true,
    published: true,
    order: 3,
  },
  {
    title: "Developer Portfolio",
    slug: "developer-portfolio",
    shortDescription:
      "This production-ready full-stack MERN developer portfolio with JWT auth, admin CMS, Cloudinary uploads, and animations.",
    description:
      "A dynamic full-stack portfolio built with React.js, Vite, Tailwind CSS, Framer Motion, GSAP, Node.js, Express.js, and MongoDB. Features a protected admin dashboard to manage projects, skills, experience, education, services, blog posts, contact messages, SEO settings, and real visitor analytics.",
    category: "Full-Stack",
    technologies: [
      "React.js",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Tailwind CSS",
      "Framer Motion",
      "GSAP",
    ],
    features: [
      "JWT access & refresh cookie authentication",
      "Full Admin CMS dashboard with real MongoDB CRUD",
      "Cloudinary media & resume upload integration",
      "Contact form with validation, rate limiting & Nodemailer",
      "Real-time analytics tracking and charts",
    ],
    githubUrl: "",
    liveUrl: "https://nagendra-portfolio-nu.vercel.app/",
    coverImage: { url: "/images/project-portfolio.jpg", publicId: "" },
    status: "Completed",
    featured: true,
    published: true,
    order: 5,
  },
];

const experienceData = [
  {
    role: "Software Trainee Intern",
    company: "Bharti Airtel Ltd.",
    employmentType: "Internship",
    location: "India",
    startDate: "",
    endDate: "",
    current: false,
    description:
      "Completed a Software Trainee Internship at Bharti Airtel Ltd., gaining hands-on exposure to software engineering workflows, application development practices, and collaborative team environments.",
    highlights: [
      "Worked within structured software development workflows",
      "Applied full-stack and backend programming fundamentals",
      "Collaborated using version control and REST API concepts",
    ],
    technologies: ["Java", "JavaScript", "SQL", "REST APIs", "Git and GitHub"],
    order: 1,
    published: true,
  },
];

const educationData = [
  {
    degree: "B.Tech in Computer Science",
    institution: "",
    fieldOfStudy: "Computer Science",
    location: "India",
    startYear: "",
    endYear: "2024",
    grade: "",
    description:
      "Completed Bachelor of Technology in Computer Science in 2024 with focus on software development, data structures, databases, and full-stack web technologies.",
    coursework: [
      "Data Structures & Algorithms",
      "Database Management Systems (SQL)",
      "Object-Oriented Programming (Java)",
      "Web Technologies",
      "Computer Networks",
      "Software Engineering",
    ],
    order: 1,
    published: true,
  },
];

const servicesData = [
  {
    title: "Full Stack Web Development",
    shortDescription:
      "End-to-end web application development from database architecture to responsive user interfaces.",
    description:
      "Designing and building complete full-stack web solutions with clean architecture, maintainable codebases, and smooth user experiences across devices.",
    icon: "Layers",
    features: [
      "End-to-end architecture & integration",
      "Responsive cross-device UI",
      "Authentication & protected routes",
    ],
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "Java"],
    order: 1,
    published: true,
  },
  {
    title: "MERN Stack Development",
    shortDescription:
      "Modern full-stack applications powered by MongoDB, Express.js, React.js, and Node.js.",
    description:
      "Building dynamic single-page applications backed by MVC Express APIs, Mongoose ODM schemas, and secure JWT cookie authentication.",
    icon: "Code2",
    features: [
      "MVC backend architecture",
      "JWT access & refresh authentication",
      "Dynamic admin dashboards & CRUD",
    ],
    technologies: ["MongoDB", "Express.js", "React.js", "Node.js"],
    order: 2,
    published: true,
  },
  {
    title: "Frontend Development",
    shortDescription:
      "Modern, responsive, and accessible user interfaces with smooth animations.",
    description:
      "Crafting clean component-driven interfaces using React.js, HTML, CSS, JavaScript, Tailwind CSS, and modern animation libraries.",
    icon: "MonitorSmartphone",
    features: [
      "Mobile-first responsive layouts",
      "Interactive micro-animations",
      "API integration & form validation",
    ],
    technologies: ["HTML", "CSS", "JavaScript", "React.js"],
    order: 3,
    published: true,
  },
  {
    title: "Backend API Development",
    shortDescription:
      "Secure, structured RESTful APIs built with Node.js/Express or Java/Spring Boot.",
    description:
      "Designing validated API endpoints with proper authentication, centralized error handling, pagination, filtering, and database persistence.",
    icon: "Server",
    features: [
      "RESTful API design & validation",
      "Security middleware & rate limiting",
      "Node.js/Express & Spring Boot support",
    ],
    technologies: ["Node.js", "Express.js", "Java", "Spring Boot", "REST APIs"],
    order: 4,
    published: true,
  },
  {
    title: "Database Integration",
    shortDescription:
      "Clean relational and NoSQL data modeling with MongoDB, SQL, and Hibernate.",
    description:
      "Structuring reliable data schemas, relationships, indexing, and queries for both MongoDB (Mongoose) and SQL (Hibernate) applications.",
    icon: "Database",
    features: [
      "MongoDB schema & index design",
      "Relational SQL modeling",
      "ORM integration with Mongoose & Hibernate",
    ],
    technologies: ["MongoDB", "SQL", "Hibernate"],
    order: 5,
    published: true,
  },
  {
    title: "Website Optimization",
    shortDescription:
      "Improving performance, responsiveness, SEO readiness, and accessibility.",
    description:
      "Applying code splitting, lazy loading, responsive asset handling, semantic HTML, meta tags, and reduced-motion accessibility best practices.",
    icon: "Wrench",
    features: [
      "Code splitting & lazy loading",
      "SEO meta tags & sitemap setup",
      "Mobile responsiveness & accessibility",
    ],
    technologies: ["React.js", "Vite", "Tailwind CSS", "REST APIs"],
    order: 6,
    published: true,
  },
];

const blogsData = [
  {
    title: "Structuring a Production-Ready MERN Stack Backend",
    slug: "structuring-production-ready-mern-backend",
    excerpt:
      "An overview of organizing Express.js APIs using MVC architecture, Zod validation, JWT HTTP-only cookies, and centralized error handling.",
    content: `## Why Structure Matters in Express.js

When moving from a small prototype to a maintainable full-stack application, keeping routes, validation, business logic, and database models neatly separated pays off immediately.

### Recommended Folder Layout

- **config/** — Environment parsing, database connection, Cloudinary, and mailer setup.
- **models/** — Mongoose schemas, indexes, and helper methods.
- **validators/** — Zod schemas for validating request bodies before they hit controllers.
- **middlewares/** — Authentication, authorization, rate limiting, file uploads, and error handling.
- **services/** — Reusable logic such as JWT signing, Cloudinary upload/deletion, and email dispatch.
- **controllers/** — Request/response orchestration without bloated route files.
- **routes/** — Clean Express routers mounted under \`/api/v1\`.

### Security Fundamentals

1. Hash passwords using \`bcrypt\`.
2. Store JWT access and refresh tokens in HTTP-only cookies instead of \`localStorage\`.
3. Add Helmet security headers, strict CORS origins, and rate limiting.
4. Keep all secrets in environment variables on the server.

This is the exact architecture powering this portfolio's backend.`,
    category: "Backend",
    tags: ["MERN", "Node.js", "Express.js", "Architecture"],
    author: "Nagendra Kumar Sharma",
    readingTime: 3,
    published: true,
    publishedAt: new Date(),
  },
];

const seed = async () => {
  try {
    await connectDB();

    // Seed Admin Account
    if (!env.adminSeed.password) {
      console.warn("[Seed] ADMIN_PASSWORD is empty; skipping admin creation.");
    } else {
      const existingAdmin = await Admin.findOne({ email: env.adminSeed.email.toLowerCase() });
      if (!existingAdmin) {
        await Admin.create({
          name: env.adminSeed.name,
          email: env.adminSeed.email.toLowerCase(),
          password: env.adminSeed.password,
          role: "superadmin",
        });
        console.log(`[Seed] Created admin account: ${env.adminSeed.email}`);
      } else {
        console.log(`[Seed] Admin account already exists: ${env.adminSeed.email}`);
      }
    }

    // Seed Site Settings
    const existingSettings = await SiteSettings.findOne({ key: "global" });
    if (!existingSettings) {
      await SiteSettings.create({
        key: "global",
        profile: {
          name: "Nagendra Kumar Sharma",
          role: "Full-Stack Developer",
          headline: "Building full-stack web applications with MERN Stack & Java.",
          bio: "B.Tech Computer Science graduate (2024) and former Software Trainee Intern at Bharti Airtel Ltd. Experienced with HTML, CSS, JavaScript, React.js, Node.js, Express.js, MongoDB, Java, Spring Boot, Hibernate, SQL, Git/GitHub, and REST APIs.",
          aboutDetails:
            "I am Nagendra Kumar Sharma, a Computer Science graduate (B.Tech, 2024) focused on full-stack web development. During my Software Trainee Internship at Bharti Airtel Ltd., I strengthened my understanding of real-world software workflows and backend engineering. I enjoy building end-to-end applications—from designing REST APIs and databases to creating responsive, animated user interfaces.",
          location: "India",
          availability: "Open to full-time roles & collaborations",
          email: "n4narendrakr@gmail.com",
          phone: "+91 7903075243",
          whatsapp: "+91 7903075243",
        },
        hero: {
          badge: "Full-Stack MERN & Java Developer",
          greeting: "Hi, I'm",
          title: "Nagendra Kumar Sharma",
          subtitle:
            "B.Tech Computer Science graduate (2024) building responsive, scalable full-stack web applications with React.js, Node.js, Express.js, MongoDB, and Spring Boot.",
          primaryCtaLabel: "Explore Projects",
          primaryCtaLink: "/projects",
          secondaryCtaLabel: "Contact Me",
          secondaryCtaLink: "/contact",
        },
        socials: {
          github: "https://github.com/Developernagendra",
          linkedin: "https://www.linkedin.com/in/nagendra-sharma-072201208/",
          twitter: "",
          portfolio: "https://nagendra-portfolio-nu.vercel.app/",
          email: "n4narendrakr@gmail.com",
        },
      });
      console.log("[Seed] Created default SiteSettings");
    }

    // Seed Skills (idempotent by name)
    for (const skill of skillsData) {
      await Skill.updateOne({ name: skill.name }, { $setOnInsert: skill }, { upsert: true });
    }
    console.log(`[Seed] Ensured ${skillsData.length} skills`);

    // Seed Projects (idempotent by slug)
    for (const project of projectsData) {
      await Project.updateOne({ slug: project.slug }, { $setOnInsert: project }, { upsert: true });
    }
    console.log(`[Seed] Ensured ${projectsData.length} projects`);

    // Seed Experience
    if ((await Experience.countDocuments()) === 0) {
      await Experience.insertMany(experienceData);
      console.log(`[Seed] Inserted ${experienceData.length} experience entry`);
    }

    // Seed Education
    if ((await Education.countDocuments()) === 0) {
      await Education.insertMany(educationData);
      console.log(`[Seed] Inserted ${educationData.length} education entry`);
    }

    // Seed Services (idempotent by title)
    for (const service of servicesData) {
      await Service.updateOne({ title: service.title }, { $setOnInsert: service }, { upsert: true });
    }
    console.log(`[Seed] Ensured ${servicesData.length} services`);

    // Seed Blogs
    for (const blog of blogsData) {
      await Blog.updateOne({ slug: blog.slug }, { $setOnInsert: blog }, { upsert: true });
    }
    console.log(`[Seed] Ensured ${blogsData.length} blog post`);

    console.log("[Seed] Completed successfully.");
  } catch (err) {
    console.error("[Seed] Error:", err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

seed();
