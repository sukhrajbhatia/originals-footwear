const DEFAULT_KEYWORDS = [
  "Originals shoes",
  "Originals footwear",
  "sneakers online",
  "best running shoes 2026",
  "white leather sneakers",
  "minimalist sneakers",
  "men's sneakers",
  "women's running shoes",
  "sustainable footwear",
  "retro high top sneakers",
  "trail running shoes",
  "comfortable walking shoes",
  "streetwear sneakers",
  "carbon plate marathon shoes",
  "classic gum sole sneakers"
].join(", ");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getBaseUrl(req) {
  if (process.env.BASE_URL) {
    return process.env.BASE_URL.replace(/\/+$/, "");
  }
  const proto = req.headers["x-forwarded-proto"]
    ? String(req.headers["x-forwarded-proto"]).split(",")[0].trim()
    : req.protocol || "http";
  const host = req.get("host") || `localhost:${process.env.PORT || 3000}`;
  return `${proto}://${host}`;
}

function buildOrganizationSchema(baseUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Originals",
    alternateName: "Originals Footwear",
    url: baseUrl,
    logo: `${baseUrl}/images/logo.svg`,
    description: "Modern performance running shoes, full-grain leather classics, and sustainable lifestyle sneakers engineered for everyday motion.",
    email: "hello@originalsfootwear.com",
    sameAs: [
      "https://instagram.com/originalsfootwear",
      "https://twitter.com/originalsfootwear",
      "https://youtube.com/@originalsfootwear"
    ]
  };
}

function buildWebsiteSchema(baseUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Originals Footwear",
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/shop?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
}

function buildProductSchema(product, baseUrl, reviews = []) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: [`${baseUrl}${product.image}`],
    brand: {
      "@type": "Brand",
      name: "Originals"
    },
    category: `Footwear > ${product.category}`,
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/product/${product.slug}`,
      priceCurrency: "USD",
      price: Number(product.price).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "Organization",
        name: "Originals"
      }
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: String(product.rating || 4.8),
      reviewCount: String(Math.max(1, product.review_count || reviews.length || 1))
    }
  };
  if (reviews && reviews.length) {
    schema.review = reviews.slice(0, 5).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      datePublished: (r.created_at || "").slice(0, 10) || "2026-12-01",
      reviewBody: r.comment,
      reviewRating: {
        "@type": "Rating",
        ratingValue: String(r.rating),
        bestRating: "5"
      }
    }));
  }
  return schema;
}

function buildBlogSchema(blog, baseUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.meta_description,
    keywords: blog.meta_keywords,
    image: `${baseUrl}${blog.cover_image}`,
    datePublished: blog.published_at,
    dateModified: (blog.updated_at || blog.published_at).slice(0, 10),
    author: {
      "@type": "Person",
      name: blog.author,
      jobTitle: blog.author_role
    },
    publisher: {
      "@type": "Organization",
      name: "Originals",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/images/logo.svg`
      }
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}/blog/${blog.slug}`
    }
  };
}

function buildBreadcrumbSchema(items, baseUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${baseUrl}${item.url}`
    }))
  };
}

function buildFaqSchema(faqs) {
  if (!faqs || !faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a
      }
    }))
  };
}

module.exports = {
  DEFAULT_KEYWORDS,
  escapeHtml,
  getBaseUrl,
  buildOrganizationSchema,
  buildWebsiteSchema,
  buildProductSchema,
  buildBlogSchema,
  buildBreadcrumbSchema,
  buildFaqSchema
};
