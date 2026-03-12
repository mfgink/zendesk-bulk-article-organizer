import React from 'react';
import styled from 'styled-components';
import { getColor } from '@zendeskgarden/react-theming';

// Inline SVG for external link / edit icon — no extra package needed
export const EditIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" {...props}>
        <path d="M12.5 1a.5.5 0 0 1 .354.146l2 2a.5.5 0 0 1 0 .708l-9 9A.5.5 0 0 1 5.5 13H3.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .146-.354l9-9A.5.5 0 0 1 12.5 1zm-1 2.207L4 10.707V12h1.293l7.5-7.5L11.5 3.207zM13 2.914l.586.586-.793.793L12.207 3.707 13 2.914z" />
        <path d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z" />
    </svg>
);

export const NativeCheckbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: ${p => getColor({ theme: p.theme, variable: 'foreground.primary' })};
  display: block;
  flex-shrink: 0;
`;

export const EmptyState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.subtle' })};
`;

export const ArticleLink = styled.a`
  color: ${p => getColor({ theme: p.theme, variable: 'foreground.primary' })};
  text-decoration: none;
  font-size: 13px;

  &:hover {
    text-decoration: underline;
  }
`;
