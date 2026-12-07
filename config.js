// Shared config for the sitemap AND the share previews.
// EDIT collection names, URLs and field names to match your Firestore.

const SITE = "https://letsstudy.pro";

// Used when a document has no image / favicon of its own.
const DEFAULTS = {
  title: "LetsStudy Pro",
  description: "Learn. Build. Work. Grow. Courses, scholarships, careers, resources and services in one place.",
  image: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgQHmJO8e8twONhRhp3I6pP4NFDh-LPcqVtAmQ9R9XjOGaVMKShfSLmxeK0fVzJsybBBOXKbA8LIhjgTgko83C-UPVhwgXeLtvTfjtVv6aVGgQgniOF-gMC28bY78HryXZ-5OqCwdBpKGqjEfTta5jLjT1mpvtBi2DQKyu35rkxsZNoVvl0nhvxUUn1gDP0/s1600/Untitled%20design_20260717_144337_0000.jpg",
  icon: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEi6TcUN3bZmXTaIyW8k0TV6xkyS9fa2GFCoHk3GlUdNuxyfRo19ltLT72zrQwWYhzFJ5BLg06V5iDeDn2mt6Yuk0Q2AZSI6v_J9kRJsbiuE0PaqdeNI12D9hIXvgONP7DmypcngucGY2LIw9-mMCkkqN-NlPb4WQ7Z1sTQAjLj1bB8-gk0l3cJoso3DmJM/s1600/apple-touch-icon.png",
};

// key       -> used in the share link: /s/<key>/<docId>
// name      -> Firestore collection
// url       -> the real detail page for a document
// *Fields   -> field names tried in order (first non-empty wins)
const COLLECTIONS = [
  { key: "course", name: "courses", url: (id) => `/course.html?id=${id}`,
    where: ["status", "==", "published"], dateField: "updatedAt", priority: "0.8", changefreq: "weekly",
    titleFields: ["title", "name"], descFields: ["description", "summary", "excerpt"],
    imageFields: ["imageUrl", "image", "thumbnail", "coverImage", "cover", "banner"],
    iconFields: ["faviconUrl", "favicon", "iconUrl", "icon", "logoUrl", "logo"] },

  { key: "resource", name: "resources", url: (id) => `/resource.html?id=${id}`,
    where: null, dateField: "updatedAt", priority: "0.7", changefreq: "weekly",
    titleFields: ["title", "name"], descFields: ["description", "summary"],
    imageFields: ["imageUrl", "image", "thumbnail", "coverImage", "cover"],
    iconFields: ["faviconUrl", "favicon", "iconUrl", "icon", "logoUrl", "logo"] },

  { key: "scholarship", name: "scholarships", url: (id) => `/scholarship.html?id=${id}`,
    where: null, dateField: "updatedAt", priority: "0.7", changefreq: "weekly",
    titleFields: ["title", "name"], descFields: ["description", "summary"],
    imageFields: ["imageUrl", "image", "thumbnail", "coverImage", "cover", "logoUrl", "logo"],
    iconFields: ["faviconUrl", "favicon", "iconUrl", "icon", "logoUrl", "logo"] },

  { key: "career", name: "careers", url: (id) => `/career.html?id=${id}`,
    where: null, dateField: "updatedAt", priority: "0.7", changefreq: "weekly",
    titleFields: ["title", "name", "position"], descFields: ["description", "summary"],
    imageFields: ["imageUrl", "image", "thumbnail", "coverImage", "cover", "companyLogo", "logoUrl", "logo"],
    iconFields: ["faviconUrl", "favicon", "iconUrl", "icon", "companyLogo", "logoUrl", "logo"] },

  { key: "post", name: "blog", url: (id) => `/post.html?id=${id}`,
    where: null, dateField: "updatedAt", priority: "0.6", changefreq: "monthly",
    titleFields: ["title", "name"], descFields: ["excerpt", "description", "summary"],
    imageFields: ["imageUrl", "image", "thumbnail", "coverImage", "cover"],
    iconFields: ["faviconUrl", "favicon", "iconUrl", "icon"] },
];

module.exports = { SITE, DEFAULTS, COLLECTIONS };
