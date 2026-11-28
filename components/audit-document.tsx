import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  a: ({ href, children }) => (
    <a href={href} rel="noreferrer">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-6 overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

type AuditDocumentProps = {
  markdown: string;
};

export function AuditDocument({ markdown }: AuditDocumentProps) {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 pb-24">
      <article className="audit pt-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {markdown}
        </ReactMarkdown>
      </article>
      <p className="mt-16 text-sm text-muted-foreground">
        Les notes de travail et le message non envoyé restent dans le fichier.
        Ils ne sont pas sur cette page.
      </p>
    </main>
  );
}
