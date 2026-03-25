import React from "react";
import 'highlight.js/styles/github-dark.css';
import {IconCopy} from "../../icons/IconCopy.tsx";

function extractText(node: React.ReactNode): string {
    if (Array.isArray(node)) {
        return node.map(extractText).join("");
    }

    if (React.isValidElement(node)) {
        return extractText((node.props as { children?: React.ReactNode }).children);
    }

    return "";
}

export const CodeBlock = ({className, children, ...props}: any) => {
    const [copied, setCopied] = React.useState(false);
    const timeoutRef = React.useRef<number | null>(null);

    const isBlock = !!className?.includes("language-");
    const plainCode = extractText(children).replace(/\n$/, "");

    const language = className?.match(/language-([\w-]+)/)?.[1] ?? "";

    React.useEffect(() => {
        return () => {
            if (timeoutRef.current !== null) {
                window.clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    if (!isBlock) {
        return (
            <code className="inline-code" {...props}>
                {children}
            </code>
        );
    }

    const handleCopy = async () => {
        await navigator.clipboard.writeText(plainCode);
        setCopied(true);

        if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = window.setTimeout(() => {
            setCopied(false);
            timeoutRef.current = null;
        }, 2000);
    };

    return (
        <div className="code-block-wrapper">
            {language && (
                <div className="code-block-language">
                    {language}
                </div>
            )}

            <button
                type="button"
                className="copy-button"
                onClick={handleCopy}
                aria-label={copied ? "Copied" : "Copy code"}
                title={copied ? "Copied" : "Copy code"}
            >
                <IconCopy copied={copied}/>
            </button>

            <pre className="code-block-pre">
                <code className={className} {...props}>
                    {children}
                </code>
            </pre>
        </div>
    );
};