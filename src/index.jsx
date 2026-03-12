import { createRoot } from "react-dom/client";
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { ThemeProvider, DEFAULT_THEME, getColor } from '@zendeskgarden/react-theming';
import App from './App';

const INITIAL_APP_HEIGHT = '550px';
const INITIAL_APP_WIDTH = '100%';
const COPY_SUCCESS_TIMEOUT = 2000;

// Get colorScheme even before ZAF is initialized
const queryParams = new URLSearchParams(location.search);
const colorScheme = queryParams.get('colorScheme');

const AppWrapper = styled.div`
  background-color: ${p => getColor({ theme: p.theme, variable: 'background.default' })};
  height: 100vh;
  width: 100%;
  overflow: hidden;
`;

const ErrorContainer = styled.div`
  font-size: 16px;
  display: grid;
  height: 100vh;
  width: 100vw;
  place-content: center;
  padding: 20px;
  text-align: center;
`;

const ErrorTitle = styled.h4`
  margin-bottom: 8px;
  color: #d93f4c;
`;

const ErrorMessage = styled.p`
  margin-bottom: 16px;
  color: #49545c;
  max-width: 500px;
`;

const ErrorPre = styled.pre`
  background: #f8f9f9;
  padding: 16px;
  border-radius: 4px;
  max-width: 600px;
  overflow: auto;
  text-align: left;
  white-space: pre-wrap;
`;

const CopyButton = styled.button`
  margin-top: 16px;
  padding: 8px 16px;
  border: 1px solid #c1c3c5;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;

  &:hover {
    background: #f8f9f9;
    border-color: #68737d;
  }
`;

const CopiedText = styled.span`
  color: #1f73b7;
`;

const IconText = styled.span`
  font-size: 14px;
`;

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            copied: false
        };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error: error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("App Error:", error, errorInfo);
    }

    copyErrorToClipboard = () => {
        const errorText = this.state.error?.toString() || 'Unknown error';
        navigator.clipboard.writeText(errorText);
        this.setState({ copied: true });
        setTimeout(() => {
            this.setState({ copied: false });
        }, COPY_SUCCESS_TIMEOUT);
    }

    render() {
        if (this.state.hasError) {
            return (
                <ErrorContainer>
                    <div>
                        <ErrorTitle>
                            An error occurred in your application
                        </ErrorTitle>
                        <ErrorMessage>
                            To resolve this issue, please copy the error message below for debugging.
                        </ErrorMessage>
                        <ErrorPre>
                            {this.state.error?.toString()}
                        </ErrorPre>
                        <CopyButton
                            onClick={this.copyErrorToClipboard}
                            title="Click to copy error message"
                        >
                            {this.state.copied ? (
                                <>
                                    <CopiedText>Copied!</CopiedText>
                                    <IconText>✓</IconText>
                                </>
                            ) : (
                                <>
                                    Copy Error
                                    <IconText>📋</IconText>
                                </>
                            )}
                        </CopyButton>
                    </div>
                </ErrorContainer>
            );
        }
        return this.props.children;
    }
}

// Entry component with initialization logic
const Entry = () => {
    // default to light mode
    const [base, setBase] = useState(colorScheme || 'light');
    const [clientReady, setClientReady] = useState(false);

    useEffect(() => {
        const initZaf = async () => {
            try {
                // Wait a tiny bit to ensure SDK script is parsed if loaded remotely
                if (!window.ZAFClient) {
                    let attempts = 0;
                    while (!window.ZAFClient && attempts < 20) {
                        await new Promise(r => setTimeout(r, 100));
                        attempts++;
                    }
                }

                if (window.ZAFClient) {
                    const client = window.ZAFClient.init();
                    window.zafClient = client;

                    console.log('[ZAF] Client initialized');

                    // Listen for color scheme changes
                    client.on('colorScheme.changed', (newBase) => setBase(newBase));

                    setClientReady(true);
                } else {
                    console.error("ZAF SDK failed to load after multiple attempts.");
                }
            } catch (err) {
                console.error("ZAF Init Error:", err);
            }
        };

        initZaf();
    }, []);

    const themeObject = {
        ...DEFAULT_THEME,
        colors: { ...DEFAULT_THEME.colors, base },
    };

    if (!clientReady) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Initializing Zendesk SDK...</div>;
    }

    return (
        <ErrorBoundary>
            <ThemeProvider theme={themeObject}>
                <AppWrapper>
                    <App />
                </AppWrapper>
            </ThemeProvider>
        </ErrorBoundary>
    );
};

try {
    const container = document.getElementById('root');
    if (container) {
        createRoot(container).render(<Entry />);
    } else {
        console.error("Root element not found");
    }
} catch (error) {
    console.error("Render Error:", error);
}

export default Entry;
