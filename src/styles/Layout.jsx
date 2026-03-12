import styled from 'styled-components';
import { getColor } from '@zendeskgarden/react-theming';

/*
  AppLayout fills the full viewport as a flex column.
  overflow: hidden is intentionally NOT set here — it would clip
  the fixed-position BulkActionBar overlay.
*/
export const AppLayout = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
`;

export const AlertWrapper = styled.div`
  padding: 8px 16px 0;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const TableArea = styled.div`
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: auto;
`;

export const LoadingWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px;
`;
