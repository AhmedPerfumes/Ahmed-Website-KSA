import Link from "next/link";
import Image from "next/image";
import BlogPagination from "./BlogPagination";
import { detectBlogLanguage } from "@/utlis/blogLanguage";

// Server component: posts and pagination links are in the HTML sent by the server.
// "WARNING: If you change this logic, update the corresponding PHP/JS file."
function removeSpecialCharactersAndAmp(str) {
  let cleanedStr = String(str || "").replace(/&amp;/g, "");
  cleanedStr = cleanedStr.replace(/[^\w\s-]/g, "");
  return cleanedStr.replace(/\s+/g, " ").trim();
}

export default function Blog1({ blogs = [], locale, page = 1, totalPages = 1 }) {
  // Each post links to the locale it is written in
  const postLocale = (post) => detectBlogLanguage(post) || locale;
  const postHref = (elm) =>
    elm.permalink
      ? `/${postLocale(elm)}/blog/${elm.permalink.key}`
      : `/${postLocale(elm)}/blog/${removeSpecialCharactersAndAmp(elm.name).split(" ").join("-").toLowerCase()}`;
  const dateLocale = locale === "ar" ? "ar-SA" : "en-US";

  return (
    <>
      <section className="blog-page-title mb-4 mb-xl-5">
        <div className="title-bg">
          <Image
            loading="lazy"
            src="/assets/images/blog/blogs-banners.jpg"
            width="1780"
            height="420"
            alt="image"
          />
        </div>
        <div className="container"></div>
      </section>
      <section className="blog-page container">
        <div className="blog-grid row row-cols-1 row-cols-md-2">
          {blogs.map((elm, i) => (
            <div key={elm.id ?? i} className="blog-grid__item">
              <div className="blog-grid__item-image">
                <Image
                  loading="lazy"
                  className="h-auto"
                  src={elm.image ? `${process.env.NEXT_PUBLIC_API_URL}storage/${elm.image}` : "/assets/images/blog/blog-1.jpg"}
                  width="690"
                  height="500"
                  alt={elm.name || "image"}
                />
              </div>
              <div className="blog-grid__item-detail">
                <div className="blog-grid__item-meta">
                  <span className="blog-grid__item-meta__date">
                    {new Date(elm.post_date != null ? elm.post_date : elm.created_at).toLocaleDateString(dateLocale)}
                  </span>
                </div>
                <div className="blog-grid__item-title">
                  <Link href={postHref(elm)}>{elm.name}</Link>
                </div>
                <div className="blog-grid__item-content">
                  <p>{elm.description}</p>
                  <Link href={postHref(elm)} className="readmore-link">
                    {locale === "ar" ? "متابعة القراءة" : "Continue Reading"}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <BlogPagination totalPages={totalPages} currentPage={page} locale={locale} />
      </section>
    </>
  );
}
