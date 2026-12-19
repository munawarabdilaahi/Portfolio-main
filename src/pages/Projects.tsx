import { ExternalLink, Github, Eye, Sparkles, Layers, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import PageMeta from '../components/PageMeta';
import { featuredProjects, otherProjects } from '../data/projects';

const Projects = () => {
  return (
    <PageTransition>
      <PageMeta
        title="Projects | Munawar Abdullahi Hussein — Full-Stack Developer"
        description="Showcase of web applications, integrations, and ongoing full-stack software development by Munawar Abdullahi Hussein."
        pageType="CollectionPage"
        breadcrumbName="Projects"
      />
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs font-semibold uppercase tracking-wider text-primary-soft shadow-[0_0_16px_rgba(16,185,129,0.14)] mb-4">
              <Sparkles size={14} aria-hidden="true" />
              <span>Selected Work &amp; Case Studies</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="text-primary-bright">
                Featured Projects
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Real-world web applications built with a focus on clean architecture, accessible interfaces, and measurable outcomes.
            </p>
          </div>

          {/* Backend In-Progress Notice */}
          <div className="mb-12 p-6 rounded-2xl bg-card border border-primary/35 shadow-[0_0_24px_rgba(16,185,129,0.10)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-slide-up">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10 text-primary border border-primary/20">
                <Server size={24} />
              </div>
              <div>
                <div className="inline-flex flex-wrap items-center gap-2">
                  <h2 className="font-bold text-foreground text-base">Backend Architecture in Progress</h2>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-primary/10 text-primary-soft border border-primary/25">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                    Approaching Production
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Currently engineering a substantial Laravel &amp; MySQL backend application featuring clean MVC architecture, RESTful API resources, and secure authentication.
                </p>
              </div>
            </div>
          </div>

          {/* Featured Projects */}
          <section className="mb-20" aria-labelledby="featured-heading">
            <div className="flex items-center justify-between mb-8">
              <h2 id="featured-heading" className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                <Layers className="text-primary" size={26} aria-hidden="true" />
                Case Studies
              </h2>
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-mono">
                {featuredProjects.length} Shipped Systems
              </span>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {featuredProjects.map((project, index) => (
                <article
                  key={project.id}
                  className="card-surface rounded-2xl overflow-hidden group flex flex-col border border-border hover:border-primary/50 transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="relative overflow-hidden bg-muted/40 aspect-[16/10]">
                    <img
                      src={project.image}
                      alt={`${project.title} screenshot`}
                      width={1600}
                      height={730}
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-background/90 backdrop-blur-sm text-foreground border border-border">
                        {project.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="text-xs font-mono uppercase tracking-wider text-primary-soft font-semibold">
                        {project.role}
                      </div>
                      <h3 className="text-2xl font-bold group-hover:text-primary-soft transition-colors duration-300">
                        {project.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {project.description}
                      </p>
                      {project.outcome && (
                        <div className="p-3 rounded-lg bg-primary/5 border border-primary/15 text-xs text-foreground/90">
                          <span className="font-semibold text-primary-soft">Outcome: </span>
                          {project.outcome}
                        </div>
                      )}
                    </div>

                    <div className="space-y-4 pt-2">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 text-xs bg-muted text-muted-foreground font-medium rounded-md border border-border/60"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3 pt-2 border-t border-border/60">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.title} live demo`}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-primary-bright text-primary-foreground font-semibold text-sm rounded-lg transition-all duration-200 shadow-emerald"
                        >
                          <ExternalLink size={16} aria-hidden="true" />
                          <span>Live Demo</span>
                        </a>
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-border hover:border-primary/50 text-foreground hover:text-primary-soft bg-card text-sm font-medium rounded-lg transition-all duration-200"
                          aria-label={`View ${project.title} source code on GitHub`}
                        >
                          <Github size={16} aria-hidden="true" />
                          <span>Code</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Other Projects */}
          <section aria-labelledby="other-heading">
            <h2 id="other-heading" className="text-2xl font-bold mb-6">Additional Implementations</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {otherProjects.map((project, index) => (
                <article
                  key={project.id}
                  className="card-surface rounded-xl overflow-hidden group flex flex-col sm:flex-row border border-border hover:border-primary/50 transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="sm:w-48 h-40 sm:h-auto relative overflow-hidden bg-muted/40 flex-shrink-0">
                    <img
                      src={project.image}
                      alt={`${project.title} screenshot`}
                      width={1600}
                      height={730}
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-mono uppercase tracking-wider text-primary-soft">
                          {project.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold group-hover:text-primary-soft transition-colors duration-300">
                        {project.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {project.description}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-2 py-0.5 text-xs bg-muted text-muted-foreground rounded border border-border/60"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex gap-3 pt-1">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${project.title} live demo`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-soft hover:text-primary-bright hover:underline"
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>View Demo</span>
                        </a>
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
                        >
                          <Github size={14} aria-hidden="true" />
                          <span>Source</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center mt-20 space-y-6 animate-fade-in">
            <h2 className="text-3xl font-bold">Have a project in mind?</h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Whether you need a dedicated full-stack developer or an end-to-end web application built with modern architecture, let's talk.
            </p>
            <Link to="/contact" className="btn-hero inline-flex items-center gap-2">
              Start a Conversation
            </Link>
          </section>
        </div>
      </div>
    </PageTransition>
  );
};

export default Projects;
