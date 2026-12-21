"use client";

import { useState } from "react";
import { projects, projectCategories } from "@/data/portfolio";
import ProjectCard from "@/components/ProjectCard";

export default function ProjectsClient() {
  const [activeCategory, setActiveCategory] = useState("All Projects");

  const filteredProjects =
    activeCategory === "All Projects"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <>
      <div
        className="d-flex flex-wrap gap-2 mb-5"
        role="tablist"
        aria-label="Filter projects by category"
      >
        {projectCategories.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveCategory(category)}
              className={`filter-pill ${isActive ? "active" : ""}`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filteredProjects.length > 0 ? (
        <div className="row g-4">
          {filteredProjects.map((project, index) => (
            <div
              key={project.id}
              className={
                index === 0 && activeCategory === "All Projects"
                  ? "col-12 col-lg-8"
                  : "col-12 col-md-6 col-lg-4"
              }
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      ) : (
        <div className="surface-card p-5 text-center">
          <h3 className="h5 mb-2">More projects coming soon</h3>
          <p className="mb-0">
            There are currently no published projects in the{" "}
            <strong>{activeCategory}</strong> category.
          </p>
        </div>
      )}
    </>
  );
}
