import Image from "next/image";
import imageUrlBuilder from "@sanity/image-url";
import { sanityClient } from "@/lib/sanity/client";

type DashboardContentProps = {
  announcements: Array<{
    _id: string;
    title: string;
    message: string;
    linkLabel?: string;
    linkUrl?: string;
  }>;
  courses: Array<{
    _id: string;
    title: string;
    summary?: string;
    category?: string;
    featured?: boolean;
    slug?: string;
    image?: unknown;
  }>;
  teachers: Array<{
    _id: string;
    name: string;
    role?: string;
    bio?: string;
    subjects?: string[];
    photo?: unknown;
  }>;
  page?: {
    _id: string;
    title: string;
    description?: string;
    heroImage?: unknown;
    bodyHtml?: string;
  } | null;
};

const builder = imageUrlBuilder(sanityClient);

function imageUrl(source: unknown, width: number) {
  if (!source) return null;
  return builder.image(source as Parameters<typeof builder.image>[0]).width(width).height(width).fit("crop").url();
}

export default function SanityDashboardContent({
  announcements,
  courses,
  teachers,
  page,
}: DashboardContentProps) {
  if (!announcements.length && !courses.length && !teachers.length && !page) {
    return null;
  }

  return (
    <section className="sanity-dashboard-content">
      {page && !page.bodyHtml && (
        <div className="sanity-page-content">
          {page.heroImage ? (
            <Image
              src={imageUrl(page.heroImage, 800) ?? ""}
              alt={page.title}
              width={800}
              height={450}
            />
          ) : null}
          <div>
            <h2>{page.title}</h2>
            {page.description ? <p>{page.description}</p> : null}
          </div>
        </div>
      )}

      {announcements.length > 0 && (
        <div className="sanity-announcements" aria-label="Announcements">
          {announcements.map((item) => (
            <div className="sanity-announcement" key={item._id}>
              <strong>{item.title}</strong>
              <span>{item.message}</span>
              {item.linkUrl && item.linkLabel ? (
                <a href={item.linkUrl}>{item.linkLabel}</a>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {courses.length > 0 && (
        <div className="sanity-courses">
          <h2>Courses</h2>
          <div className="sanity-card-grid">
            {courses.map((course) => {
              const image = imageUrl(course.image, 600);
              return (
                <article className="sanity-card" key={course._id}>
                  {image ? (
                    <Image src={image} alt={course.title} width={600} height={400} />
                  ) : null}
                  {course.category ? <small>{course.category}</small> : null}
                  <h3>{course.title}</h3>
                  {course.summary ? <p>{course.summary}</p> : null}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {teachers.length > 0 && (
        <div className="sanity-teachers">
          <h2>Teachers</h2>
          <div className="sanity-card-grid">
            {teachers.map((teacher) => {
              const photo = imageUrl(teacher.photo, 400);
              return (
                <article className="sanity-card" key={teacher._id}>
                  {photo ? (
                    <Image src={photo} alt={teacher.name} width={400} height={400} />
                  ) : null}
                  <h3>{teacher.name}</h3>
                  {teacher.role ? <small>{teacher.role}</small> : null}
                  {teacher.bio ? <p>{teacher.bio}</p> : null}
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
