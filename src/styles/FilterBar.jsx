import styled from 'styled-components';
import { getColor } from '@zendeskgarden/react-theming';

export const FilterBarWrapper = styled.div`
  flex-shrink: 0;
  border-bottom: 1px solid ${p => getColor({ theme: p.theme, variable: 'border.default' })};
  padding: 10px 16px 0;
`;

export const FilterBarInner = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  gap: 12px;
`;

export const FilterButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const FilterResultCount = styled.span`
  font-size: 12px;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.subtle' })};
  white-space: nowrap;
`;

export const ActiveFilterTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-bottom: 10px;
`;

export const FilterTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.primary' })};
  background-color: ${p => getColor({ theme: p.theme, variable: 'background.subtle' })};
  border: 1px solid ${p => getColor({ theme: p.theme, variable: 'border.emphasis' })};
  border-radius: 12px;
  padding: 2px 8px 2px 10px;
  white-space: nowrap;
`;

export const FilterTagRemove = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  padding: 0 2px;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.primary' })};
  display: flex;
  align-items: center;
  opacity: 0.7;

  &:hover {
    opacity: 1;
  }
`;

export const FilterDropdown = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 200;
  min-width: 280px;
  max-width: 340px;
  background-color: ${p => getColor({ theme: p.theme, variable: 'background.default' })};
  border: 1px solid ${p => getColor({ theme: p.theme, variable: 'border.default' })};
  border-radius: 4px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
  overflow: hidden;
`;

export const DrillHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px 8px;
  border-bottom: 1px solid ${p => getColor({ theme: p.theme, variable: 'border.default' })};
`;

export const DrillBackBtn = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 12px;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.primary' })};
  padding: 0;
  flex-shrink: 0;

  &:hover {
    text-decoration: underline;
  }
`;

export const DrillTitle = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.default' })};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const FilterOptionList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 6px 0;
  max-height: 280px;
  overflow-y: auto;
`;

export const FilterOption = styled.li`
  display: flex;
  align-items: center;
  padding: ${p => p.isNested ? '7px 14px 7px 28px' : '7px 14px'};
  cursor: pointer;
  background-color: ${p => p.isActive
    ? getColor({ theme: p.theme, variable: 'background.subtle' })
    : 'transparent'};

  &:hover {
    background-color: ${p => getColor({ theme: p.theme, variable: 'background.subtle' })};
  }
`;

export const FilterOptionLabel = styled.span`
  flex: 1;
  font-size: 13px;
  font-weight: ${p => p.isBold ? '600' : '400'};
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.default' })};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 8px;
`;

export const FilterOptionCount = styled.span`
  flex-shrink: 0;
  font-size: 11px;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.subtle' })};
  background-color: ${p => getColor({ theme: p.theme, variable: 'background.subtle' })};
  border: 1px solid ${p => getColor({ theme: p.theme, variable: 'border.default' })};
  border-radius: 10px;
  padding: 1px 7px;
  min-width: 22px;
  text-align: center;
`;

export const FilterDropdownFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  border-top: 1px solid ${p => getColor({ theme: p.theme, variable: 'border.default' })};
`;

export const BulkActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: ${p => getColor({ theme: p.theme, variable: 'background.subtle' })};
  padding: 4px 12px;
  border-radius: 4px;
  border: 1px solid ${p => getColor({ theme: p.theme, variable: 'border.emphasis' })};
`;

export const BulkActionLabel = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.primary' })};
  white-space: nowrap;
`;

export const BulkActionSelect = styled.div`
  width: 160px;
`;
