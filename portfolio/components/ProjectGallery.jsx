"use client";

import { useState, useMemo } from "react";
import { projects, projectCategories } from "@/data/portfolio";
import ProjectCard from "@/components/ProjectCard";
import ProjectFilter from "@/components/ProjectFilter";

export default function ProjectGallery() {
  const [activeCategory, setActiveCategory] = useState("All Projects");

  const counts = useMemo(() => {
    const map = { "All Projects": projects.length };
    projectCategories.forEach((category) => {
      if (category !== "All Projects") {
        map[category] = projects.filter((p) =>
          p.filterCategories.includes(category)
        ).length;
      }
    });
    return map;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All Projects") return projects;
    return projects.filter((project) =>
      project.filterCategories.includes(activeCategory)
    );
  }, [activeCategory]);

  // Asymmetric editorial rhythm on desktop when viewing all projects
  const getColClass = (index) => {
    if (activeCategory !== "All Projects") {
      return "col-12 col-md-6";
    }
    if (index === 0) return "col-12 col-lg-8";
    if (index === 1) return "col-12 col-md-6 col-lg-4";
    if (index === 2 || index === 3) return "col-12 col-md-6";
    if (index === 4) return "col-12 col-md-6 col-lg-4";
    if (index === 5) return "col-12 col-md-6 col-lg-8";
    return "col-12 col-lg-8";
  };

  return (
    <>
      <ProjectFilter
        categories={projectCategories}
        activeCategory={activeCategory}
        onSelect={setActiveCategory}
        counts={counts}
      />

      {filteredProjects.length > 0 ? (
        <div
          className="row g-4 project-gallery-grid"
          key={activeCategory}
        >
          {filteredProjects.map((project, index) => (
            <div key={project.slug} className={getColClass(index)}>
              <ProjectCard project={project} priority={index < 2} />
            </div>
          ))}
        </div>
      ) : (
        <div className="surface-card p-5 text-center">
          <h3 className="h5 mb-2">No projects in this category yet</h3>
          <p className="mb-3">
            There are currently no published projects under{" "}
            <strong>{activeCategory}</strong>.
          </p>
          <button
            type="button"
            className="btn-brand btn-brand-outline"
            onClick={() => setActiveCategory("All Projects")}
          >
            Show All Projects
          </button>
        </div>
      )}
    </>
  );
}
