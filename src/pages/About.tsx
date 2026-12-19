import { GraduationCap, Target, Heart, Code2, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import PageMeta from '../components/PageMeta';

const About = () => {
  return (
    <PageTransition>
      <PageMeta
        title="About Me | Munawar Abdullahi Hussein — Full-Stack Developer"
        description="Full-Stack Developer with Computer Science background, specializing in modern web applications with React, TypeScript, PHP, Laravel, and MySQL."
        pageType="AboutPage"
        breadcrumbName="About"
      />
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="text-primary-bright">
                About Me
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Full-Stack Developer dedicated to building scalable, accessible, and user-centered web applications
            </p>
          </div>

          {/* Main Content */}
          <div className="space-y-16">
            {/* Background */}
            <section className="card-surface p-8 rounded-2xl animate-slide-up">
              <div className="flex items-center gap-3 mb-6">
                <Code2 className="text-primary" size={32} />
                <h2 className="text-2xl font-bold">My Background</h2>
              </div>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Hello! I'm Munawar Abdullahi Hussein, a Full-Stack Developer with a passion for building
                  modern, scalable, and accessible web applications across both frontend and backend architectures.
                  My journey in technology started with curiosity about how web software operates under the hood,
                  which evolved into deep engineering across React, TypeScript, PHP, Laravel, and relational databases like MySQL.
                </p>
                <p>
                  With over a year of hands-on software development experience, I work across the full development
                  lifecycle — from responsive UI architecture and accessible user flows to RESTful API endpoints,
                  server-side business logic, and relational data modeling. I am currently engineering a substantial
                  Laravel application approaching production readiness, focusing on clean MVC design, robust authentication,
                  and optimized database queries.
                </p>
                <p>
                  When I'm not coding, you'll find me exploring new development tooling, studying software design patterns,
                  or collaborating with fellow developers on practical technical solutions.
                </p>
              </div>
            </section>

            {/* Education */}
            <section className="card-surface p-8 rounded-2xl animate-slide-up">
              <div className="flex items-center gap-3 mb-6">
                <GraduationCap className="text-primary" size={32} />
                <h2 className="text-2xl font-bold">Education</h2>
              </div>
              <div className="space-y-6">
                <div className="border-l-2 border-primary pl-6">
                  <h3 className="text-xl font-semibold mb-2">Bachelor of Science in Computer Science</h3>
                  <p className="text-primary-soft font-medium mb-2">University of Somalia — 2024–Present</p>
                  <p className="text-muted-foreground">
                    Currently pursuing a degree in Computer Science with a focus on software engineering
                    and web development. Building a strong foundation in algorithms, data structures,
                    and modern development practices.
                  </p>
                </div>
                <div className="border-l-2 border-primary pl-6">
                  <h3 className="text-xl font-semibold mb-2">Frontend Development Certification</h3>
                  <p className="text-primary-soft font-medium mb-2">Rise Academy — September 2025</p>
                  <p className="text-muted-foreground">
                    Comprehensive program covering React, JavaScript ES6+, responsive design, and modern frontend practices.
                    Built multiple interactive web applications and mastered component-based architecture.
                  </p>
                </div>
                <div className="border-l-2 border-primary pl-6">
                  <h3 className="text-xl font-semibold mb-2">UI/UX Design Fundamentals</h3>
                  <p className="text-primary-soft font-medium mb-2">Google UX Design Certificate • 2025</p>
                  <p className="text-muted-foreground">
                    Learned user-centered design principles, prototyping, and accessibility standards.
                    Completed hands-on projects focusing on creating intuitive user experiences.
                  </p>
                </div>
              </div>
            </section>

            {/* Goals & Values */}
            <div className="grid md:grid-cols-2 gap-8">
              <section className="card-surface p-8 rounded-2xl animate-slide-up">
                <div className="flex items-center gap-3 mb-6">
                  <Target className="text-primary" size={32} />
                  <h2 className="text-2xl font-bold">Goals</h2>
                </div>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Deepen mastery of Laravel ecosystem, architecture patterns, and ORM optimizations
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Master advanced React patterns, TypeScript generics, and state machines
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Engineer scalable, secure RESTful APIs with strict authorization and testing
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Build accessible, WCAG-compliant web applications with optimal Core Web Vitals
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Grow into a senior full-stack engineer and technical architect
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Contribute meaningfully to open-source software and developer documentation
                  </li>
                </ul>
              </section>

              <section className="card-surface p-8 rounded-2xl animate-slide-up">
                <div className="flex items-center gap-3 mb-6">
                  <Heart className="text-primary" size={32} />
                  <h2 className="text-2xl font-bold">What I Love</h2>
                </div>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Building end-to-end features connecting clean UIs to reliable backends
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Designing normalized database schemas and efficient SQL queries
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Crafting intuitive, accessible user interfaces with smooth interactions
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Writing clean, maintainable, and type-safe codebases
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Solving intricate engineering challenges with pragmatic solutions
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                    Collaborating with creative, mission-driven product teams
                  </li>
                </ul>
              </section>
            </div>

            {/* Languages */}
            <section className="card-surface p-8 rounded-2xl animate-slide-up">
              <div className="flex items-center gap-3 mb-6">
                <Globe className="text-primary" size={32} />
                <h2 className="text-2xl font-bold">Languages</h2>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-muted/40 border border-border">
                  <div className="font-semibold text-foreground">English</div>
                  <div className="text-xs text-muted-foreground mt-1">Professional Working Proficiency (Technical &amp; Written)</div>
                </div>
                <div className="p-4 rounded-xl bg-muted/40 border border-border">
                  <div className="font-semibold text-foreground">Somali</div>
                  <div className="text-xs text-muted-foreground mt-1">Native Proficiency</div>
                </div>
              </div>
            </section>

            {/* Call to Action */}
            <section className="text-center space-y-6 animate-fade-in">
              <h2 className="text-3xl font-bold">Let's Work Together</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                I'm always excited to take on new challenges and collaborate on innovative projects.
                Let's create something amazing together!
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/contact" className="btn-hero inline-flex items-center gap-2">
                  Get In Touch
                </Link>
                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border rounded-xl text-foreground hover:bg-card hover:border-primary/50 hover:text-primary-soft transition-all duration-300 font-medium"
                >
                  View My Work
                </Link>
                <Link
                  to="/skills"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border rounded-xl text-foreground hover:bg-card hover:border-primary/50 hover:text-primary-soft transition-all duration-300 font-medium"
                >
                  Explore Tech Stack
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default About;