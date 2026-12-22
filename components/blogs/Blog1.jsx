"use client";
import Pagination1 from "../common/Pagination1";
import Pagination2 from "../common/Pagination2";
import { blogs12, categories } from "@/data/blogs";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { useLocale } from "next-intl";
import { detectBlogLanguage } from "@/utlis/blogLanguage";

export default function Blog1() {
  // const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [filteredBlogs, setFilteredBlogs] = useState(blogs12);
  const locale = useLocale();
  // Each post links to the locale it is written in (English posts -> /en, Arabic -> /ar)
  const postLocale = (post) => detectBlogLanguage(post) || locale;
  // useEffect(() => {
  //   if (activeCategory == "ALL") {
  //     setFilteredBlogs(blogs12);
  //   } else {
  //     setFilteredBlogs([
  //       ...blogs12.filter((elm) => elm.category.includes(activeCategory)),
  //     ]);
  //   }
  // }, [activeCategory]);
  const [allBlogs, setAllBlogs] = useState([]); // every post in the current locale
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1); // Pagination state
  const limit = 12; // Number of items per page
  const gridRef = useRef(null);

  // The API can't filter by language, so load all posts once, keep only the ones
  // written in the current locale, and paginate that list here.
  useEffect(() => {
  let cancelled = false;
  const load = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}api/blogs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: 1, limit: 1000 }),
      });
      const json = await response.json();
      const list = Array.isArray(json?.data) ? json.data : [];
      if (!cancelled) {
        setAllBlogs(list.filter((b) => (detectBlogLanguage(b) || locale) === locale));
        setPage(1);
      }
    } catch (e) {
      if (!cancelled) setAllBlogs([]);
    } finally {
      if (!cancelled) setLoading(false);
    }
  };
  load();
  return () => { cancelled = true; };
}, [locale]);

const totalItems = allBlogs.length;
const totalPageCount = Math.ceil(totalItems / limit);
const blogs = allBlogs.slice((page - 1) * limit, page * limit);


// "WARNING: If you change this logic, update the corresponding PHP/JS file."
function removeSpecialCharactersAndAmp(str) {
  // Remove the specific word "&amp;"
  let cleanedStr = str.replace(/&amp;/g, '');

  // Remove all special characters
  cleanedStr = cleanedStr.replace(/[^\w\s-]/g, '');

  // Replace multiple spaces with a single space and trim
  cleanedStr = cleanedStr.replace(/\s+/g, ' ').trim();

  return cleanedStr;
}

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
      <div className="container">
        {/* <h2 className="page-title">The Blog</h2> */}
        {/* <div className="blog__filter">
            {categories.map((elm, i) => (
              <Link
                onClick={() => setActiveCategory(elm)}
                key={i}
                className={`menu-link menu-link_us-s ${
                  activeCategory == elm ? "menu-link_active" : ""
                }`}
              >
                {elm}
              </Link>
            ))}
          </div> */}
      </div>
    </section>
    <section className="blog-page container">
      <h2 className="d-none">The Blog</h2>
      <div ref={gridRef} className="blog-grid row row-cols-1 row-cols-md-2">
        {blogs.map((elm, i) => (
          <div key={i} className="blog-grid__item">
            <div className="blog-grid__item-image">
              <Image
                loading="lazy"
                className="h-auto"
                src={elm.image ? `${process.env.NEXT_PUBLIC_API_URL}storage/${elm.image}` : '/assets/images/blog/blog-1.jpg'}
                width="690"
                height="500"
                alt="image"
              />
            </div>
            <div className="blog-grid__item-detail">
              <div className="blog-grid__item-meta">
                {/* <span className="blog-grid__item-meta__author">
                    By {elm.author}
                  </span> */}
                <span className="blog-grid__item-meta__date">{elm.post_date != null ? new Date(elm.post_date).toLocaleDateString() : new Date(elm.created_at).toLocaleDateString()}</span>
              </div>
              <div className="blog-grid__item-title">
                <Link href={elm.permalink ? `/${postLocale(elm)}/blog/${elm.permalink.key}` : `/${postLocale(elm)}/blog/${removeSpecialCharactersAndAmp(elm.name).split(' ').join('-').toLowerCase()}`}>{elm.name}</Link>
              </div>
              <div className="blog-grid__item-content">
                <p>{elm.description}</p>
                <Link
                  href={elm.permalink ? `/${postLocale(elm)}/blog/${elm.permalink.key}` : `/${postLocale(elm)}/blog/${removeSpecialCharactersAndAmp(elm.name).split(' ').join('-').toLowerCase()}`}
                  className="readmore-link"
                >
                  Continue Reading
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      {loading && <Pagination1 />}
        {!loading && totalPageCount > 1 && (
      <Pagination2
        totalPages={totalPageCount}
        currentPage={page}
        onPageChange={(p) => {
          setPage(p);
          gridRef.current?.scrollIntoView({ behavior: "smooth" });
        }}
      />
        )}

      {/* <div className="text-center">
          <Link className="btn-link btn-link_lg text-uppercase fw-medium" href="#">
            Show More
          </Link>
        </div> */}
    </section>
  </>
);
}
