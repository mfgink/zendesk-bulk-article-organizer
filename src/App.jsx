import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Spinner } from '@zendeskgarden/react-loaders';
import { Alert } from '@zendeskgarden/react-notifications';
import ArticleTable from './components/ArticleTable';
import FilterBar from './components/FilterBar';
import { AppLayout, TableArea, LoadingWrapper, AlertWrapper } from './styles/Layout';
import { fetchCategories, fetchSections, fetchArticles, updateArticleSection } from './utils/api';
import { downloadCSV } from './utils/csv';

const App = () => {
    const [categories, setCategories] = useState([]);
    const [sections, setSections] = useState([]);
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState(null);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [activeFilters, setActiveFilters] = useState([]);
    const [successMessage, setSuccessMessage] = useState(null);
    const [canEdit, setCanEdit] = useState(true);

    useEffect(() => {
        if (window.zafClient) {
            // Wait a tick for DOM to settle
            setTimeout(() => {
                window.zafClient.invoke('resize', { height: '600px', width: '100%' });
            }, 100);
        }
    }, []);

    const checkEditPermission = useCallback(async () => {
        try {
            const data = await window.zafClient.get('currentUser');
            const role = data['currentUser']?.role;
            // Admins and agents should definitely see it. 
            setCanEdit(role !== 'end-user');
        } catch (err) {
            console.error('Permission check failed:', err);
            setCanEdit(true);
        }
    }, []);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [cats, secs, arts] = await Promise.all([
                fetchCategories(),
                fetchSections(),
                fetchArticles(),
            ]);
            setCategories(cats);
            setSections(secs);
            setArticles(arts);
        } catch (err) {
            console.error('[App] Load data error:', err);
            setError(JSON.stringify(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        checkEditPermission();
        loadData();
    }, [loadData, checkEditPermission]);

    const filteredArticles = useMemo(() => {
        if (activeFilters.length === 0) return articles;
        const matchingSectionIds = new Set();
        activeFilters.forEach(filter => {
            if (filter.type === 'category') {
                sections.filter(s => s.category_id === filter.id).forEach(s => matchingSectionIds.add(s.id));
            } else if (filter.type === 'section') {
                matchingSectionIds.add(filter.id);
            }
        });
        return articles.filter(a => matchingSectionIds.has(a.section_id));
    }, [articles, sections, activeFilters]);

    const hasSelection = selectedIds.size > 0;

    const handleSelectAll = (checked) => {
        if (checked) setSelectedIds(new Set(filteredArticles.map(a => a.id)));
        else setSelectedIds(new Set());
    };

    const handleSelectOne = (id, checked) => {
        const next = new Set(selectedIds);
        if (checked) next.add(id);
        else next.delete(id);
        setSelectedIds(next);
    };

    const handleFiltersChange = (filters) => {
        setActiveFilters(filters);
        setSelectedIds(new Set());
    };

    const handleClearSelection = () => {
        setSelectedIds(new Set());
    };

    const handleBulkUpdate = async ({ targetSectionId }) => {
        const ids = Array.from(selectedIds);
        setUpdating(true);
        setError(null);
        let successCount = 0;
        let firstError = null;
        for (const articleId of ids) {
            const article = articles.find(a => a.id === articleId);
            if (!article) continue;
            try {
                await updateArticleSection(article, targetSectionId);
                successCount++;
            } catch (err) {
                if (!firstError) firstError = err;
            }
        }
        if (firstError && successCount === 0) {
            setError(JSON.stringify(firstError));
        } else {
            const msg = successCount === ids.length
                ? `Updated ${successCount} article${successCount !== 1 ? 's' : ''} successfully.`
                : `Updated ${successCount} of ${ids.length} articles. Some failed.`;
            setSuccessMessage(msg);
            setSelectedIds(new Set());
            await loadData();
        }
        setUpdating(false);
    };

    const handleExport = () => {
        const exportData = hasSelection
            ? articles.filter(a => selectedIds.has(a.id))
            : articles;

        const filename = hasSelection
            ? `zendesk_articles_selected_${new Date().toISOString().split('T')[0]}.csv`
            : `zendesk_articles_all_${new Date().toISOString().split('T')[0]}.csv`;

        downloadCSV(exportData, filename, categories, sections);
    };

    return (
        <AppLayout id="app-layout">
            <FilterBar
                categories={categories}
                sections={sections}
                articles={articles}
                activeFilters={activeFilters}
                onFiltersChange={handleFiltersChange}
                onExport={handleExport}
                hasSelection={hasSelection}
                selectedCount={selectedIds.size}
                onBulkUpdate={handleBulkUpdate}
                disabled={updating}
                onClearSelection={handleClearSelection}
            />

            {(successMessage || error) && (
                <AlertWrapper>
                    {successMessage && (
                        <Alert type="success">
                            <Alert.Title>{successMessage}</Alert.Title>
                            <Alert.Close aria-label="Dismiss" onClick={() => setSuccessMessage(null)} />
                        </Alert>
                    )}
                    {error && (
                        <Alert type="error">
                            <Alert.Title>An error occurred</Alert.Title>
                            <Alert.Paragraph>{error}</Alert.Paragraph>
                            <Alert.Close aria-label="Dismiss" onClick={() => setError(null)} />
                        </Alert>
                    )}
                </AlertWrapper>
            )}

            <TableArea hasSelection={hasSelection}>
                {loading ? (
                    <LoadingWrapper>
                        <Spinner size={40} aria-label="Loading articles" />
                    </LoadingWrapper>
                ) : (
                    <ArticleTable
                        articles={filteredArticles}
                        categories={categories}
                        sections={sections}
                        selectedIds={selectedIds}
                        onSelectAll={handleSelectAll}
                        onSelectOne={handleSelectOne}
                        canEdit={canEdit}
                    />
                )}
            </TableArea>
        </AppLayout>
    );
};

export default App;
