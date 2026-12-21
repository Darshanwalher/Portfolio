import ProjectPage from "@/components/ProjectPage";
import { projects } from "@/data/projects";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export default async function Page({ params }) {
  const { slug } = await params;

  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const index = projects.findIndex((p) => p.slug === slug);
  const nextProject = projects[(index + 1) % projects.length];

  return (
    <ProjectPage
      key={project.slug}
      project={project}
      nextProject={nextProject}
    />
  );
}