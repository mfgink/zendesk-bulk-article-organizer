const PAGE_SIZE = 100;

async function fetchAllPages(baseUrl) {
    let results = [];
    let page = 1;
    let hasMore = true;

    while (hasMore) {
        const response = await window.zafClient.request({
            url: `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}per_page=${PAGE_SIZE}&page=${page}`,
            type: 'GET',
        });

        const keys = Object.keys(response).filter(k => Array.isArray(response[k]));
        const dataKey = keys[0];
        const items = response[dataKey] || [];
        results = results.concat(items);

        if (items.length < PAGE_SIZE) {
            hasMore = false;
        } else {
            page++;
        }
    }

    return results;
}

export async function fetchCategories() {
    return fetchAllPages('/api/v2/help_center/categories');
}

export async function fetchSections() {
    return fetchAllPages('/api/v2/help_center/sections');
}

export async function fetchArticles() {
    return fetchAllPages('/api/v2/help_center/articles');
}

/**
 * Update a single article's section.
 * The Help Center PUT API requires the locale in the path to avoid a 409 Conflict.
 * We read the article's source_locale (or fall back to 'en-us') for the path.
 */
export async function updateArticleSection(article, targetSectionId) {
    const locale = article.source_locale || article.locale || 'en-us';
    return window.zafClient.request({
        url: `/api/v2/help_center/${locale}/articles/${article.id}`,
        type: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify({ article: { section_id: targetSectionId } }),
    });
}
