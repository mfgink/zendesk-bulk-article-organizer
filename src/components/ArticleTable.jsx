import React, { useState, useMemo } from 'react';
import { Table } from '@zendeskgarden/react-tables';
import { Paragraph } from '@zendeskgarden/react-typography';
import { IconButton } from '@zendeskgarden/react-buttons';
import { Tooltip } from '@zendeskgarden/react-tooltips';
import { EmptyState, ArticleLink, NativeCheckbox, EditIcon } from '../styles/ArticleTable';

const ArticleTable = ({ articles, categories, sections, selectedIds, onSelectAll, onSelectOne, canEdit }) => {
  const [sortField, setSortField] = useState('title');
  const [sortDir, setSortDir] = useState('asc');

  const allSelected = articles.length > 0 && selectedIds.size === articles.length;
  const someSelected = selectedIds.size > 0 && !allSelected;

  const getSectionName = (sectionId) => {
    const section = sections.find(s => s.id === sectionId);
    return section ? section.name : '';
  };

  const getCategoryName = (sectionId) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return '';
    const category = categories.find(c => c.id === section.category_id);
    return category ? category.name : '';
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sortedArticles = useMemo(() => {
    return [...articles].sort((a, b) => {
      let aVal = '';
      let bVal = '';
      if (sortField === 'title') {
        aVal = (a.title || '').toLowerCase();
        bVal = (b.title || '').toLowerCase();
      } else if (sortField === 'category') {
        aVal = getCategoryName(a.section_id).toLowerCase();
        bVal = getCategoryName(b.section_id).toLowerCase();
      } else if (sortField === 'section') {
        aVal = getSectionName(a.section_id).toLowerCase();
        bVal = getSectionName(b.section_id).toLowerCase();
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [articles, sortField, sortDir, sections, categories]);

  const getSortProp = (field) => sortField === field ? sortDir : undefined;

  const getEditUrl = (article) => {
    if (!article.html_url) return '#';
    try {
      const url = new URL(article.html_url);
      return `${url.origin}/knowledge/articles/${article.id}`;
    } catch (e) {
      return '#';
    }
  };

  if (articles.length === 0) {
    return (
      <EmptyState>
        <Paragraph>No articles found for the selected filter.</Paragraph>
      </EmptyState>
    );
  }

  return (
    <Table size="small">
      <Table.Head>
        <Table.HeaderRow>
          {canEdit && (
            <Table.HeaderCell style={{ width: '40px', minWidth: '40px', paddingRight: 0, paddingLeft: '12px' }}>
              <NativeCheckbox
                type="checkbox"
                checked={allSelected}
                ref={el => { if (el) el.indeterminate = someSelected; }}
                onChange={e => onSelectAll(e.target.checked)}
                aria-label="Select all articles"
              />
            </Table.HeaderCell>
          )}
          <Table.SortableCell
            sort={getSortProp('title')}
            onClick={() => handleSort('title')}
          >
            Article Title
          </Table.SortableCell>
          <Table.SortableCell
            style={{ width: '180px' }}
            sort={getSortProp('category')}
            onClick={() => handleSort('category')}
          >
            Category
          </Table.SortableCell>
          <Table.SortableCell
            style={{ width: '180px' }}
            sort={getSortProp('section')}
            onClick={() => handleSort('section')}
          >
            Section
          </Table.SortableCell>
          {canEdit && <Table.HeaderCell style={{ width: '48px', textAlign: 'center' }}>Edit</Table.HeaderCell>}
        </Table.HeaderRow>
      </Table.Head>
      <Table.Body>
        {sortedArticles.map(article => (
          <Table.Row
            key={article.id}
            isSelected={canEdit && selectedIds.has(article.id)}
            onClick={canEdit ? () => onSelectOne(article.id, !selectedIds.has(article.id)) : undefined}
            style={{ cursor: canEdit ? 'pointer' : 'default' }}
          >
            {canEdit && (
              <Table.Cell
                style={{ width: '40px', minWidth: '40px', paddingRight: 0, paddingLeft: '12px' }}
                onClick={e => e.stopPropagation()}
              >
                <NativeCheckbox
                  type="checkbox"
                  checked={selectedIds.has(article.id)}
                  onChange={e => onSelectOne(article.id, e.target.checked)}
                  aria-label={`Select article: ${article.title}`}
                />
              </Table.Cell>
            )}
            <Table.Cell isTruncated>
              <ArticleLink
                href={article.html_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
              >
                {article.title}
              </ArticleLink>
            </Table.Cell>
            <Table.Cell isTruncated>{getCategoryName(article.section_id)}</Table.Cell>
            <Table.Cell isTruncated>{getSectionName(article.section_id)}</Table.Cell>
            {canEdit && (
              <Table.Cell style={{ width: '48px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                <Tooltip content="Edit article in Guide" placement="left">
                  <IconButton
                    size="small"
                    aria-label="Edit article in Guide"
                    onClick={() => window.open(getEditUrl(article), '_blank', 'noopener,noreferrer')}
                  >
                    <EditIcon aria-hidden="true" />
                  </IconButton>
                </Tooltip>
              </Table.Cell>
            )}
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
};

export default ArticleTable;
