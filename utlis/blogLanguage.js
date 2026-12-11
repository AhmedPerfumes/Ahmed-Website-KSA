/**
 * The blog API has no language field, so the language of a post is detected
 * from its text: if most letters are Arabic script -> "ar", otherwise "en".
 */
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g;
const LATIN = /[A-Za-z]/g;

function stripHtml(html = "") {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ");
}

export function detectBlogLanguage(blog) {
  if (!blog) return null;
  // Title/name is the most reliable; add a slice of the body as a tie-breaker.
  const sample = [
    blog.title,
    blog.name,
    blog.description,
    stripHtml(blog.content).slice(0, 600),
  ]
    .filter(Boolean)
    .join(" ");

  const ar = (sample.match(ARABIC) || []).length;
  const en = (sample.match(LATIN) || []).length;
  if (ar + en === 0) return null; // can't tell -> don't block
  return ar >= en ? "ar" : "en";
}
