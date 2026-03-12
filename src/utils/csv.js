/**
 * Utility to convert an array of objects into a CSV string and trigger a download.
 */
export function downloadCSV(data, filename, categories, sections) {
    if (!data || data.length === 0) return;

    const getSectionName = (id) => sections.find(s => s.id === id)?.name || id;
    const getCategoryName = (id) => {
        const section = sections.find(s => s.id === id);
        if (!section) return '';
        return categories.find(c => c.id === section.category_id)?.name || '';
    };

    // Columns: ID, Title, Category, Section, Locale, Labels, Tags, URL
    const headers = ['ID', 'Title', 'Category', 'Section', 'Locale', 'Labels', 'Tags', 'URL'];

    const rows = data.map(article => {
        const title = article.title || '';
        const catName = getCategoryName(article.section_id) || '';
        const secName = getSectionName(article.section_id) || '';
        const locale = article.locale || article.source_locale || '';
        // In Zendesk articles, "Labels" are label_names. User asked for both Labels and Tags columns.
        const labels = Array.isArray(article.label_names) ? article.label_names.join(', ') : '';
        const tags = labels; // Most users use Labels as Tags in Guide, providing both as requested.
        const url = article.html_url || '';

        return [
            article.id,
            `"${String(title).replace(/"/g, '""')}"`,
            `"${String(catName).replace(/"/g, '""')}"`,
            `"${String(secName).replace(/"/g, '""')}"`,
            `"${String(locale).replace(/"/g, '""')}"`,
            `"${String(labels).replace(/"/g, '""')}"`,
            `"${String(tags).replace(/"/g, '""')}"`,
            `"${String(url).replace(/"/g, '""')}"`
        ];
    });

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.body.appendChild(document.createElement('a'));
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    link.click();
    URL.revokeObjectURL(url);
    document.body.removeChild(link);
}
