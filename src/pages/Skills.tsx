import { Code2, Database, Wrench, Sparkles, CheckCircle2, Server, Layout, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/PageTransition';
import PageMeta from '../components/PageMeta';
import { primaryTechnologies, skillCategories, additionalTechnologies } from '../data/skills';

const Skills = () => {
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Server':
        return <Server className="text-primary" size={28} />;
      case 'Database':
        return <Database className="text-primary" size={28} />;
      case 'Layout':
        return <Layout className="text-primary" size={28} />;
      case 'Wrench':
      default:
        return <Wrench className="text-primary" size={28} />;
    }
  };

  return (
    <PageTransition>
      <PageMeta
        title="Skills & Technologies | Munawar Abdullahi Hussein"
        description="Comprehensive technical inventory of Munawar Abdullahi Hussein, Full-Stack Developer specializing in Laravel, PHP, React, TypeScript, and MySQL."
        pageType="WebPage"
        breadcrumbName="Skills"
      />
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-xs font-semibold uppercase tracking-wider text-primary-soft shadow-[0_0_16px_rgba(16,185,129,0.14)] mb-4">
              <Sparkles size={14} aria-hidden="true" />
              <span>Full-Stack Technical Foundation</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold mb-6">
              <span className="text-primary-bright">
                Skills &amp; Technologies
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A structured breakdown of my core full-stack engineering skills, backend architecture, relational database design, and modern tooling.
            </p>
          </div>

          {/* Primary Tech Stack Icons */}
          <section className="mb-20" aria-labelledby="tech-stack-heading">
            <h2 id="tech-stack-heading" className="text-sm font-mono uppercase tracking-wider text-center text-muted-foreground mb-8">
              Core Technologies in Active Development
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 max-w-5xl mx-auto">
              {primaryTechnologies.map((tech) => {
                const IconComponent = tech.icon;
                return (
                  <div
                    key={tech.name}
                    className="card-surface p-4 rounded-xl text-center flex flex-col items-center justify-center gap-2 border border-border hover:border-primary/50 transition-all duration-300 group"
                  >
                    <div className="group-hover:scale-110 transition-transform duration-300" aria-hidden="true">
                      <IconComponent size={32} style={{ color: tech.color }} />
                    </div>
                    <div className="text-xs font-semibold text-foreground">
                      {tech.name}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {tech.role}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Detailed Skill Categories */}
          <section className="space-y-10 mb-20" aria-labelledby="skill-categories-heading">
            <h2 id="skill-categories-heading" className="text-2xl sm:text-3xl font-bold">
              Engineering Domains &amp; Practical Patterns
            </h2>

            <div className="grid lg:grid-cols-2 gap-8">
              {skillCategories.map((category, categoryIndex) => (
                <div
                  key={category.title}
                  className="card-surface p-6 sm:p-8 rounded-2xl border border-border hover:border-primary/40 transition-all duration-300 animate-slide-up flex flex-col justify-between"
                  style={{ animationDelay: `${categoryIndex * 0.1}s` }}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 rounded-lg bg-primary/10">
                        {getCategoryIcon(category.iconName)}
                      </div>
                      <h3 className="text-xl font-bold text-foreground">{category.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-6">
                      {category.description}
                    </p>

                    <div className="space-y-4">
                      {category.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className="p-4 rounded-xl bg-muted/40 border border-border/70 space-y-2 hover:bg-muted/70 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-semibold text-foreground text-sm flex items-center gap-2">
                              <CheckCircle2 size={16} className="text-primary" aria-hidden="true" />
                              {skill.name}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            <span className="font-medium text-foreground/80">Scope: </span>
                            {skill.scope}
                          </p>
                          <p className="text-xs text-primary-soft font-mono">
                            ↳ {skill.patterns}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Additional Technologies Explored */}
          <section className="mb-20" aria-labelledby="additional-tech-heading">
            <div className="text-center mb-8">
              <h2 id="additional-tech-heading" className="text-xl font-bold text-foreground mb-2">
                Additional Studied Technologies
              </h2>
              <p className="text-xs text-muted-foreground max-w-xl mx-auto">
                Additional languages, runtimes, and frameworks studied and implemented across academic coursework and technical exploration.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 max-w-4xl mx-auto">
              {additionalTechnologies.map((tech) => {
                const IconComponent = tech.icon;
                return (
                  <div
                    key={tech.name}
                    className="card-surface p-4 rounded-xl text-center flex flex-col items-center justify-center gap-2 border border-border hover:border-primary/40 transition-all duration-300 group"
                  >
                    <div className="group-hover:scale-110 transition-transform duration-300" aria-hidden="true">
                      <IconComponent size={28} style={{ color: tech.color }} />
                    </div>
                    <div className="text-xs font-medium text-foreground">
                      {tech.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Engineering Standards */}
          <section className="text-center space-y-8 animate-fade-in card-surface p-8 sm:p-12 rounded-2xl border border-border">
            <h2 className="text-2xl sm:text-3xl font-bold">Engineering Standards</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
              My engineering approach prioritizes maintainable MVC and component architectures, defensive API validation, and deterministic database design.
            </p>

            <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto pt-4">
              <div className="p-4 rounded-xl bg-background border border-border/80 hover:border-primary/40 transition-colors text-left space-y-2">
                <div className="text-2xl font-bold text-primary-bright">Full-Stack</div>
                <div className="text-sm font-semibold text-foreground">End-to-End Capabilities</div>
                <p className="text-xs text-muted-foreground">Integrating responsive React frontends with structured Laravel &amp; MySQL backends.</p>
              </div>

              <div className="p-4 rounded-xl bg-background border border-border/80 hover:border-primary/40 transition-colors text-left space-y-2">
                <div className="text-2xl font-bold text-primary-bright">100%</div>
                <div className="text-sm font-semibold text-foreground">Type Safety &amp; Clean Code</div>
                <p className="text-xs text-muted-foreground">Strict TypeScript compilation, structured Form Requests, and defensive validations.</p>
              </div>

              <div className="p-4 rounded-xl bg-background border border-border/80 hover:border-primary/40 transition-colors text-left space-y-2">
                <div className="text-2xl font-bold text-primary-bright">&lt;1s</div>
                <div className="text-sm font-semibold text-foreground">Performance &amp; Efficiency</div>
                <p className="text-xs text-muted-foreground">Optimized database joins, eager loading to prevent N+1 queries, and lightweight client bundling.</p>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact" className="btn-hero inline-flex items-center justify-center gap-2">
                Let's Build Together
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border rounded-xl text-foreground hover:bg-card hover:border-primary/50 hover:text-primary-soft transition-all font-medium"
              >
                View Applied Projects
              </Link>
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
};

export default Skills;
