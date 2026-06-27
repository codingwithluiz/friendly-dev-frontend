import { useEffect } from "react";
import type { Route } from "./+types/index";
import Hero from "~/components/Hero";
import FeaturedProjects from "~/components/featured-projects";
import type { PostMeta, Project, StrapiPost } from "~/types";
import AboutPreview from "~/components/about-preview";
import LatestPosts from "~/components/LatestPosts";
import type { StrapiResponse, StrapiProject } from "~/types";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "The Friendly Dev Portfolio" },
    { name: "description", content: "Web design and development projects" },
  ];
}

export async function loader({ request }: Route.LoaderArgs): Promise<{ projects: Project[]; posts: PostMeta[] }> {
  const url = new URL(request.url);

  const [projectsRes, postsRes] = await Promise.all([
    fetch(`${import.meta.env.VITE_API_URL}/projects?filters[featured][$eq]=true&populate=*`),
    fetch(`${import.meta.env.VITE_API_URL}/posts?sort[0]=date:desc&pagination[limit]=3&populate=image`),
  ]);

  if (!projectsRes.ok || !postsRes.ok) {
    throw new Error("Failed to fetch projects or posts");
  }

  const projectsJson: StrapiResponse<StrapiProject> = await projectsRes.json();
  const postsJson: StrapiResponse<StrapiPost> = await postsRes.json();

  const projects = projectsJson.data.map((item: any) => ({
    id: item.id,
    documentId: item.documentId,
    title: item.title,
    description: item.description,
    image: item.image?.url ? `${item.image.url}` : "/images/no-image.png",
    url: item.url,
    date: item.date,
    category: item.category,
    featured: item.featured,
  }));

  console.log(projects);

  const posts = postsJson.data.map((item) => ({
    id: item.id,
    slug: item.slug,
    title: item.title,
    excerpt: item.excerpt,
    date: item.date,
    image: item.image?.url ? `${item.image.url}` : "/images/no-image.png",
  }));

  return { projects, posts };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { projects, posts } = loaderData;
  return (
    <div>
      <FeaturedProjects projects={projects} count={2} />
      <AboutPreview />
      <LatestPosts posts={posts} />
    </div>
  );
}
