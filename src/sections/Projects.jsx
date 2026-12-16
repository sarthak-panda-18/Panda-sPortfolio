import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projects } from '../data/content';
import { TiltCard } from '../components/TiltCard';
import { Github, CheckCircle2, ArrowUpRight, Globe, Plus } from 'lucide-react';

export function Projects() {
  const [expandedId, setExpandedId] = useState(null);
  const featuredProjects = projects.slice(0, 2);
  const otherProjects = projects.slice(2);
  return (
    <section
      id="projects"
      aria-label="Selected Projects"
      className="section border-b border-hairline/40 bg-transparent"
    >
      <div className="max-w-content mx-auto px-6 w-full">
        {/* Section Header */}
        <div className="max-w-xl mb-12">
          <span className="label">Selected Works</span>
          <h2 className="font-serif text-4xl sm:text-5xl text-forest mt-3 tracking-tight">
            Featured Projects & Engineering Work
          </h2>
          <p className="text-forest-muted text-base sm:text-lg mt-4">
            Production full-stack platforms, published Windows desktop apps, cross-platform mobile apps, and geospatial machine learning models with open-source codebases.
          </p>
        </div>

        {/* Featured Project Grid (SkillTrack AI & FocusGuard) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {featuredProjects.map((project) => {
            const hasGithub = Boolean(project.githubUrl && project.githubUrl.trim().length > 0);
            const liveUrl = project.liveUrl;
            const primaryUrl = liveUrl || (hasGithub ? project.githubUrl : '');
            const isLiveDeployment = Boolean(liveUrl && !liveUrl.includes('github.com'));
            const actionText = project.liveActionText || (isLiveDeployment ? 'Visit Live Website' : 'Explore Repository');

            return (
              <TiltCard
                key={project.id}
                className="flex flex-col justify-between h-full hover:border-forest/50 transition-all duration-fast group"
              >
                <div>
                  {/* Project Header */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <span className="label text-clay block mb-1.5">{project.tag}</span>
                      <h3 className="font-serif text-2xl sm:text-3xl text-forest">
                        {primaryUrl ? (
                          <a
                            href={primaryUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-clay transition-colors duration-fast inline-flex items-center gap-2 group-hover:text-clay"
                          >
                            <span>{project.title}</span>
                            <ArrowUpRight size={20} strokeWidth={1.5} className="opacity-0 group-hover:opacity-100 transition-opacity duration-fast shrink-0" />
                          </a>
                        ) : (
                          <span>{project.title}</span>
                        )}
                      </h3>
                    </div>

                    {/* Top-Right Source Code Link */}
                    {hasGithub && (
                      <div className="flex items-center space-x-2 shrink-0">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Source code for ${project.title} on GitHub`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-sand text-forest hover:text-clay hover:border-forest border border-hairline transition-colors duration-fast text-xs font-medium"
                        >
                          <Github size={15} strokeWidth={1.5} />
                          <span>Source Code</span>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Summary */}
                  <p className="text-forest-muted text-sm sm:text-base leading-relaxed mb-6">
                    {project.summary}
                  </p>

                  {/* Key Highlights */}
                  <div className="space-y-2.5 mb-8 border-t border-hairline/60 pt-5">
                    <span className="label text-forest block mb-2">Key Engineering Highlights</span>
                    {project.highlights.map((highlight, hIdx) => (
                      <div key={hIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-forest-muted">
                        <span className="text-clay shrink-0 mt-0.5">
                          <CheckCircle2 size={15} strokeWidth={2} />
                        </span>
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Stack List & Creative Live Website Action */}
                <div className="border-t border-hairline/60 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <p className="text-xs text-forest-muted leading-relaxed">
                    {project.stack.join(' · ')}
                  </p>

                  {/* Deployed Website Action Button */}
                  {liveUrl && (
                    <a
                      href={liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-pill text-xs font-medium shrink-0 transition-all duration-fast ${
                        isLiveDeployment
                          ? 'bg-clay text-clay-contrast hover:bg-forest hover:text-sand border border-clay hover:border-forest'
                          : 'bg-forest text-sand hover:bg-clay hover:text-clay-contrast border border-forest hover:border-clay'
                      }`}
                    >
                      <Globe size={13} strokeWidth={1.5} />
                      <span>{actionText}</span>
                      <ArrowUpRight size={13} strokeWidth={1.5} />
                    </a>
                  )}
                </div>
              </TiltCard>
            );
          })}
        </div>

        {/* Remaining Projects — Vertical Creative Expandable List */}
        {otherProjects.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <span className="label text-forest-muted">More Engineering &amp; Creative Builds</span>
              <span className="text-xs text-forest-muted font-mono">Click any row to expand</span>
            </div>

            <div className="divide-y divide-hairline/60 border-y border-hairline/60">
              {otherProjects.map((project, idx) => {
                const isOpen = expandedId === project.id;
                const hasGithub = Boolean(project.githubUrl && project.githubUrl.trim().length > 0);
                const liveUrl = project.liveUrl;
                const isLiveDeployment = Boolean(liveUrl && !liveUrl.includes('github.com'));
                const actionText =
                  project.liveActionText || (isLiveDeployment ? 'Visit Live Website' : 'Explore Repository');

                return (
                  <div key={project.id} className="group">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : project.id)}
                      aria-expanded={isOpen}
                      className="w-full py-5 px-2 sm:px-4 flex items-center justify-between gap-4 text-left transition-colors duration-fast hover:bg-forest/[0.03] cursor-pointer"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                        <span className="font-mono text-xs text-clay shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-serif text-xl sm:text-2xl text-forest group-hover:text-clay transition-colors duration-fast truncate">
                            {project.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-forest-muted mt-0.5 truncate">
                            {project.tag}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <span className="hidden md:inline-block text-xs font-mono text-forest-muted">
                          {project.stack.slice(0, 3).join(' · ')}
                        </span>
                        <span
                          className={`w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-forest transition-all duration-300 ${
                            isOpen
                              ? 'rotate-45 bg-clay text-clay-contrast border-clay'
                              : 'group-hover:border-clay group-hover:text-clay'
                          }`}
                        >
                          <Plus size={15} strokeWidth={1.75} />
                        </span>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-6 pt-2 px-2 sm:px-14 space-y-5">
                            <p className="text-forest-muted text-sm sm:text-base leading-relaxed max-w-3xl">
                              {project.summary}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                              {project.highlights.map((highlight, hIdx) => (
                                <div
                                  key={hIdx}
                                  className="flex items-start gap-2 text-xs sm:text-sm text-forest-muted"
                                >
                                  <span className="text-clay shrink-0 mt-0.5">
                                    <CheckCircle2 size={14} strokeWidth={2} />
                                  </span>
                                  <span>{highlight}</span>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                              <p className="text-xs text-forest-muted font-mono">
                                {project.stack.join(' · ')}
                              </p>

                              <div className="flex items-center gap-3">
                                {hasGithub && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-pill bg-sand text-forest hover:text-clay hover:border-forest border border-hairline transition-colors duration-fast text-xs font-medium"
                                  >
                                    <Github size={14} strokeWidth={1.5} />
                                    <span>Source Code</span>
                                  </a>
                                )}
                                {liveUrl && (
                                  <a
                                    href={liveUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-pill bg-clay text-clay-contrast hover:bg-forest hover:text-sand border border-clay hover:border-forest transition-all duration-fast text-xs font-medium"
                                  >
                                    <Globe size={13} strokeWidth={1.5} />
                                    <span>{actionText}</span>
                                    <ArrowUpRight size={13} strokeWidth={1.5} />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
