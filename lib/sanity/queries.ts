export const announcementsQuery = `*[_type == "announcement" && active == true] | order(publishedAt desc) [0...5] {
  _id,
  title,
  message,
  linkLabel,
  linkUrl
}`;

export const coursesQuery = `*[_type == "course"] | order(featured desc, title asc) [0...12] {
  _id,
  title,
  summary,
  category,
  featured,
  "slug": slug.current,
  image
}`;

export const teachersQuery = `*[_type == "teacher"] | order(name asc) [0...12] {
  _id,
  name,
  role,
  bio,
  subjects,
  photo
}`;

export const pageQuery = `*[_type == "page" && slug == $slug][0] {
  _id,
  title,
  description,
  heroImage,
  bodyHtml
}`;

export const pageMetadataQuery = `*[_type == "page" && slug == $slug][0] {
  title,
  description
}`;
