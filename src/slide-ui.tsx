import { create as createQr } from 'qrcode';
import { Children } from 'react';
import type { ComponentPropsWithoutRef, HTMLAttributes, ReactNode } from 'react';

function classNames(base: string, extra?: string) {
  return extra ? `${base} ${extra}` : base;
}

type SlideProps = {
  id: string;
  title: ReactNode;
  titleAs?: 'h1' | 'h2';
  cover?: 'intro' | 'chapter';
  chapter?: string;
  aliases?: string;
  heading?: { className: string; note: ReactNode };
  children?: ReactNode;
};

const coverClasses = { intro: 'cover-slide', chapter: 'chapter-cover' };

export function Slide({ id, title, titleAs: Heading = 'h2', cover, chapter, aliases, heading, children }: SlideProps) {
  const titleId = `${id}-title`;
  const titleElement = <Heading id={titleId}>{title}</Heading>;
  return (
    <section
      className={classNames('slide', cover && coverClasses[cover])}
      id={id}
      data-chapter={chapter}
      data-aliases={aliases}
      aria-labelledby={titleId}
    >
      <div className={classNames('slide-inner', cover && 'cover-inner')}>
        {heading ? <div className={heading.className}>{titleElement}{heading.note}</div> : titleElement}
        {children}
      </div>
    </section>
  );
}

type ChapterCoverProps = {
  id: string;
  title: string;
  number?: string;
  subtitle?: string;
};

export function ChapterCover({ id, title, number, subtitle }: ChapterCoverProps) {
  const heading = (
    <>
      {number && <span className="chapter-number">{number}</span>}
      <span className="chapter-title">{title}</span>
    </>
  );
  return (
    <Slide id={id} title={heading} cover="chapter" chapter="">
      {subtitle && <p className="chapter-subtitle">{subtitle}</p>}
    </Slide>
  );
}

type LayoutProps = HTMLAttributes<HTMLElement> & { step?: number };

export function Columns({ count = 2, className, step, ...props }: LayoutProps & { count?: 2 | 3 }) {
  return <div className={classNames(count === 2 ? 'split' : 'triple', className)} data-step={step} {...props} />;
}

type PanelProps = LayoutProps & { as?: 'div' | 'section'; heading?: ReactNode };

export function Panel({ as: Element = 'div', className, step, heading, children, ...props }: PanelProps) {
  return (
    <Element className={classNames('panel', className)} data-step={step} {...props}>
      {heading != null && <h3>{heading}</h3>}
      {children}
    </Element>
  );
}

type CaptionProps = { as?: 'p' | 'figcaption'; step?: number; children: ReactNode };

export function Caption({ as: Element = 'p', step, children }: CaptionProps) {
  return <Element className="caption" data-step={step}>{children}</Element>;
}

type CodeBlockProps = ComponentPropsWithoutRef<'pre'> & { codeClassName?: string; step?: number };

export function CodeBlock({ className, codeClassName, step, children, ...props }: CodeBlockProps) {
  return (
    <pre className={classNames('terminal', className)} data-step={step} {...props}>
      <code className={codeClassName}>{children}</code>
    </pre>
  );
}

export function Flow({ as: Element = 'div', className, step, children, ...props }: LayoutProps & { as?: 'div' | 'ol' }) {
  return (
    <Element className={classNames('flow', className)} data-step={step} {...props}>
      {Element === 'ol' ? children : Children.map(children, (item, index) => (
        <>
          {index > 0 && <span aria-hidden="true">→</span>}
          {item}
        </>
      ))}
    </Element>
  );
}

type SlideTableProps = ComponentPropsWithoutRef<'table'> & { columns: readonly ReactNode[]; step?: number };

export function SlideTable({ className, columns, step, children, ...props }: SlideTableProps) {
  return (
    <table className={classNames('slide-table', className)} data-step={step} {...props}>
      <thead><tr>{columns.map((column, index) => <th scope="col" key={index}>{column}</th>)}</tr></thead>
      <tbody>{children}</tbody>
    </table>
  );
}

type MessageProps = { variant?: 'report' | 'issue'; step?: number; children: ReactNode };

export function Message({ variant, step, children }: MessageProps) {
  return <div className={classNames('message', variant && `message-${variant}`)} data-step={step}>{children}</div>;
}

export function ProfilePreview({ alertStep }: { alertStep?: number }) {
  return (
    <div className="profile-demo" aria-label="예시 프로필 화면">
      <div className="profile-bar">프로필</div>
      <div className="profile-body">
        <div className="avatar-slot">
          <span className="avatar-placeholder" aria-label="사진이 비어 있음" />
          {alertStep != null && <span className="avatar-alert" data-step={alertStep} />}
        </div>
        <strong>Kim</strong>
      </div>
    </div>
  );
}

type QrLinkProps = { href: string; label: ReactNode };

// 어두운 표지 위에서도 읽히도록 흰 바탕과 4모듈 여백(quiet zone)을 둔다.
export function QrLink({ href, label }: QrLinkProps) {
  const { modules } = createQr(href, { errorCorrectionLevel: 'M' });
  const size = modules.size;
  let path = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules.get(x, y)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
    }
  }
  return (
    <a className="qr-link" href={href}>
      <svg viewBox={`0 0 ${size + 8} ${size + 8}`} shapeRendering="crispEdges" aria-hidden="true">
        <rect width={size + 8} height={size + 8} fill="#fff" />
        <path d={path} fill="#000" />
      </svg>
      <span>{label}</span>
    </a>
  );
}
