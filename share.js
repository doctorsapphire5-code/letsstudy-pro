// Add to your pages:  <script src="/share.js"></script>
// Usage on a button:  onclick="lsShare('course', docId, title)"
// key = course | resource | scholarship | career | post
async function lsShare(key, id, title) {
  const url = `https://letsstudy.pro/s/${key}/${encodeURIComponent(id)}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: title || "LetsStudy Pro", url });
    } else {
      await navigator.clipboard.writeText(url);
      alert("Link copied");
    }
  } catch (e) { /* user cancelled */ }
  return url;
}
