import React, { useState, useRef, useEffect } from 'react';
import { Button, IconButton } from '@zendeskgarden/react-buttons';
import { Field, Select } from '@zendeskgarden/react-forms';
import {
    FilterBarWrapper,
    FilterBarInner,
    FilterButtonGroup,
    ActiveFilterTags,
    FilterTag,
    FilterTagRemove,
    FilterDropdown,
    DrillHeader,
    DrillBackBtn,
    DrillTitle,
    FilterOptionList,
    FilterOption,
    FilterOptionLabel,
    FilterOptionCount,
    FilterDropdownFooter,
    FilterResultCount,
    BulkActionGroup,
    BulkActionLabel,
    BulkActionSelect
} from '../styles/FilterBar';

// view: 'root' | 'sections'
const FilterBar = ({
    categories,
    sections,
    articles,
    activeFilters,
    onFiltersChange,
    onExport,
    hasSelection,
    selectedCount,
    onBulkUpdate,
    disabled,
    onClearSelection
}) => {
    const [open, setOpen] = useState(false);
    const [drillCategory, setDrillCategory] = useState(null); // category object when drilled in
    const [targetSectionId, setTargetSectionId] = useState('');
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);

    const handleApplyBulk = () => {
        if (!targetSectionId) return;
        onBulkUpdate({ targetSectionId: parseInt(targetSectionId, 10) });
        setTargetSectionId('');
    };

    // Close on outside click
    useEffect(() => {
        if (!open) return;
        const handler = (e) => {
            if (
                dropdownRef.current && !dropdownRef.current.contains(e.target) &&
                buttonRef.current && !buttonRef.current.contains(e.target)
            ) {
                setOpen(false);
                setDrillCategory(null);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    const getArticleCountForCategory = (categoryId) => {
        const sectionIds = sections.filter(s => s.category_id === categoryId).map(s => s.id);
        return articles.filter(a => sectionIds.includes(a.section_id)).length;
    };

    const getArticleCountForSection = (sectionId) => {
        return articles.filter(a => a.section_id === sectionId).length;
    };

    const isFilterActive = (type, id) => {
        return activeFilters.some(f => f.type === type && f.id === id);
    };

    const toggleFilter = (type, id) => {
        const exists = activeFilters.some(f => f.type === type && f.id === id);
        if (exists) {
            onFiltersChange(activeFilters.filter(f => !(f.type === type && f.id === id)));
        } else {
            onFiltersChange([...activeFilters, { type, id }]);
        }
    };

    const removeFilter = (type, id) => {
        onFiltersChange(activeFilters.filter(f => !(f.type === type && f.id === id)));
    };

    const clearAll = () => {
        onFiltersChange([]);
        setOpen(false);
        setDrillCategory(null);
    };

    const getFilterLabel = (filter) => {
        if (filter.type === 'category') {
            const cat = categories.find(c => c.id === filter.id);
            return cat ? cat.name : String(filter.id);
        }
        if (filter.type === 'section') {
            const sec = sections.find(s => s.id === filter.id);
            if (!sec) return String(filter.id);
            const cat = categories.find(c => c.id === sec.category_id);
            return cat ? `${cat.name}::${sec.name}` : sec.name;
        }
        return String(filter.id);
    };

    const categorySections = drillCategory
        ? sections.filter(s => s.category_id === drillCategory.id)
        : [];

    const filteredCount = (() => {
        if (activeFilters.length === 0) return articles.length;
        const matchingSectionIds = new Set();
        activeFilters.forEach(filter => {
            if (filter.type === 'category') {
                sections.filter(s => s.category_id === filter.id).forEach(s => matchingSectionIds.add(s.id));
            } else if (filter.type === 'section') {
                matchingSectionIds.add(filter.id);
            }
        });
        return articles.filter(a => matchingSectionIds.has(a.section_id)).length;
    })();

    return (
        <FilterBarWrapper>
            <FilterBarInner>
                <FilterButtonGroup>
                    <div style={{ position: 'relative' }}>
                        <Button
                            ref={buttonRef}
                            size="small"
                            isNeutral={activeFilters.length === 0}
                            isPrimary={activeFilters.length > 0}
                            onClick={() => {
                                setOpen(o => !o);
                                if (open) setDrillCategory(null);
                            }}
                        >
                            {activeFilters.length > 0
                                ? `Filter (${activeFilters.length})`
                                : 'Filter by Category / Section'}
                        </Button>

                        {open && (
                            <FilterDropdown ref={dropdownRef}>
                                {drillCategory ? (
                                    <>
                                        <DrillHeader>
                                            <DrillBackBtn onClick={() => setDrillCategory(null)}>
                                                ← Back
                                            </DrillBackBtn>
                                            <DrillTitle>{drillCategory.name}</DrillTitle>
                                        </DrillHeader>

                                        {/* Category-level row */}
                                        <FilterOptionList>
                                            <FilterOption
                                                isActive={isFilterActive('category', drillCategory.id)}
                                                onClick={() => toggleFilter('category', drillCategory.id)}
                                            >
                                                <input
                                                    type="checkbox"
                                                    readOnly
                                                    checked={isFilterActive('category', drillCategory.id)}
                                                    style={{ marginRight: '8px', flexShrink: 0 }}
                                                    aria-label={`Filter by category ${drillCategory.name}`}
                                                />
                                                <FilterOptionLabel isBold>All in {drillCategory.name}</FilterOptionLabel>
                                                <FilterOptionCount>{getArticleCountForCategory(drillCategory.id)}</FilterOptionCount>
                                            </FilterOption>

                                            {categorySections.map(section => (
                                                <FilterOption
                                                    key={section.id}
                                                    isActive={isFilterActive('section', section.id)}
                                                    isNested
                                                    onClick={() => toggleFilter('section', section.id)}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        readOnly
                                                        checked={isFilterActive('section', section.id)}
                                                        style={{ marginRight: '8px', flexShrink: 0 }}
                                                        aria-label={`Filter by section ${section.name}`}
                                                    />
                                                    <FilterOptionLabel>{section.name}</FilterOptionLabel>
                                                    <FilterOptionCount>{getArticleCountForSection(section.id)}</FilterOptionCount>
                                                </FilterOption>
                                            ))}
                                        </FilterOptionList>
                                    </>
                                ) : (
                                    <>
                                        <FilterOptionList>
                                            {categories.map(category => (
                                                <FilterOption
                                                    key={category.id}
                                                    onClick={() => setDrillCategory(category)}
                                                >
                                                    <FilterOptionLabel>{category.name}</FilterOptionLabel>
                                                    <FilterOptionCount>{getArticleCountForCategory(category.id)}</FilterOptionCount>
                                                    <span style={{ marginLeft: '6px', fontSize: '11px', opacity: 0.5 }}>›</span>
                                                </FilterOption>
                                            ))}
                                        </FilterOptionList>
                                    </>
                                )}

                                <FilterDropdownFooter>
                                    <Button size="small" isBasic onClick={clearAll}>
                                        Clear all
                                    </Button>
                                    <Button size="small" isPrimary onClick={() => { setOpen(false); setDrillCategory(null); }}>
                                        Done
                                    </Button>
                                </FilterDropdownFooter>
                            </FilterDropdown>
                        )}
                    </div>

                    {activeFilters.length > 0 && (
                        <Button size="small" isBasic onClick={clearAll}>
                            Clear all
                        </Button>
                    )}
                </FilterButtonGroup>

                {hasSelection && (
                    <BulkActionGroup>
                        <BulkActionLabel>{selectedCount} selected:</BulkActionLabel>
                        <BulkActionSelect>
                            <Field>
                                <Select
                                    value={targetSectionId}
                                    onChange={e => setTargetSectionId(e.target.value)}
                                    disabled={disabled}
                                    isCompact
                                >
                                    <option value="">Move to...</option>
                                    {categories.map(cat => {
                                        const catSections = sections.filter(s => s.category_id === cat.id);
                                        if (catSections.length === 0) return null;
                                        return (
                                            <optgroup key={cat.id} label={cat.name}>
                                                {catSections.map(sec => (
                                                    <option key={sec.id} value={sec.id}>
                                                        {sec.name}
                                                    </option>
                                                ))}
                                            </optgroup>
                                        );
                                    })}
                                </Select>
                            </Field>
                        </BulkActionSelect>
                        <Button
                            size="small"
                            isPrimary
                            onClick={handleApplyBulk}
                            disabled={disabled || !targetSectionId}
                        >
                            Apply
                        </Button>
                        <IconButton
                            size="small"
                            onClick={onClearSelection}
                            disabled={disabled}
                            aria-label="Clear selection"
                            title="Clear selection"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12">
                                <path stroke="currentColor" strokeWidth="2" d="M2 2l8 8m0-8l-8 8" fill="none" />
                            </svg>
                        </IconButton>
                    </BulkActionGroup>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Button
                        size="small"
                        isBasic
                        onClick={() => onExport?.()}
                        title={hasSelection ? "Download selected articles as CSV" : "Download ALL articles as CSV"}
                    >
                        {hasSelection ? 'Export Selection' : 'Export All'}
                    </Button>
                    <FilterResultCount>
                        {filteredCount} article{filteredCount !== 1 ? 's' : ''}
                        {activeFilters.length > 0 ? ' matching filters' : ' total'}
                    </FilterResultCount>
                </div>
            </FilterBarInner>

            {activeFilters.length > 0 && (
                <ActiveFilterTags>
                    {activeFilters.map(filter => (
                        <FilterTag key={`${filter.type}-${filter.id}`}>
                            {getFilterLabel(filter)}
                            <FilterTagRemove
                                onClick={() => removeFilter(filter.type, filter.id)}
                                aria-label={`Remove filter ${getFilterLabel(filter)}`}
                            >
                                ×
                            </FilterTagRemove>
                        </FilterTag>
                    ))}
                </ActiveFilterTags>
            )}
        </FilterBarWrapper>
    );
};

export default FilterBar;
