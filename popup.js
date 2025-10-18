document.addEventListener("DOMContentLoaded", async () => {
  const statusEl = document.getElementById("status");
  const postIdEl = document.getElementById("post-id");
  const megaLinkEl = document.getElementById('mega-link')

  const HOST = 'sachiepvien.net'

  try {
    // Step 1: Get the current active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = new URL(tab.url);
    const host = url.host
  
    if (host !== HOST) {
      statusEl.textContent = 'This extension is not available on this page'
      
      throw new Error('This extension is not available on this page')
    }
    const slug = extractSlugFromUrl(url);

    if (!slug) {
      statusEl.textContent = "Could not determine post slug from URL.";
      return;
    }

    statusEl.textContent = "Fetching post ID from WordPress...";

    // Step 2: Call WordPress REST API
    const apiUrl = `https://${host}/wp-json/wp/v2/posts?slug=${slug}`;
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const posts = await response.json();

    // Step 3: Handle results
    if (posts.length > 0) {
      const postId = posts[0].id;
      statusEl.textContent = "Found post ID:";
      
      postIdEl.textContent = postId;

      megaLinkEl.href = `https://link.${host}/${postId}`
      megaLinkEl.textContent = megaLinkEl.href

    } else {
      statusEl.textContent = "No post found for that slug.";
    }
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Error: " + err.message;
  }
});

// Helper: Extract slug from URL
function extractSlugFromUrl(url) {
  // Example: https://yourdomain.com/2024/09/some-article/
  // or https://yourdomain.com/some-article/
  const parts = url.pathname.split("/").filter(Boolean);
  // Usually the last part (before trailing slash) is the slug
  return parts.pop() || null;
}
